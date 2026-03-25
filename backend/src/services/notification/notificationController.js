const prisma = require('../../lib/prisma');
const { eventBus, EVENTS } = require('../../lib/eventBus');

// Initialize event listeners
function initNotificationListeners(io) {
  eventBus.subscribe(EVENTS.ORDER_CREATED, async (data) => {
    await createNotification({
      userId: data.userId,
      type: 'ORDER_CREATED',
      title: 'คำสั่งซื้อใหม่',
      message: `คำสั่งซื้อ ${data.orderNumber} ถูกสร้างเรียบร้อย มูลค่า ฿${data.total}`,
      data: JSON.stringify(data)
    });
    if (io) io.to(data.userId).emit('notification', { type: 'ORDER_CREATED', ...data });
  });

  eventBus.subscribe(EVENTS.ORDER_SHIPPED, async (data) => {
    const order = await prisma.order.findUnique({ where: { id: data.orderId } });
    if (order) {
      await createNotification({
        userId: order.userId,
        type: 'ORDER_SHIPPED',
        title: 'สินค้าถูกจัดส่งแล้ว',
        message: `คำสั่งซื้อ ${data.orderNumber} ถูกจัดส่งแล้ว`,
        data: JSON.stringify(data)
      });
      if (io) io.to(order.userId).emit('notification', { type: 'ORDER_SHIPPED', ...data });
    }
  });

  eventBus.subscribe(EVENTS.PAYMENT_COMPLETED, async (data) => {
    const order = await prisma.order.findUnique({ where: { id: data.orderId } });
    if (order) {
      await createNotification({
        userId: order.userId,
        type: 'PAYMENT_RECEIVED',
        title: 'ชำระเงินเรียบร้อย',
        message: `ได้รับการชำระเงิน ฿${data.amount} สำหรับคำสั่งซื้อ`,
        data: JSON.stringify(data)
      });
    }
  });

  eventBus.subscribe(EVENTS.INVENTORY_LOW_STOCK, async (data) => {
    // Notify all admins
    const admins = await prisma.user.findMany({ where: { role: { in: ['ADMIN', 'MANAGER'] } } });
    for (const admin of admins) {
      await createNotification({
        userId: admin.id,
        type: 'LOW_STOCK',
        title: 'สต็อกต่ำ',
        message: `สินค้ามีสต็อกเหลือ ${data.qtyOnHand} ชิ้น (ระดับสั่งซื้อ: ${data.reorderLevel})`,
        data: JSON.stringify(data)
      });
      if (io) io.to(admin.id).emit('notification', { type: 'LOW_STOCK', ...data });
    }
  });

  console.log('🔔 Notification listeners initialized');
}

async function createNotification({ userId, type, title, message, data }) {
  try {
    return await prisma.notification.create({
      data: { userId, type, title, message, data }
    });
  } catch (err) {
    console.error('Create notification error:', err);
  }
}

// GET /notifications — List user's notifications
async function listNotifications(req, res) {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
    const unreadCount = await prisma.notification.count({
      where: { userId: req.user.id, isRead: false }
    });
    res.json({ notifications, unreadCount });
  } catch (err) {
    console.error('ListNotifications error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// PUT /notifications/:id/read — Mark as read
async function markRead(req, res) {
  try {
    await prisma.notification.update({
      where: { id: req.params.id },
      data: { isRead: true }
    });
    res.json({ message: 'Marked as read' });
  } catch (err) {
    console.error('MarkRead error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// PUT /notifications/read-all
async function markAllRead(req, res) {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user.id, isRead: false },
      data: { isRead: true }
    });
    res.json({ message: 'All marked as read' });
  } catch (err) {
    console.error('MarkAllRead error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { initNotificationListeners, listNotifications, markRead, markAllRead };
