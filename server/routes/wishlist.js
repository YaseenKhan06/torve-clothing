const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

// ─── helper: return populated wishlist items ────────────────────────────────
async function populatedWishlist(userId) {
  let wl = await Wishlist.findOne({ userId });
  if (!wl) {
    wl = new Wishlist({ userId, items: [] });
    await wl.save();
  }

  const productIds = wl.items.map(item => item.productId);
  const products = await Product.find({ productId: { $in: productIds } });
  const productMap = products.reduce((acc, p) => { acc[p.productId] = p; return acc; }, {});

  return wl.items.map(item => {
    const p = productMap[item.productId];
    return {
      id: item._id,
      productId: item.productId,
      name: p ? p.name : 'Unknown Product',
      price: p ? p.price : 0,
      image: p ? p.image : ''
    };
  });
}

router.get('/', auth, async (req, res) => {
  try {
    res.json(await populatedWishlist(req.user.id));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { productId } = req.body;
    let wl = await Wishlist.findOne({ userId: req.user.id });
    if (!wl) {
      wl = new Wishlist({ userId: req.user.id, items: [] });
    }

    if (!wl.items.find(item => item.productId === productId)) {
      wl.items.push({ productId });
      await wl.save();
    }

    res.json(await populatedWishlist(req.user.id));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:productId', auth, async (req, res) => {
  try {
    const wl = await Wishlist.findOne({ userId: req.user.id });
    if (wl) {
      wl.items = wl.items.filter(item => item.productId !== req.params.productId);
      await wl.save();
    }
    res.json(await populatedWishlist(req.user.id));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

