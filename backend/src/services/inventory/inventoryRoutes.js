const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middleware/auth');
const ctrl = require('./inventoryController');

router.get('/inventory', authenticate, authorize('ADMIN', 'MANAGER', 'STAFF'), ctrl.listInventory);
router.get('/inventory/low-stock', authenticate, authorize('ADMIN', 'MANAGER', 'STAFF'), ctrl.getLowStock);
router.get('/inventory/:productId', ctrl.getStock);
router.put('/inventory/reserve', authenticate, ctrl.reserveStock);
router.put('/inventory/release', authenticate, ctrl.releaseStock);
router.put('/inventory/deduct', authenticate, authorize('ADMIN', 'MANAGER'), ctrl.deductStock);
router.post('/inventory/restock', authenticate, authorize('ADMIN', 'MANAGER'), ctrl.restock);

module.exports = router;
