import express from 'express';
import { uploadReport, getReports } from '../controllers/reportController.js';
import userAuth from '../middleware/userAuth.js';
import multer from 'multer';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.post('/upload', userAuth, upload.single('file'), uploadReport);
router.get('/all', userAuth, getReports);

export default router;
