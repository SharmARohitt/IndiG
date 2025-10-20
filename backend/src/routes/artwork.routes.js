import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_DIR || 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Import controllers (to be created)
import {
  createArtwork,
  getAllArtworks,
  getArtworkById,
  updateArtwork,
  deleteArtwork,
  mintArtwork,
  listArtworkForSale,
  getArtworksByTribe,
  getArtworksByRegion,
  getTrendingArtworks,
  recordEngagement
} from '../controllers/artwork.controller.js';

// Routes
router.post('/', upload.single('image'), createArtwork);
router.get('/', getAllArtworks);
router.get('/trending', getTrendingArtworks);
router.get('/tribe/:tribe', getArtworksByTribe);
router.get('/region/:region', getArtworksByRegion);
router.get('/:id', getArtworkById);
router.put('/:id', updateArtwork);
router.delete('/:id', deleteArtwork);

// Blockchain operations
router.post('/:id/mint', mintArtwork);
router.post('/:id/list', listArtworkForSale);

// Engagement tracking
router.post('/:id/engage/:type', recordEngagement);

export default router;
