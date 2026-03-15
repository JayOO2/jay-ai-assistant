require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');

// Configure DNS to use Google's DNS servers
dns.setServers(['8.8.8.8', '8.8.4.4']);

const UserSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: String,
  phone: String,
  password: String,
  role: { type: String, enum: ['customer', 'admin', 'hotel_manager'], default: 'customer' },
  isVerified: { type: Boolean, default: false },
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);

async function makeUserAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    const result = await User.updateOne(
      { email: 'admin@jetwing.com' },
      { $set: { role: 'admin' } }
    );
    
    console.log('Update result:', result);
    
    const user = await User.findOne({ email: 'admin@jetwing.com' });
    console.log('Updated user:', user.firstName, user.email, user.role);
    
    await mongoose.disconnect();
    console.log('Done!');
  } catch (error) {
    console.error('Error:', error);
  }
}

makeUserAdmin();
