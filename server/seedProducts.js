const mongoose = require('mongoose');
require('dotenv').config();
const Product = require('./models/Product');

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('MongoDB connected');
    
    const products = [
      {
        productId: 'noir-drop',
        name: 'NOIR DROP',
        price: 899,
        image: 'ChatGPT Image May 25, 2026, 09_49_19 PM.png',
        description: 'Exclusive dark silhouette for modern expression.'
      },
      {
        productId: 'noir-graphic-tee',
        name: 'NOIR GRAPHIC TEE',
        price: 999,
        image: 'ChatGPT Image May 25, 2026, 09_49_19 PM.png',
        description: 'Luxury oversized black graphic streetwear tee.'
      },
      {
        productId: 'silent-monogram-tee',
        name: 'SILENT MONOGRAM TEE',
        price: 1199,
        image: 'ChatGPT Image May 25, 2026, 09_49_19 PM.png',
        description: 'Minimal premium monochrome luxury tee.'
      }
    ];

    for (const p of products) {
      await Product.findOneAndUpdate({ productId: p.productId }, p, { upsert: true, new: true });
    }

    console.log('Products seeded successfully');
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
