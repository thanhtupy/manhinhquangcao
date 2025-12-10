const express = require('express');
const router = express.Router();
const { getScreens, createScreen, updateScreen, deleteScreen } = require('../controllers/screenController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

router.route('/')
    .get(getScreens)
    .post(createScreen);

router.route('/:id')
    .put(updateScreen)
    .delete(deleteScreen);

module.exports = router;
