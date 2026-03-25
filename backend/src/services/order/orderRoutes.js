const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middleware/auth');
const ctrl = require('./orderController');

router.post('/orders', authenticate, ctrl.createOrder);
router.get('/orders', authenticate, ctrl.listOrders);
router.get('/orders/stats', authenticate, authorize('ADMIN', 'MANAGER', 'STAFF'), ctrl.getStats);
router.get('/orders/:id', authenticate, ctrl.getOrder);
router.put('/orders/:id/status', authenticate, authorize('ADMIN', 'MANAGER', 'STAFF'), ctrl.updateStatus);
router.put('/orders/:id/cancel', authenticate, ctrl.cancelOrder);

module.exports = router;
