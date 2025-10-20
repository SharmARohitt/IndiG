import express from 'express';
const router = express.Router();

router.post('/generate-story', (req, res) => res.json({ message: 'Generate cultural story' }));
router.post('/analyze-image', (req, res) => res.json({ message: 'Analyze artwork image' }));
router.post('/extract-tags', (req, res) => res.json({ message: 'Extract symbolic tags' }));

export default router;
