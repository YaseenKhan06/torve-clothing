const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [{
    productId: { type: String, required: true }, // e.g. 'shadow-tee'
    addedAt: { type: Date, default: Date.now }
  }]
});

module.exports = mongoose.model('Wishlist', wishlistSchema);
