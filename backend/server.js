import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import dns from 'dns';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

import User from './models/User.js';
import Project from './models/Project.js';
import Education from './models/Education.js';
import Skill from './models/Skill.js';
import Certification from './models/Certification.js';
import Event from './models/Event.js';
import { initialProjects, initialEducation, initialSkills, initialCertifications, initialEvents } from './initialData.js';

// Ensure Node.js can resolve MongoDB Atlas SRV records reliably
dns.setServers(['8.8.8.8', '1.1.1.1']);

import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import educationRoutes from './routes/education.js';
import skillRoutes from './routes/skills.js';
import certificationRoutes from './routes/certifications.js';
import eventRoutes from './routes/events.js';
import uploadRoutes from './routes/upload.js';
import blogRoutes from './routes/blogs.js';
import contactRoutes from './routes/contact.js';

const app = express();

const allowedOrigins = new Set([
  'https://nithishsgowda.github.io',
  'https://nithishsgowda-portfolio.netlify.app',
  process.env.FRONTEND_URL
].filter(Boolean));

app.use(cors({
  origin(origin, callback) {
    // Allow file:// (null origin), any localhost / 127.0.0.1 port, and whitelisted production origins
    if (
      !origin ||
      origin === 'null' ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin) ||
      allowedOrigins.has(origin)
    ) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB connected');
    try {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.findOneAndUpdate(
        { username: 'admin' },
        { username: 'admin', password: hashedPassword, email: 'admin@portfolio.com' },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      console.log('✅ Admin credentials initialized (Username: admin | Password: admin123)');

      // Auto-seed initial data if collections are empty
      if ((await Project.countDocuments()) === 0) {
        await Project.insertMany(initialProjects);
        console.log('🌱 Seeded initial projects into database');
      }
      if ((await Education.countDocuments()) === 0) {
        await Education.insertMany(initialEducation);
        console.log('🌱 Seeded initial education & semester data into database');
      } else if ((await Education.countDocuments({ type: 'semester' })) === 0) {
        const semestersOnly = initialEducation.filter(e => e.type === 'semester');
        await Education.insertMany(semestersOnly);
        console.log('🌱 Seeded missing semester SGPA data into database');
      }
      if ((await Skill.countDocuments()) === 0) {
        await Skill.insertMany(initialSkills);
        console.log('🌱 Seeded initial skills into database');
      }
      if ((await Certification.countDocuments()) === 0) {
        await Certification.insertMany(initialCertifications);
        console.log('🌱 Seeded initial certifications into database');
      }
      if ((await Event.countDocuments()) === 0) {
        await Event.insertMany(initialEvents);
        console.log('🌱 Seeded initial events into database');
      }
    } catch (e) {
      console.error('Failed to initialize database data:', e.message);
    }
  })
  .catch(err => console.error('MongoDB connection error:', err));
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/education', educationRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/certifications', certificationRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/contact', contactRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
