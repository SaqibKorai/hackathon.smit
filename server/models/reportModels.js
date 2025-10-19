import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fileUrl: { type: String, required: true },
  summary: { type: String, default: '' },
  questions: { type: [String], default: [] },
  suggestions: { type: [String], default: [] },
  uploadedAt: { type: Date, default: Date.now },
});

const ReportModel = mongoose.models.Report || mongoose.model('Report', reportSchema);
export default ReportModel;
