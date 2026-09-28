//create modal schema for product category
const mongoose = require('mongoose');
const productCategorySchema = new mongoose.Schema({
    title: {type: String,required: true },
    slug: {type: String,required: true,unique: true,},
    parent: {type: mongoose.Schema.Types.ObjectId, ref: 'ProductCategory', default: null},
    shortdescription:{type: String},
    sectionDescription: {type: String},
    extdesc: {type: String},
    description: {type: String,required: true,},
    image: {type: String},
    categoryicon: {type: String},
    featuredimage: {type: String},
    aboutusimage: {type: String},
    ctaimage: {type: String},
    metaTitle: {type: String},
    metaDescription: {type: String},
    metaKeywords: {type: String},
    status: {type: String,enum: ['active', 'inactive'],default: 'active'},
    faqs: [
        {
            title: String,
            description:String,
        }
    ],
    schemaMarkup: [{type: String}],
    createdAt: {type: Date,default: Date.now,},
    updatedAt: {type: Date,default: Date.now,},

});

productCategorySchema.pre('init', function(data) {
    if (data && data.schema !== undefined) {
        data.schemaMarkup = data.schema;
        delete data.schema;
    }
});

module.exports = mongoose.model('ProductCategory', productCategorySchema);
