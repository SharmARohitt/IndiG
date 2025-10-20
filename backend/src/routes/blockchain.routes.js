import express from 'express';
const router = express.Router();

router.get('/transaction/:txid', (req, res) => res.json({ message: 'Get transaction status' }));
router.get('/token/:tokenId', (req, res) => res.json({ message: 'Get token metadata' }));
router.get('/earnings/:address', (req, res) => res.json({ message: 'Get artist earnings' }));

export default router;
