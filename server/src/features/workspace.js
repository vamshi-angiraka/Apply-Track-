import express from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';

const { Schema } = mongoose;
const activitySchema = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true, index: true },
  applicationId: { type: Schema.Types.ObjectId, required: true, index: true },
  message: { type: String, required: true, maxlength: 300 },
}, { timestamps: true });
activitySchema.index({ userId: 1, applicationId: 1, createdAt: -1 });

const followUpSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true, index: true },
  applicationId: { type: Schema.Types.ObjectId, ref: 'Application', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  dueAt: { type: Date, required: true },
  completed: { type: Boolean, default: false },
}, { timestamps: true });
followUpSchema.index({ userId: 1, completed: 1, dueAt: 1 });
export const Activity = mongoose.model('ApplicationActivity', activitySchema);
export const FollowUp = mongoose.model('FollowUp', followUpSchema);

const followUpInput = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  dueAt: z.string().refine(value => !Number.isNaN(Date.parse(value)), 'Enter a valid date and time'),
  completed: z.boolean().optional(),
});
export const csvCell = value => {
  let text = String(value ?? '');
  if (/^[\s\t\r\n]*[=+\-@]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
};
const asyncRoute = handler => (req, res, next) => Promise.resolve(handler(req, res)).catch(next);
const notFound = message => Object.assign(new Error(message), { status: 404 });
const badRequest = message => Object.assign(new Error(message), { status: 400 });
const validId = id => { if (!mongoose.isValidObjectId(id)) throw badRequest('Invalid record ID'); };
export const recordActivity = (userId, applicationId, message) => Activity.create({ userId, applicationId, message });

export function workspaceRoutes({ auth, Application, Interview }) {
  const router = express.Router();

  router.get('/applications/:id/activity', auth, asyncRoute(async (req, res) => {
    validId(req.params.id);
    const application = await Application.findOne({ _id: req.params.id, userId: req.user._id });
    if (!application) throw notFound('Application not found');
    const data = await Activity.find({ userId: req.user._id, applicationId: application._id }).sort({ createdAt: -1, _id: -1 }).limit(100);
    res.json({ success: true, data });
  }));

  router.get('/followups', auth, asyncRoute(async (req, res) => {
    const data = await FollowUp.find({ userId: req.user._id }).populate('applicationId', 'company role').sort({ completed: 1, dueAt: 1, _id: 1 }).limit(500);
    res.json({ success: true, data });
  }));
  router.post('/applications/:id/followups', auth, asyncRoute(async (req, res) => {
    validId(req.params.id);
    const application = await Application.findOne({ _id: req.params.id, userId: req.user._id });
    if (!application) throw notFound('Application not found');
    const input = followUpInput.parse(req.body);
    const data = await FollowUp.create({ ...input, applicationId: application._id, userId: req.user._id });
    await recordActivity(req.user._id, application._id, 'Follow-up added');
    res.status(201).json({ success: true, data });
  }));
  router.patch('/followups/:id', auth, asyncRoute(async (req, res) => {
    validId(req.params.id);
    const input = followUpInput.partial().parse(req.body);
    const data = await FollowUp.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, input, { new: true, runValidators: true });
    if (!data) throw notFound('Follow-up not found');
    await recordActivity(req.user._id, data.applicationId, input.completed === true ? 'Follow-up completed' : 'Follow-up updated');
    res.json({ success: true, data });
  }));
  router.delete('/followups/:id', auth, asyncRoute(async (req, res) => {
    validId(req.params.id);
    const data = await FollowUp.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!data) throw notFound('Follow-up not found');
    await recordActivity(req.user._id, data.applicationId, 'Follow-up deleted');
    res.json({ success: true, message: 'Follow-up deleted' });
  }));

  router.get('/analytics', auth, asyncRoute(async (req, res) => {
    const query = z.object({ range: z.enum(['30', '90', 'all']).default('all') }).parse(req.query);
    const filter = { userId: req.user._id };
    if (query.range !== 'all') filter.appliedAt = { $gte: new Date(Date.now() - Number(query.range) * 86400000) };
    const apps = await Application.find(filter).select('status appliedAt source workMode');
    const ids = apps.map(item => item._id);
    const interviews = await Interview.find({ userId: req.user._id, applicationId: { $in: ids } }).select('applicationId scheduledAt');
    const counts = {}, sources = {}, modes = {}, monthly = {};
    for (const item of apps) {
      counts[item.status] = (counts[item.status] || 0) + 1;
      sources[item.source || 'Not specified'] = (sources[item.source || 'Not specified'] || 0) + 1;
      modes[item.workMode || 'Not specified'] = (modes[item.workMode || 'Not specified'] || 0) + 1;
      if (item.appliedAt) { const key = item.appliedAt.toISOString().slice(0, 7); monthly[key] = (monthly[key] || 0) + 1; }
    }
    const interviewedIds = new Set(interviews.map(item => String(item.applicationId)));
    const interviewedOffers = apps.filter(item => item.status === 'Offer' && interviewedIds.has(String(item._id))).length;
    res.json({ success: true, data: { total: apps.length, counts, sources, modes, monthly, interviews: interviews.length, interviewedApplications: interviewedIds.size, interviewedOffers } });
  }));

  router.get('/export/applications.csv', auth, asyncRoute(async (req, res) => {
    const apps = await Application.find({ userId: req.user._id }).sort({ appliedAt: -1, _id: -1 }).lean();
    const columns = ['company', 'role', 'status', 'location', 'workMode', 'source', 'jobUrl', 'salary', 'contactName', 'contactEmail', 'tags', 'appliedAt', 'description', 'notes'];
    const lines = [columns.map(csvCell).join(',')];
    for (const item of apps) lines.push(columns.map(key => csvCell(item[key] instanceof Date ? item[key].toISOString() : item[key])).join(','));
    res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="applytrack-applications.csv"', 'Cache-Control': 'no-store' });
    res.send('\ufeff' + lines.join('\r\n'));
  }));
  return router;
}
