import { Router } from 'express';
import multer from 'multer';
import { authenticateToken } from '../middleware/auth';
import { uploadFile } from '../controllers/uploadController';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.use(authenticateToken);

// Standard generic upload endpoint that returns the cloud URL
router.post('/', upload.single('file'), uploadFile);

export default router;
