const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
    getTenders,
    getTenderById,
    createTender,
    updateTender,
    deleteTender,
    updateTenderStatus,
    getTenderStats
} = require('../controllers/tenderController');

// All routes require authentication
router.use(protect);

router.get('/', getTenders);
router.get('/stats', getTenderStats);
router.get('/:id', getTenderById);
router.post('/', createTender);
router.put('/:id', updateTender);
router.put('/:id/status', updateTenderStatus);
router.delete('/:id', deleteTender);

module.exports = router;