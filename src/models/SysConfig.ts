import mongoose, { Document, Schema } from 'mongoose';

export interface ISysConfig extends Document {
  configId: number;
  configName: string;
  configKey: string;
  configValue: string;
  configType: 'Y' | 'N'; // Y: built-in, N: custom
  createBy?: string;
  createTime: Date;
  updateBy?: string;
  updateTime?: Date;
  remark?: string;
}

const SysConfigSchema: Schema = new Schema(
  {
    configId: {
      type: Number,
      unique: true,
    },
    configName: {
      type: String,
      required: true,
    },
    configKey: {
      type: String,
      required: true,
      unique: true,
    },
    configValue: {
      type: String,
      required: true,
    },
    configType: {
      type: String,
      enum: ['Y', 'N'],
      default: 'N',
    },
    createBy: {
      type: String,
      default: '',
    },
    createTime: {
      type: Date,
      default: Date.now,
    },
    updateBy: {
      type: String,
      default: '',
    },
    updateTime: {
      type: Date,
      default: null,
    },
    remark: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: false,
  }
);

// Auto-increment configId
SysConfigSchema.pre('save', async function () {
  if (this.isNew && !this.configId) {
    const ConfigModel = this.constructor as any;
    const lastConfig = await ConfigModel.findOne().sort({ configId: -1 });
    this.configId = lastConfig ? lastConfig.configId + 1 : 1;
  }
});

export default mongoose.model<ISysConfig>('SysConfig', SysConfigSchema);
