const prisma = require('../../lib/prisma');
const { eventBus, EVENTS } = require('../../lib/eventBus');

// GET /inventory/:productId
async function getStock(req, res) {
  try {
    const inv = await prisma.inventory.findUnique({
      where: { productId: req.params.productId },
      include: { product: { select: { name: true, sku: true } } }
    });
    if (!inv) return res.status(404).json({ error: 'Inventory not found' });
    res.json({ ...inv, available: inv.qtyOnHand - inv.qtyReserved });
  } catch (err) {
    console.error('GetStock error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// PUT /inventory/reserve — Reserve stock
async function reserveStock(req, res) {
  try {
    const { productId, quantity } = req.body;
    const inv = await prisma.inventory.findUnique({ where: { productId } });
    if (!inv) return res.status(404).json({ error: 'Inventory not found' });

    const available = inv.qtyOnHand - inv.qtyReserved;
    if (available < quantity) {
      return res.status(400).json({ error: 'Insufficient stock', available });
    }

    const updated = await prisma.inventory.update({
      where: { productId },
      data: { qtyReserved: { increment: quantity } }
    });

    await prisma.stockMovement.create({
      data: { inventoryId: inv.id, type: 'RESERVE', quantity, reason: 'Cart reservation' }
    });

    eventBus.publish(EVENTS.INVENTORY_RESERVED, { productId, quantity });
    res.json({ ...updated, available: updated.qtyOnHand - updated.qtyReserved });
  } catch (err) {
    console.error('ReserveStock error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// PUT /inventory/release — Release reserved stock
async function releaseStock(req, res) {
  try {
    const { productId, quantity } = req.body;
    const updated = await prisma.inventory.update({
      where: { productId },
      data: { qtyReserved: { decrement: quantity } }
    });

    const inv = await prisma.inventory.findUnique({ where: { productId } });
    await prisma.stockMovement.create({
      data: { inventoryId: inv.id, type: 'RELEASE', quantity, reason: 'Order cancelled / Cart cleared' }
    });

    res.json({ ...updated, available: updated.qtyOnHand - updated.qtyReserved });
  } catch (err) {
    console.error('ReleaseStock error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// PUT /inventory/deduct — Deduct stock after order confirmed
async function deductStock(req, res) {
  try {
    const { productId, quantity } = req.body;
    const inv = await prisma.inventory.findUnique({ where: { productId } });
    const updated = await prisma.inventory.update({
      where: { productId },
      data: {
        qtyOnHand: { decrement: quantity },
        qtyReserved: { decrement: quantity }
      }
    });

    await prisma.stockMovement.create({
      data: { inventoryId: inv.id, type: 'OUT', quantity, reason: 'Order completed' }
    });

    // Check low stock
    if (updated.qtyOnHand <= updated.reorderLevel) {
      eventBus.publish(EVENTS.INVENTORY_LOW_STOCK, {
        productId, qtyOnHand: updated.qtyOnHand, reorderLevel: updated.reorderLevel
      });
    }

    res.json({ ...updated, available: updated.qtyOnHand - updated.qtyReserved });
  } catch (err) {
    console.error('DeductStock error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// POST /inventory/restock — Add stock (Admin)
async function restock(req, res) {
  try {
    const { productId, quantity, reason } = req.body;
    const inv = await prisma.inventory.findUnique({ where: { productId } });
    if (!inv) return res.status(404).json({ error: 'Inventory not found' });

    const updated = await prisma.inventory.update({
      where: { productId },
      data: { qtyOnHand: { increment: quantity } }
    });

    await prisma.stockMovement.create({
      data: { inventoryId: inv.id, type: 'IN', quantity, reason: reason || 'Restock' }
    });

    res.json({ ...updated, available: updated.qtyOnHand - updated.qtyReserved });
  } catch (err) {
    console.error('Restock error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /inventory/low-stock — List low stock items
async function getLowStock(req, res) {
  try {
    const items = await prisma.$queryRaw`
      SELECT i.*, p.name, p.sku, p.price
      FROM Inventory i
      JOIN Product p ON i.productId = p.id
      WHERE i.qtyOnHand <= i.reorderLevel
      ORDER BY i.qtyOnHand ASC
    `;
    res.json(items);
  } catch (err) {
    console.error('GetLowStock error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /inventory — List all inventory (Admin)
async function listInventory(req, res) {
  try {
    const items = await prisma.inventory.findMany({
      include: { product: { select: { name: true, sku: true, price: true, images: true } } },
      orderBy: { updatedAt: 'desc' }
    });
    res.json(items.map(i => ({
      ...i,
      available: i.qtyOnHand - i.qtyReserved,
      isLow: i.qtyOnHand <= i.reorderLevel
    })));
  } catch (err) {
    console.error('ListInventory error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { getStock, reserveStock, releaseStock, deductStock, restock, getLowStock, listInventory };
