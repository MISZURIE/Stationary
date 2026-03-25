const prisma = require('../../lib/prisma');

// In-memory cart store (replaceable with Redis)
const cartStore = new Map();

function getCart(userId) {
  if (!cartStore.has(userId)) {
    cartStore.set(userId, { items: [], promoCode: null, discount: 0 });
  }
  return cartStore.get(userId);
}

function calculateTotals(cart) {
  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discount = cart.discount || 0;
  const total = Math.max(0, subtotal - discount);
  return { subtotal, discount, total };
}

// GET /cart
async function getCartItems(req, res) {
  try {
    const cart = getCart(req.user.id);
    const totals = calculateTotals(cart);
    res.json({ items: cart.items, promoCode: cart.promoCode, ...totals });
  } catch (err) {
    console.error('GetCart error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// POST /cart/items — Add item
async function addItem(req, res) {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId) return res.status(400).json({ error: 'productId is required' });

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { inventory: true }
    });
    if (!product || !product.isActive) return res.status(404).json({ error: 'Product not found' });

    const available = product.inventory ? product.inventory.qtyOnHand - product.inventory.qtyReserved : 0;
    if (available < quantity) {
      return res.status(400).json({ error: 'Insufficient stock', available });
    }

    const cart = getCart(req.user.id);
    const existingIdx = cart.items.findIndex(i => i.productId === productId);

    if (existingIdx >= 0) {
      cart.items[existingIdx].quantity += quantity;
    } else {
      cart.items.push({
        productId,
        name: product.name,
        price: product.salePrice || product.price,
        quantity,
        image: product.images ? JSON.parse(product.images)[0] : null,
        slug: product.slug
      });
    }

    const totals = calculateTotals(cart);
    res.json({ items: cart.items, promoCode: cart.promoCode, ...totals });
  } catch (err) {
    console.error('AddItem error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// PUT /cart/items/:productId — Update quantity
async function updateItemQty(req, res) {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    const cart = getCart(req.user.id);
    const item = cart.items.find(i => i.productId === productId);
    if (!item) return res.status(404).json({ error: 'Item not in cart' });

    if (quantity <= 0) {
      cart.items = cart.items.filter(i => i.productId !== productId);
    } else {
      item.quantity = quantity;
    }

    const totals = calculateTotals(cart);
    res.json({ items: cart.items, promoCode: cart.promoCode, ...totals });
  } catch (err) {
    console.error('UpdateItemQty error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// DELETE /cart/items/:productId — Remove item
async function removeItem(req, res) {
  try {
    const cart = getCart(req.user.id);
    cart.items = cart.items.filter(i => i.productId !== req.params.productId);

    const totals = calculateTotals(cart);
    res.json({ items: cart.items, promoCode: cart.promoCode, ...totals });
  } catch (err) {
    console.error('RemoveItem error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// POST /cart/promo — Apply promo code
async function applyPromo(req, res) {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ error: 'Promo code required' });

    const promo = await prisma.promoCode.findUnique({ where: { code: code.toUpperCase() } });
    if (!promo || !promo.isActive) return res.status(404).json({ error: 'Invalid promo code' });
    if (promo.expiresAt && promo.expiresAt < new Date()) return res.status(400).json({ error: 'Promo code expired' });
    if (promo.maxUses && promo.usedCount >= promo.maxUses) return res.status(400).json({ error: 'Promo code usage limit reached' });

    const cart = getCart(req.user.id);
    const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (promo.minOrderAmount && subtotal < promo.minOrderAmount) {
      return res.status(400).json({ error: `Minimum order amount is ฿${promo.minOrderAmount}` });
    }

    let discount = 0;
    if (promo.discountType === 'PERCENTAGE') {
      discount = subtotal * (promo.discountValue / 100);
    } else {
      discount = promo.discountValue;
    }

    cart.promoCode = code.toUpperCase();
    cart.discount = discount;

    const totals = calculateTotals(cart);
    res.json({ items: cart.items, promoCode: cart.promoCode, ...totals, promoApplied: true });
  } catch (err) {
    console.error('ApplyPromo error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// DELETE /cart — Clear cart
async function clearCart(req, res) {
  cartStore.delete(req.user.id);
  res.json({ items: [], promoCode: null, subtotal: 0, discount: 0, total: 0 });
}

// Export cartStore for order service
module.exports = { getCartItems, addItem, updateItemQty, removeItem, applyPromo, clearCart, cartStore, getCart };
