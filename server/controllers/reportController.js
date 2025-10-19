import ReportModel from '../models/reportModels.js';
import axios from 'axios';
import cloudinary from '../config/cloudinary.js';
import dotenv from 'dotenv';
dotenv.config();

// UPLOAD REPORT
export const uploadReport = async (req, res) => {
  try {
    const { userId } = req.body;
    const file = req.file;
    if (!file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const uploadedFile = await cloudinary.uploader.upload(file.path, { folder: 'healthmate_reports' });
    const fileUrl = uploadedFile.secure_url;

    const geminiResponse = await axios.post(
      process.env.GEMINI_ENDPOINT,
      { fileUrl },
      { headers: { Authorization: `Bearer ${process.env.GEMINI_API_KEY}` } }
    );

    const { summary, questions, suggestions } = geminiResponse.data;

    const report = await ReportModel.create({ user: userId, fileUrl, summary, questions, suggestions });
    return res.status(201).json({ success: true, message: 'Report uploaded and processed ✅', report });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET ALL REPORTS
export const getReports = async (req, res) => {
  try {
    const { userId } = req.body;
    const reports = await ReportModel.find({ user: userId }).sort({ uploadedAt: -1 });
    return res.status(200).json({ success: true, reports });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
