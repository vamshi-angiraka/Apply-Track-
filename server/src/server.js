import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
if(!process.env.MONGODB_URI||!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32){console.error('Set MONGODB_URI and a JWT_SECRET of at least 32 characters.');process.exit(1);}
try {await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:5000}); app.listen(process.env.PORT||5000,'0.0.0.0',()=>console.log(`ApplyTrack API listening on ${process.env.PORT||5000}`));} catch(error){console.error('MongoDB connection failed:',error.message);process.exit(1);}
