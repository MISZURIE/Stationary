const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middleware/auth');
const ctrl = require('./productController');

router.get('/products', ctrl.listProducts);
router.get('/products/:slug', ctrl.getProduct);
router.post('/products', authenticate, authorize('ADMIN', 'MANAGER'), ctrl.createProduct);
router.put('/products/:id', authenticate, authorize('ADMIN', 'MANAGER'), ctrl.updateProduct);
router.delete('/products/:id', authenticate, authorize('ADMIN', 'MANAGER'), ctrl.deleteProduct);

router.get('/categories', ctrl.listCategories);
router.post('/categories', authenticate, authorize('ADMIN', 'MANAGER'), ctrl.createCategory);

module.exports = router;
