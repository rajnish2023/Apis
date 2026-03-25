const mongoose = require('mongoose');

const productgallerySchema = new mongoose.Schema(
  {
    images: {
      type: [String],
      default: [],
    },
    alts: {
      type: [String],
      default: [],
    },
    titles: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ProductGallery', productgallerySchema);