const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');
};

const updateAdmin = async () => {
  try {
    await connectDB();
    
    const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
    
    // Find admin user and update with new required fields
    const result = await User.updateOne(
      { email: 'nimeshjay@jetwing.com' },
      {
        $set: {
          userName: 'admin',
          nickName: 'Administrator',
          firstName: 'Nimesh',
          lastName: 'Jay',
          sex: '1',
          role: 'admin',
          admin: true,
          status: '0',
          delFlag: '0',
          roles: [{
            roleId: 1,
            roleName: 'Super Administrator',
            roleKey: 'admin',
            roleSort: 1,
            dataScope: '1',
            status: '0'
          }],
          permissions: ['*:*:*']
        }
      }
    );
    
    console.log('Update result:', result);
    
    // Verify the update
    const user = await User.findOne({ email: 'nimeshjay@jetwing.com' });
    console.log('Updated user:', JSON.stringify(user, null, 2));
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

updateAdmin();
