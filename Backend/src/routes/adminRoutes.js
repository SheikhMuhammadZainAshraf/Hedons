const express = require('express');
const {
  createCategory,
  deleteCategory,
  getAdminCategories,
  updateCategory
} = require('../controllers/categoryController');
const {
  deleteMessage,
  deleteUser,
  getDashboard,
  getMessages,
  getOrders,
  getReports,
  getUsers,
  updateMessage,
  updateOrder,
  updateUser
} = require('../controllers/adminController');
const { adminOnly, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard', getDashboard);
router.get('/reports', getReports);

router.route('/users')
  .get(getUsers);

router.route('/users/:id')
  .put(updateUser)
  .delete(deleteUser);

router.route('/categories')
  .get(getAdminCategories)
  .post(createCategory);

router.route('/categories/:id')
  .put(updateCategory)
  .delete(deleteCategory);

router.get('/orders', getOrders);
router.put('/orders/:id/status', updateOrder);

router.route('/messages')
  .get(getMessages);

router.route('/messages/:id')
  .put(updateMessage)
  .delete(deleteMessage);

module.exports = router;
