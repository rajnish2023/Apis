const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    shortdescription: { type: String },
    description: { type: String, required: true },
    banner: { type: String },
    galleries: [
      {
        images: [{ type: String }],    
        altTexts: [{ type: String }], 
      }
    ],
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],

    metaTitle: { type: String },
    metaDescription: { type: String },
    metaKeywords: { type: String },

    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    faqs: [
      {
        question: { type: String },
        answer: { type: String },
      }
    ],
   schemas: [
  {
    id: Number,
    code: String,
  }
]
    

  },
  { timestamps: true }
);

module.exports = mongoose.model('Location', locationSchema);