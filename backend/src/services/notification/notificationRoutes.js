const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middleware/auth');
const ctrl = require('./notificationController');

router.get('/notifications', authenticate, ctrl.listNotifications);
router.put('/notifications/:id/read', authenticate, ctrl.markRead);
router.put('/notifications/read-all', authenticate, ctrl.markAllRead);

module.exports = router;
