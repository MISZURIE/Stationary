const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middleware/auth');
const ctrl = require('./cartController');

router.get('/cart', authenticate, ctrl.getCartItems);
router.post('/cart/items', authenticate, ctrl.addItem);
router.put('/cart/items/:productId', authenticate, ctrl.updateItemQty);
router.delete('/cart/items/:productId', authenticate, ctrl.removeItem);
router.post('/cart/promo', authenticate, ctrl.applyPromo);
router.delete('/cart', authenticate, ctrl.clearCart);

module.exports = router;
