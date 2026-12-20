import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'dns';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

// Fix potential Node.js DNS resolution issues with MongoDB Atlas SRV records
dns.setServers(['8.8.8.8', '1.1.1.1']);

console.log('Testing MongoDB connection with Google/Cloudflare DNS (8.8.8.8)...');
const uri = process.env.MONGODB_URI;
console.log('URI configured:', uri ? uri.replace(/:([^@]+)@/, ':****@') : 'MISSING');

mongoose.connect(uri, {
  serverSelectionTimeoutMS: 8000
})
.then(async () => {
  console.log('✅ SUCCESS: Connected to MongoDB Atlas successfully!');
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log('Collections in database:');
  collections.forEach(col => console.log(` - ${col.name}`));
  process.exit(0);
})
.catch(err => {
  console.error('❌ ERROR connecting to MongoDB:');
  console.error(err.message);
  console.error('\nDiagnostic tips:');
  console.error('1. Verify your MongoDB Atlas IP Access List (Whitelist 0.0.0.0/0 or your current IP).');
  console.error('2. Check if the cluster name "portfolidb.eedoie4.mongodb.net" is active and not paused in MongoDB Atlas dashboard.');
  console.error('3. Check if your network/firewall/VPN blocks MongoDB port 27017 or DNS SRV records.');
  process.exit(1);
});
