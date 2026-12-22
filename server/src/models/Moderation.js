import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const id = { type: Schema.Types.ObjectId, required: true };
const report = new Schema({
  reporter: { ...id, ref: 'User' }, targetType: { type: String, enum: ['post', 'comment', 'user'], required: true },
  targetId: id, reason: { type: String, required: true, maxlength: 300 },
  status: { type: String, enum: ['open', 'actioned', 'dismissed'], default: 'open', index: true },
}, { timestamps: true });
report.index({ reporter: 1, targetId: 1 }, { unique: true });
export const Report = model('Report', report);
export const Log = model('AdminLog', new Schema({ admin: { ...id, ref: 'User' }, action: String, targetId: Schema.Types.ObjectId }, { timestamps: true }));
export const Guideline = model('Guideline', new Schema({ text: { type: String, maxlength: 5000 } }, { timestamps: true }));
