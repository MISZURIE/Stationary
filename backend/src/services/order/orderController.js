const prisma = require('../../lib/prisma');
const { eventBus, EVENTS } = require('../../lib/eventBus');

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const rand = Math.floor(Math.random() * 99999).toString().padStart(5, '0');
  return `ORD-${year}-${rand}`;
}

// POST /orders — Create order from cart
async function createOrder(req, res) {
  try {
    const { shippingName, shippingPhone, shippingAddress, shippingDistrict, shippingProvince, shippingPostalCode, paymentMethod, notes } = req.body;
    const { getCart, cartStore } = require('../cart/cartController');

    const cart = getCart(req.user.id);
    if (!cart.items.length) return res.status(400).json({ error: 'Cart is empty' });

    const subtotal = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shippingFee = subtotal >= 500 ? 0 : 50; // Free shipping over ฿500
    const discount = cart.discount || 0;
    const total = Math.max(0, subtotal + shippingFee - discount);

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId: req.user.id,
        shippingName: shippingName || req.user.firstName,
        shippingPhone, shippingAddress, shippingDistrict, shippingProvince, shippingPostalCode,
        paymentMethod: paymentMethod || 'COD',
        subtotal, shippingFee, discount, total, notes,
        items: {
          create: cart.items.map(item => ({
            productId: item.productId,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            total: item.price * item.quantity
          }))
        }
      },
      include: { items: true }
    });

    // Clear cart
    cartStore.delete(req.user.id);

    // Publish event
    eventBus.publish(EVENTS.ORDER_CREATED, { orderId: order.id, userId: req.user.id, total: order.total, orderNumber: order.orderNumber });

    res.status(201).json(order);
  } catch (err) {
    console.error('CreateOrder error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /orders — List user's orders
async function listOrders(req, res) {
  try {
    const where = {};
    // Admins/Staff can see all orders
    if (!['ADMIN', 'MANAGER', 'STAFF'].includes(req.user.role)) {
      where.userId = req.user.id;
    }
    if (req.query.status) where.status = req.query.status;

    const orders = await prisma.order.findMany({
      where,
      include: { items: true, user: { select: { firstName: true, lastName: true, email: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (err) {
    console.error('ListOrders error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /orders/:id
async function getOrder(req, res) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        items: { include: { product: { select: { slug: true, images: true } } } },
        payment: true,
        user: { select: { firstName: true, lastName: true, email: true, phone: true } }
      }
    });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    // Only owner or admin can view
    if (order.userId !== req.user.id && !['ADMIN', 'MANAGER', 'STAFF'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    res.json(order);
  } catch (err) {
    console.error('GetOrder error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// PUT /orders/:id/status — Update order status (Admin/Staff)
async function updateStatus(req, res) {
  try {
    const { status } = req.body;
    const validStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status', validStatuses });
    }

    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
      include: { items: true }
    });

    if (status === 'CONFIRMED') {
      eventBus.publish(EVENTS.ORDER_CONFIRMED, { orderId: order.id, orderNumber: order.orderNumber });
    }
    if (status === 'SHIPPED') {
      eventBus.publish(EVENTS.ORDER_SHIPPED, { orderId: order.id, orderNumber: order.orderNumber });
    }
    if (status === 'CANCELLED') {
      eventBus.publish(EVENTS.ORDER_CANCELLED, { orderId: order.id, items: order.items });
    }

    res.json(order);
  } catch (err) {
    console.error('UpdateStatus error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// PUT /orders/:id/cancel
async function cancelOrder(req, res) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { items: true }
    });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (order.userId !== req.user.id && !['ADMIN', 'MANAGER'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    if (['SHIPPED', 'DELIVERED'].includes(order.status)) {
      return res.status(400).json({ error: 'Cannot cancel shipped/delivered orders' });
    }

    const updated = await prisma.order.update({
      where: { id: req.params.id },
      data: { status: 'CANCELLED' },
      include: { items: true }
    });

    eventBus.publish(EVENTS.ORDER_CANCELLED, { orderId: order.id, items: order.items });
    res.json(updated);
  } catch (err) {
    console.error('CancelOrder error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /orders/stats — Order statistics (Admin)
async function getStats(req, res) {
  try {
    const [totalOrders, totalRevenue, pendingOrders, todayOrders] = await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({ _sum: { total: true }, where: { paymentStatus: 'PAID' } }),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.order.count({ where: { createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } } })
    ]);

    res.json({
      totalOrders,
      totalRevenue: totalRevenue._sum.total || 0,
      pendingOrders,
      todayOrders
    });
  } catch (err) {
    console.error('GetStats error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { createOrder, listOrders, getOrder, updateStatus, cancelOrder, getStats };
