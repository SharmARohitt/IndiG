import express from 'express';
const router = express.Router();

// Placeholder routes - to be implemented
router.get('/', (req, res) => res.json({ message: 'Get all artists' }));
router.get('/:address', (req, res) => res.json({ message: 'Get artist by address' }));
router.post('/', (req, res) => res.json({ message: 'Create artist profile' }));
router.put('/:address', (req, res) => res.json({ message: 'Update artist profile' }));

export default router;
