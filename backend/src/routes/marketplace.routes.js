import express from 'express';
const router = express.Router();

router.get('/listings', (req, res) => res.json({ message: 'Get all listings' }));
router.post('/purchase/:tokenId', (req, res) => res.json({ message: 'Purchase artwork' }));
router.get('/sales-history/:tokenId', (req, res) => res.json({ message: 'Get sales history' }));

export default router;
