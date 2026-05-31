const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// ─── helper: return populated cart items ────────────────────────────────────
async function populatedCart(userId) {
  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = new Cart({ userId, items: [] });
    await cart.save();
  }

  const productIds = cart.items.map(i => i.productId);
  const products   = await Product.find({ productId: { $in: productIds } });
  const pMap       = products.reduce((acc, p) => { acc[p.productId] = p; return acc; }, {});

  return cart.items.map(item => {
    const p = pMap[item.productId];
    return {
      id:        item._id.toString(),
      productId: item.productId,
      name:      p ? p.name  : item.productId, // fall back to slug
      price:     p ? p.price : 0,
      image:     p ? p.image : '',
      size:      item.size,
      quantity:  item.quantity
    };
  });
}

// GET /api/cart
router.get('/', auth, async (req, res) => {
  try {
    res.json(await populatedCart(req.user.id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/cart  (add item)
router.post('/', auth, async (req, res) => {
  try {
    const { productId, size, quantity } = req.body;
    let cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) cart = new Cart({ userId: req.user.id, items: [] });

    const existing = cart.items.find(i => i.productId === productId && i.size === size);
    if (existing) {
      existing.quantity += parseInt(quantity || 1);
    } else {
      cart.items.push({ productId, size, quantity: parseInt(quantity || 1) });
    }

    await cart.save();
    res.json(await populatedCart(req.user.id)); // return populated!
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/cart/:itemId  (update quantity)
router.put('/:itemId', auth, async (req, res) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const item = cart.items.id(req.params.itemId);
    if (item) {
      item.quantity = parseInt(quantity);
      await cart.save();
    }
    res.json(await populatedCart(req.user.id)); // return populated!
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/cart/:itemId  (remove one item)
router.delete('/:itemId', auth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    cart.items.pull({ _id: req.params.itemId });
    await cart.save();
    res.json(await populatedCart(req.user.id)); // return populated!
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/cart  (clear cart)
router.delete('/', auth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (cart) { cart.items = []; await cart.save(); }
    res.json([]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
