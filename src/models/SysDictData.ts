import mongoose, { Document, Schema } from 'mongoose';

export interface ISysDictData extends Document {
  dictCode: number;
  dictSort: number;
  dictLabel: string;
  dictValue: string;
  dictType: string;
  cssClass?: string;
  listClass: string;
  isDefault: 'Y' | 'N';
  status: '0' | '1'; // 0: normal, 1: disabled
  createBy?: string;
  createTime: Date;
  updateBy?: string;
  updateTime?: Date;
  remark?: string;
  default: boolean;
}

const SysDictDataSchema: Schema = new Schema(
  {
    dictCode: {
      type: Number,
      unique: true,
    },
    dictSort: {
      type: Number,
      default: 0,
    },
    dictLabel: {
      type: String,
      required: true,
    },
    dictValue: {
      type: String,
      required: true,
    },
    dictType: {
      type: String,
      required: true,
    },
    cssClass: {
      type: String,
      default: '',
    },
    listClass: {
      type: String,
      default: 'default',
    },
    isDefault: {
      type: String,
      enum: ['Y', 'N'],
      default: 'N',
    },
    status: {
      type: String,
      enum: ['0', '1'],
      default: '0',
    },
    createBy: {
      type: String,
      default: 'admin',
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
    default: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: false,
  }
);

// Auto-increment dictCode
SysDictDataSchema.pre('save', async function () {
  if (this.isNew && !this.dictCode) {
    const DictModel = this.constructor as any;
    const lastDict = await DictModel.findOne().sort({ dictCode: -1 });
    this.dictCode = lastDict ? lastDict.dictCode + 1 : 1;
  }
  
  // Set default based on isDefault
  this.default = this.isDefault === 'Y';
});

export default mongoose.model<ISysDictData>('SysDictData', SysDictDataSchema);
