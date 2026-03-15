import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import SysConfig from '../models/SysConfig';
import SysDictData from '../models/SysDictData';
import { ConfigService, DictService } from '../services/configService';

// Initial configs data
const initialConfigs = [
  {
    configKey: 'sys.account.captchaEnabled',
    configValue: 'false',
    configName: 'Account Captcha Enabled',
    configType: 'Y' as 'Y',
    remark: 'Enable captcha for login/register',
  },
  {
    configKey: 'sys.account.registerUser',
    configValue: 'true',
    configName: 'Allow User Registration',
    configType: 'Y' as 'Y',
    remark: 'Allow new user registration',
  },
  {
    configKey: 'sys.google.auth',
    configValue: 'false',
    configName: 'Google Authentication',
    configType: 'Y' as 'Y',
    remark: 'Enable Google OAuth login',
  },
  {
    configKey: 'sys.index.sideTheme',
    configValue: 'theme-dark',
    configName: 'Admin Sidebar Theme',
    configType: 'Y' as 'Y',
    remark: 'Admin panel sidebar theme',
  },
  {
    configKey: 'sys.index.skinName',
    configValue: 'skin-blue',
    configName: 'Admin Skin Name',
    configType: 'Y' as 'Y',
    remark: 'Admin panel skin color',
  },
  {
    configKey: 'sys.user.initPassword',
    configValue: '123456',
    configName: 'Initial Password',
    configType: 'Y' as 'Y',
    remark: 'Default password for new users',
  },
  {
    configKey: 'sys.login.blackIPList',
    configValue: '{"loginCount":0,"blackIPList":""}',
    configName: 'Login Black IP List',
    configType: 'Y' as 'Y',
    remark: 'Blocked IP addresses',
  },
];

// Initial dictionary data
const initialDictData = [
  // User Sex
  { dictType: 'sys_user_sex', dictLabel: 'Male', dictValue: '0', dictSort: 1, isDefault: 'Y' as 'Y', listClass: 'default', remark: 'Male gender' },
  { dictType: 'sys_user_sex', dictLabel: 'Female', dictValue: '1', dictSort: 2, isDefault: 'N' as 'N', listClass: 'default', remark: 'Female gender' },
  { dictType: 'sys_user_sex', dictLabel: 'Unknown', dictValue: '2', dictSort: 3, isDefault: 'N' as 'N', listClass: 'default', remark: 'Unknown gender' },
  
  // Show/Hide
  { dictType: 'sys_show_hide', dictLabel: 'Show', dictValue: '0', dictSort: 1, isDefault: 'Y' as 'Y', listClass: 'primary', remark: 'Show menu' },
  { dictType: 'sys_show_hide', dictLabel: 'Hide', dictValue: '1', dictSort: 2, isDefault: 'N' as 'N', listClass: 'danger', remark: 'Hide menu' },
  
  // Normal/Disable
  { dictType: 'sys_normal_disable', dictLabel: 'Normal', dictValue: '0', dictSort: 1, isDefault: 'Y' as 'Y', listClass: 'primary', remark: 'Normal status' },
  { dictType: 'sys_normal_disable', dictLabel: 'Disabled', dictValue: '1', dictSort: 2, isDefault: 'N' as 'N', listClass: 'danger', remark: 'Disabled status' },
  
  // Job Status
  { dictType: 'sys_job_status', dictLabel: 'Normal', dictValue: '0', dictSort: 1, isDefault: 'Y' as 'Y', listClass: 'primary', remark: 'Normal status' },
  { dictType: 'sys_job_status', dictLabel: 'Paused', dictValue: '1', dictSort: 2, isDefault: 'N' as 'N', listClass: 'danger', remark: 'Paused status' },
  
  // Job Group
  { dictType: 'sys_job_group', dictLabel: 'Default', dictValue: 'DEFAULT', dictSort: 1, isDefault: 'Y' as 'Y', listClass: 'default', remark: 'Default group' },
  { dictType: 'sys_job_group', dictLabel: 'System', dictValue: 'SYSTEM', dictSort: 2, isDefault: 'N' as 'N', listClass: 'default', remark: 'System group' },
  
  // Yes/No
  { dictType: 'sys_yes_no', dictLabel: 'Yes', dictValue: 'Y', dictSort: 1, isDefault: 'Y' as 'Y', listClass: 'primary', remark: 'System default yes' },
  { dictType: 'sys_yes_no', dictLabel: 'No', dictValue: 'N', dictSort: 2, isDefault: 'N' as 'N', listClass: 'danger', remark: 'System default no' },
  
  // Notice Type
  { dictType: 'sys_notice_type', dictLabel: 'Notice', dictValue: '1', dictSort: 1, isDefault: 'Y' as 'Y', listClass: 'warning', remark: 'Notice' },
  { dictType: 'sys_notice_type', dictLabel: 'Announcement', dictValue: '2', dictSort: 2, isDefault: 'N' as 'N', listClass: 'success', remark: 'Announcement' },
  
  // Notice Status
  { dictType: 'sys_notice_status', dictLabel: 'Normal', dictValue: '0', dictSort: 1, isDefault: 'Y' as 'Y', listClass: 'primary', remark: 'Normal status' },
  { dictType: 'sys_notice_status', dictLabel: 'Closed', dictValue: '1', dictSort: 2, isDefault: 'N' as 'N', listClass: 'danger', remark: 'Closed status' },
  
  // Operation Type
  { dictType: 'sys_oper_type', dictLabel: 'Other', dictValue: '0', dictSort: 99, isDefault: 'N' as 'N', listClass: 'info', remark: 'Other operation' },
  { dictType: 'sys_oper_type', dictLabel: 'Add', dictValue: '1', dictSort: 1, isDefault: 'N' as 'N', listClass: 'info', remark: 'Add operation' },
  { dictType: 'sys_oper_type', dictLabel: 'Update', dictValue: '2', dictSort: 2, isDefault: 'N' as 'N', listClass: 'info', remark: 'Update operation' },
  { dictType: 'sys_oper_type', dictLabel: 'Delete', dictValue: '3', dictSort: 3, isDefault: 'N' as 'N', listClass: 'danger', remark: 'Delete operation' },
  { dictType: 'sys_oper_type', dictLabel: 'Grant', dictValue: '4', dictSort: 4, isDefault: 'N' as 'N', listClass: 'primary', remark: 'Grant operation' },
  { dictType: 'sys_oper_type', dictLabel: 'Export', dictValue: '5', dictSort: 5, isDefault: 'N' as 'N', listClass: 'warning', remark: 'Export operation' },
  { dictType: 'sys_oper_type', dictLabel: 'Import', dictValue: '6', dictSort: 6, isDefault: 'N' as 'N', listClass: 'warning', remark: 'Import operation' },
  { dictType: 'sys_oper_type', dictLabel: 'Force Logout', dictValue: '7', dictSort: 7, isDefault: 'N' as 'N', listClass: 'danger', remark: 'Force logout operation' },
  { dictType: 'sys_oper_type', dictLabel: 'Generate Code', dictValue: '8', dictSort: 8, isDefault: 'N' as 'N', listClass: 'warning', remark: 'Generate code operation' },
  { dictType: 'sys_oper_type', dictLabel: 'Clear Data', dictValue: '9', dictSort: 9, isDefault: 'N' as 'N', listClass: 'danger', remark: 'Clear data operation' },
  
  // Common Status
  { dictType: 'sys_common_status', dictLabel: 'Success', dictValue: '0', dictSort: 1, isDefault: 'N' as 'N', listClass: 'primary', remark: 'Normal status' },
  { dictType: 'sys_common_status', dictLabel: 'Failure', dictValue: '1', dictSort: 2, isDefault: 'N' as 'N', listClass: 'danger', remark: 'Failure status' },
  
  // Hotel-specific dictionaries
  { dictType: 'hotel_room_status', dictLabel: 'Available', dictValue: '0', dictSort: 1, isDefault: 'Y' as 'Y', listClass: 'success', remark: 'Room is available' },
  { dictType: 'hotel_room_status', dictLabel: 'Occupied', dictValue: '1', dictSort: 2, isDefault: 'N' as 'N', listClass: 'danger', remark: 'Room is occupied' },
  { dictType: 'hotel_room_status', dictLabel: 'Maintenance', dictValue: '2', dictSort: 3, isDefault: 'N' as 'N', listClass: 'warning', remark: 'Room under maintenance' },
  
  { dictType: 'booking_status', dictLabel: 'Pending', dictValue: 'pending', dictSort: 1, isDefault: 'Y' as 'Y', listClass: 'info', remark: 'Booking pending confirmation' },
  { dictType: 'booking_status', dictLabel: 'Confirmed', dictValue: 'confirmed', dictSort: 2, isDefault: 'N' as 'N', listClass: 'success', remark: 'Booking confirmed' },
  { dictType: 'booking_status', dictLabel: 'Checked In', dictValue: 'checked-in', dictSort: 3, isDefault: 'N' as 'N', listClass: 'primary', remark: 'Guest checked in' },
  { dictType: 'booking_status', dictLabel: 'Completed', dictValue: 'completed', dictSort: 4, isDefault: 'N' as 'N', listClass: 'default', remark: 'Booking completed' },
  { dictType: 'booking_status', dictLabel: 'Cancelled', dictValue: 'cancelled', dictSort: 5, isDefault: 'N' as 'N', listClass: 'danger', remark: 'Booking cancelled' },
  
  { dictType: 'payment_status', dictLabel: 'Pending', dictValue: 'pending', dictSort: 1, isDefault: 'Y' as 'Y', listClass: 'warning', remark: 'Payment pending' },
  { dictType: 'payment_status', dictLabel: 'Paid', dictValue: 'paid', dictSort: 2, isDefault: 'N' as 'N', listClass: 'success', remark: 'Payment completed' },
  { dictType: 'payment_status', dictLabel: 'Failed', dictValue: 'failed', dictSort: 3, isDefault: 'N' as 'N', listClass: 'danger', remark: 'Payment failed' },
  { dictType: 'payment_status', dictLabel: 'Refunded', dictValue: 'refunded', dictSort: 4, isDefault: 'N' as 'N', listClass: 'info', remark: 'Payment refunded' },
];

export const seedAll = async (req: Request, res: Response): Promise<void> => {
  try {
    const results: any = {
      admin: null,
      configs: null,
      dicts: null,
    };

    // 1. Create/Update Admin User
    try {
      const existingAdmin = await User.findOne({ email: 'nimeshjay@jetwing.com' });
      
      if (existingAdmin) {
        existingAdmin.userName = 'admin';
        existingAdmin.nickName = 'Nimesh Jay';
        existingAdmin.role = 'admin';
        existingAdmin.admin = true;
        existingAdmin.status = '0';
        existingAdmin.delFlag = '0';
        existingAdmin.sex = '0';
        existingAdmin.permissions = ['*:*:*'];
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
        results.admin = 'updated';
      } else {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        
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
        results.admin = 'created';
      }
    } catch (error: any) {
      results.admin = `error: ${error.message}`;
    }

    // 2. Seed Configs
    try {
      const configCount = await SysConfig.countDocuments();
      
      if (configCount === 0) {
        for (const config of initialConfigs) {
          const newConfig = new SysConfig(config);
          await newConfig.save();
        }
        await ConfigService.refreshCache();
        results.configs = `created ${initialConfigs.length}`;
      } else {
        results.configs = `skipped (${configCount} exist)`;
      }
    } catch (error: any) {
      results.configs = `error: ${error.message}`;
    }

    // 3. Seed Dictionary Data
    try {
      const dictCount = await SysDictData.countDocuments();
      
      if (dictCount === 0) {
        for (const dict of initialDictData) {
          const newDict = new SysDictData(dict);
          await newDict.save();
        }
        await DictService.refreshAllCaches();
        results.dicts = `created ${initialDictData.length}`;
      } else {
        results.dicts = `skipped (${dictCount} exist)`;
      }
    } catch (error: any) {
      results.dicts = `error: ${error.message}`;
    }

    res.json({
      message: 'Seed completed',
      results,
      credentials: {
        email: 'nimeshjay@jetwing.com',
        password: 'admin123',
        role: 'Super Administrator',
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Seed failed', details: error.message });
  }
};
