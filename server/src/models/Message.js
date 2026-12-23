import mongoose from 'mongoose';
const user = { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true };
const schema = new mongoose.Schema(
  { from: user, to: user, text: { type: String, required: true, trim: true, maxlength: 1000 } },
  { timestamps: true }
);
schema.index({ from: 1, to: 1, createdAt: -1 });
schema.index({ to: 1, createdAt: -1 });
export default mongoose.model('Message', schema);
