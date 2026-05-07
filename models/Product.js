const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    price: { type: Number, required: true },
    stock: { type: Number, required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductCategory', required: true }, 
    brand: { type: String, required: true },
    sku: { type: String, required: true },
    description: { type: String, required: true },
    images: [{ type: String }], 
    featuredimage: {type: String},
    metaTitle: { type: String },
    metaDescription: { type: String },
    metaKeywords: { type: String },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    faqs: [
        {
          title: String,
          description: String
        }
      ],
      specifications: [
        {
          label: String,
          value: String
        }
      ],
    schema: [{type: String}],
    noIndex: {
    type: Boolean,
    default: false
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Product', productSchema);