const prisma = require('../../lib/prisma');
const { eventBus, EVENTS } = require('../../lib/eventBus');

// POST /payments/intent — Create payment intent
async function createPaymentIntent(req, res) {
  try {
    const { orderId, provider = 'MOCK' } = req.body;
    if (!orderId) return res.status(400).json({ error: 'orderId is required' });

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (order.paymentStatus === 'PAID') return res.status(400).json({ error: 'Order already paid' });

    const payment = await prisma.payment.create({
      data: {
        orderId,
        amount: order.total,
        provider,
        status: 'PENDING'
      }
    });

    // For mock provider, generate a fake transaction ID
    const mockData = provider === 'MOCK' ? {
      instructions: 'Mock Payment — ใช้ confirm endpoint เพื่อจำลองการชำระเงิน',
      mockTransactionId: `TXN-${Date.now()}`
    } : {};

    res.status(201).json({ payment, ...mockData });
  } catch (err) {
    console.error('CreatePaymentIntent error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// POST /payments/confirm — Confirm payment
async function confirmPayment(req, res) {
  try {
    const { paymentId, transactionId } = req.body;
    if (!paymentId) return res.status(400).json({ error: 'paymentId is required' });

    const payment = await prisma.payment.update({
      where: { id: paymentId },
      data: {
        status: 'COMPLETED',
        transactionId: transactionId || `MOCK-${Date.now()}`,
        paidAt: new Date()
      }
    });

    // Update order payment status
    await prisma.order.update({
      where: { id: payment.orderId },
      data: { paymentStatus: 'PAID', status: 'CONFIRMED' }
    });

    eventBus.publish(EVENTS.PAYMENT_COMPLETED, {
      paymentId: payment.id, orderId: payment.orderId, amount: payment.amount
    });

    res.json(payment);
  } catch (err) {
    console.error('ConfirmPayment error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// POST /payments/refund/:id
async function refundPayment(req, res) {
  try {
    const payment = await prisma.payment.update({
      where: { id: req.params.id },
      data: { status: 'REFUNDED' }
    });

    await prisma.order.update({
      where: { id: payment.orderId },
      data: { paymentStatus: 'REFUNDED' }
    });

    res.json({ message: 'Refund processed', payment });
  } catch (err) {
    console.error('RefundPayment error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /payments/:orderId — Get payment for order
async function getPayment(req, res) {
  try {
    const payment = await prisma.payment.findUnique({
      where: { orderId: req.params.orderId }
    });
    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    res.json(payment);
  } catch (err) {
    console.error('GetPayment error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { createPaymentIntent, confirmPayment, refundPayment, getPayment };
