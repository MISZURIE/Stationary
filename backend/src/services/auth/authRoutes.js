const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middleware/auth');
const ctrl = require('./authController');

router.post('/register', ctrl.register);
router.post('/login', ctrl.login);
router.post('/refresh-token', ctrl.refreshToken);
router.get('/me', authenticate, ctrl.getMe);
router.put('/profile', authenticate, ctrl.updateProfile);

module.exports = router;
