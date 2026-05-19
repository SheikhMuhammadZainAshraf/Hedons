const express = require('express');
const {
  getWishlist,
  addWishlistItem,
  removeWishlistItem
} = require('../controllers/wishlistController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getWishlist);
router.post('/:productId', addWishlistItem);
router.delete('/:productId', removeWishlistItem);

module.exports = router;
