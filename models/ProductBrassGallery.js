const mongoose = require('mongoose');

const productbrassgallerySchema = new mongoose.Schema(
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

module.exports = mongoose.model('ProductBrassGallery', productbrassgallerySchema);