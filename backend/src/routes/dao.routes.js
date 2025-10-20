import express from 'express';
const router = express.Router();

router.get('/proposals', (req, res) => res.json({ message: 'Get all proposals' }));
router.get('/proposals/:id', (req, res) => res.json({ message: 'Get proposal by ID' }));
router.post('/proposals', (req, res) => res.json({ message: 'Create proposal' }));
router.post('/proposals/:id/vote', (req, res) => res.json({ message: 'Vote on proposal' }));
router.get('/treasury', (req, res) => res.json({ message: 'Get treasury balance' }));

export default router;
