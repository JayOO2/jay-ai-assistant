import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotel-booking';

async function createAdminUser() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'nimeshjay@jetwing.com' });
    
    if (existingAdmin) {
      console.log('\n⚠️  Admin user already exists, updating...');
      
      // Update existing user with new fields
      existingAdmin.userName = 'admin';
      existingAdmin.nickName = 'Nimesh Jay';
      existingAdmin.role = 'admin';
      existingAdmin.admin = true;
      existingAdmin.status = '0';
      existingAdmin.delFlag = '0';
      existingAdmin.sex = '0';
      
      // Set permissions array
      existingAdmin.permissions = ['*:*:*'];
      
      // Set roles array
      existingAdmin.roles = [{
        roleId: 1,
        roleName: 'Super Administrator',
        roleKey: 'admin',
        roleSort: 1,
        dataScope: '1',
        status: '0',
        admin: true,
      }];
      
      await existingAdmin.save();
      console.log('✅ Admin user updated successfully');
    } else {
      console.log('\n Creating new admin user...');
      
      // Hash password
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      // Create admin user
      const adminUser = new User({
        userName: 'admin',
        nickName: 'Nimesh Jay',
        firstName: 'Nimesh',
        lastName: 'Jay',
        email: 'nimeshjay@jetwing.com',
        phone: '+94771234567',
        password: hashedPassword,
        role: 'admin',
        admin: true,
        sex: '0',
        status: '0',
        delFlag: '0',
        permissions: ['*:*:*'],
        roles: [{
          roleId: 1,
          roleName: 'Super Administrator',
          roleKey: 'admin',
          roleSort: 1,
          dataScope: '1',
          status: '0',
          admin: true,
        }],
      });
      
      await adminUser.save();
      console.log('✅ Admin user created successfully');
    }
    
    console.log('\nAdmin Credentials:');
    console.log('  Email: nimeshjay@jetwing.com');
    console.log('  Password: admin123');
    console.log('  Role: Super Administrator');
    console.log('  Permissions: *:*:*');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createAdminUser();
