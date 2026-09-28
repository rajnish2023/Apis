const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    price: { type: Number, required: true },
    stock: { type: Number, required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductCategory', required: true }, 
    subcategory: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductCategory', default: null },
    brand: { type: String, required: true },
    sku: { type: String, required: true },
    description: { type: String, required: true },
    shortDescription: { type: String },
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
    schemaMarkup: [{type: String}],
    noIndex: {
    type: Boolean,
    default: false
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

productSchema.pre('init', function(data) {
    if (data && data.schema !== undefined) {
        data.schemaMarkup = data.schema;
        delete data.schema;
    }
});

module.exports = mongoose.model('Product', productSchema);