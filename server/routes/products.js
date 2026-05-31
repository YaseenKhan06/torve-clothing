const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

router.get('/', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Seed data route
router.post('/seed', async (req, res) => {
  try {
    await Product.deleteMany({});
    const products = [
      { productId: 'noir-drop', name: 'NOIR DROP', price: 899, image: 'ChatGPT Image May 25, 2026, 09_49_19 PM.png' },
      { productId: 'noir-graphic-tee', name: 'NOIR GRAPHIC TEE', price: 999, image: 'ChatGPT Image May 25, 2026, 09_49_19 PM.png' },
      { productId: 'silent-monogram-tee', name: 'SILENT MONOGRAM TEE', price: 1199, image: 'ChatGPT Image May 25, 2026, 09_49_19 PM.png' }
    ];
    await Product.insertMany(products);
    res.json({ message: 'Seeded products' });
  } catch(err) {
    res.status(500).json({ message: 'Error' });
  }
});

module.exports = router;
