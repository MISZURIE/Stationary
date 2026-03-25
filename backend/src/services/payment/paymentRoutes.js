const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middleware/auth');
const ctrl = require('./paymentController');

router.post('/payments/intent', authenticate, ctrl.createPaymentIntent);
router.post('/payments/confirm', authenticate, ctrl.confirmPayment);
router.post('/payments/refund/:id', authenticate, authorize('ADMIN', 'MANAGER'), ctrl.refundPayment);
router.get('/payments/:orderId', authenticate, ctrl.getPayment);

module.exports = router;
