const express = require('express');
const router = express.Router();
const { getCampaigns, createCampaign, getCampaignById, addCampaignItem, removeCampaignItem } = require('../controllers/campaignController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
    .get(getCampaigns)
    .post(createCampaign);

router.route('/:id')
    .get(getCampaignById);

router.post('/:id/items', addCampaignItem);
router.delete('/items/:itemId', removeCampaignItem);

module.exports = router;
