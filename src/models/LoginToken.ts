import mongoose, { Schema, Document } from 'mongoose';

export interface ILoginToken extends Document {
  token: string;
  userId: string;
  userName: string;
  nickName: string;
  ipaddr: string;
  loginLocation: string;
  browser: string;
  os: string;
  loginTime: Date;
  expireTime: Date;
  permissions: string[];
  roles: any[];
  user: any;
}

const LoginTokenSchema = new Schema({
  token: { type: String, required: true, unique: true, index: true },
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  nickName: { type: String, required: true },
  ipaddr: { type: String, required: true },
  loginLocation: { type: String, default: '' },
  browser: { type: String, default: '' },
  os: { type: String, default: '' },
  loginTime: { type: Date, required: true },
  expireTime: { type: Date, required: true, index: true },
  permissions: [{ type: String }],
  roles: [{ type: Schema.Types.Mixed }],
  user: { type: Schema.Types.Mixed }
}, {
  timestamps: true,
  collection: 'logintokens'
});

// Index for automatic cleanup of expired tokens
LoginTokenSchema.index({ expireTime: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model<ILoginToken>('LoginToken', LoginTokenSchema);
