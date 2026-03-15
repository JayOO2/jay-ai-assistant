import mongoose, { Document, Schema, CallbackError } from 'mongoose';

export interface IDept {
  deptId: number;
  deptName: string;
  leader?: string;
  orderNum?: number;
  parentId?: number;
  ancestors?: string;
  status: '0' | '1'; // 0: normal, 1: disabled
  children?: IDept[];
}

export interface IRole {
  roleId: number;
  roleName: string;
  roleKey: string;
  roleSort: number;
  dataScope: string;
  status: '0' | '1'; // 0: normal, 1: disabled
  admin: boolean;
  deptCheckStrictly?: boolean;
  menuCheckStrictly?: boolean;
}

export interface IUser extends Document {
  userId: number;
  userName: string; // username for login
  nickName: string; // display name
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  avatar?: string;
  sex: '0' | '1' | '2'; // 0: male, 1: female, 2: unknown
  role: 'customer' | 'admin' | 'hotel_manager';
  roles: IRole[]; // Array of roles like RuoYi
  permissions: string[]; // Array of permissions like ["*:*:*"]
  deptId?: number;
  dept?: IDept;
  status: '0' | '1'; // 0: normal, 1: disabled
  delFlag: '0' | '1'; // 0: exists, 1: deleted
  loginIp?: string;
  loginDate?: Date;
  remark?: string;
  isVerified: boolean;
  admin: boolean; // Quick check if user is admin
  createdAt: Date;
  updatedAt: Date;
  createBy?: string;
}

const UserSchema: Schema = new Schema(
  {
    userId: {
      type: Number,
      unique: true,
    },
    userName: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
    },
    nickName: {
      type: String,
      required: [true, 'Nick name is required'],
      trim: true,
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
    },
    avatar: {
      type: String,
      default: '',
    },
    sex: {
      type: String,
      enum: ['0', '1', '2'],
      default: '2', // unknown
    },
    role: {
      type: String,
      enum: ['customer', 'admin', 'hotel_manager'],
      default: 'customer',
    },
    roles: {
      type: Array,
      default: [],
    },
    permissions: {
      type: [String],
      default: [],
    },
    deptId: {
      type: Number,
      default: null,
    },
    dept: {
      type: Object,
      default: null,
    },
    status: {
      type: String,
      enum: ['0', '1'],
      default: '0', // normal
    },
    delFlag: {
      type: String,
      enum: ['0', '1'],
      default: '0', // exists
    },
    loginIp: {
      type: String,
      default: '',
    },
    loginDate: {
      type: Date,
      default: null,
    },
    remark: {
      type: String,
      default: '',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    admin: {
      type: Boolean,
      default: false,
    },
    createBy: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Auto-increment userId before saving
UserSchema.pre('save', async function () {
  if (this.isNew && !this.userId) {
    const UserModel = this.constructor as any;
    const lastUser = await UserModel.findOne().sort({ userId: -1 });
    this.userId = lastUser ? lastUser.userId + 1 : 1;
    
    // Set admin flag based on role
    if (this.role === 'admin') {
      this.admin = true;
      this.permissions = ['*:*:*']; // Super admin permissions
      this.roles = [{
        roleId: 1,
        roleName: '超级管理员',
        roleKey: 'admin',
        roleSort: 1,
        dataScope: '1',
        status: '0' as '0',
        admin: true,
      }];
    } else if (this.role === 'hotel_manager') {
      this.permissions = ['hotel:*:*', 'room:*:*', 'booking:read'];
      this.roles = [{
        roleId: 2,
        roleName: 'Hotel Manager',
        roleKey: 'hotel_manager',
        roleSort: 2,
        dataScope: '2',
        status: '0' as '0',
        admin: false,
      }];
    } else {
      this.permissions = ['booking:read', 'booking:create'];
      this.roles = [{
        roleId: 3,
        roleName: 'Customer',
        roleKey: 'customer',
        roleSort: 3,
        dataScope: '5',
        status: '0' as '0',
        admin: false,
      }];
    }
    
    // Set userName if not provided
    if (!this.userName) {
      const emailParts = (this.email as string).split('@');
      this.userName = emailParts[0];
    }
    
    // Set nickName if not provided
    if (!this.nickName) {
      this.nickName = `${this.firstName} ${this.lastName}`;
    }
  }
});

export default mongoose.model<IUser>('User', UserSchema);
