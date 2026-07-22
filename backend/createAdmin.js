import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import dns from 'dns';
import User from './models/User.js';

// Use public DNS to ensure Atlas SRV resolution works
dns.setServers(['8.8.8.8', '1.1.1.1']);

dotenv.config();

console.log('Connecting to MongoDB to reset/create Admin credentials...');

mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
  .then(async () => {
    console.log('Connected to MongoDB Atlas');
    
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    // Upsert (update if exists, create if not)
    await User.findOneAndUpdate(
      { username: 'admin' },
      { 
        username: 'admin',
        password: hashedPassword,
        email: 'admin@portfolio.com'
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    
    console.log('\n=========================================');
    console.log('✅ Admin user account successfully set!');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('=========================================\n');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error setting admin user:', err.message);
    process.exit(1);
  });
