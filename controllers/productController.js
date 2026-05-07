const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const Category = require('../models/ProductCategory');

// Slug generator
const generateSlug = (text) => {
  return text.toLowerCase().trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
};

//Create a new product
exports.createProduct = asyncHandler(async (req, res) => {
  console.log(req.body);
  const {
    title, price, stock, category, brand, sku,
    description, metaTitle, metaDescription, metaKeywords, status,specifications,faqs,schema
  } = req.body;

  console.log(faqs || []);

  if (!title || !price || !stock || !category || !brand || !sku || !description) {
    res.status(400);
    throw new Error('Required fields are missing');
  }

  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    res.status(404);
    throw new Error('Category not found');
  }

  const slug = generateSlug(title);
  const exists = await Product.findOne({ slug });
  if (exists) {
    res.status(400);
    throw new Error('Product with this slug already exists');
  }

  const images = req.files?.images?.map(file => file.filename) || [];
  const featuredimage = req.files?.featuredimage?.[0]?.filename || null;

   
  const parsedFaqs = typeof faqs === 'string' ? JSON.parse(faqs) : faqs || [];

  const parsedSpecifications =  typeof specifications === 'string' ? JSON.parse(specifications) : specifications || [];

  const parsedSchema = typeof schema === 'string' ? JSON.parse(schema) : schema || [];

  const product = await Product.create({
    title, slug, price, stock, category, brand, sku, description,
    images, featuredimage, metaTitle, metaDescription, metaKeywords, status,specifications:parsedSpecifications,faqs: parsedFaqs,schema: parsedSchema
  });

  await product.populate('category', 'title slug');

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product
  });
});

//Get all products
exports.getAllProducts = asyncHandler(async (req, res) => {
  const products = await Product.find().populate('category', 'title slug');
  res.json({
    success: true,
    count: products.length,
    data: products
  });
});

//Get single product
exports.getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'title slug description');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.json({
    success: true,
    data: product
  });
});

//Update product
exports.updateProduct = asyncHandler(async (req, res) => {
    const {
      title, slug, price, stock, category, brand, sku,
      description, metaTitle, metaDescription, metaKeywords, status,specifications,faqs,schema
    } = req.body;
   
    console.log(faqs || []);

    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
  
    if (title) product.title = title;
    // if (title) product.slug = generateSlug(title);
    if (slug) product.slug = slug
    if (price !== undefined) product.price = price;
    if (stock !== undefined) product.stock = stock;
    if (category) product.category = category;
    if (brand) product.brand = brand;
    if (sku) product.sku = sku;
    if (description) product.description = description;
    if (metaTitle !== undefined) product.metaTitle = metaTitle;
    if (metaDescription !== undefined) product.metaDescription = metaDescription;
    if (metaKeywords !== undefined) product.metaKeywords = metaKeywords;
    if (status) product.status = status;
    if (faqs) {
      const parsedFaqs = typeof faqs === 'string' ? JSON.parse(faqs) : faqs || [];
      product.faqs = parsedFaqs;
    }

    if (specifications) {
      const parsedspecifications = typeof specifications === 'string' ? JSON.parse(specifications) : specifications || [];
      product.specifications = parsedspecifications;
    }

    if (schema) {
      const parsedSchema = typeof schema === 'string' ? JSON.parse(schema) : schema || [];
      product.schema = parsedSchema;
    }
  
    let existingImages = req.body.existingImages || [];
    if (!Array.isArray(existingImages)) {
      existingImages = [existingImages];
    }
    
    const uploadedImages = req.files?.images?.map(file => file.filename) || [];
    
    product.images = [...existingImages, ...uploadedImages];

    // const featuredImage = req.files?.featuredimage?.[0]?.filename || null;
    // product.featuredimage = featuredImage;

    if (req.files?.featuredimage?.[0]?.filename) {
      product.featuredimage = req.files.featuredimage[0].filename;
    }
    
    
  
    
  
    product.updatedAt = Date.now();
  
    const updatedProduct = await product.save();
    await updatedProduct.populate('category', 'title slug');
  
    res.json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct
    });
  });
  

//Delete product
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  await product.deleteOne();

  res.json({
    success: true,
    message: 'Product deleted successfully'
  });
});


// update product status

exports.updateProductStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    
    const product = await Product.findById(id);
    if (!product) {
        res.status(404);
        throw new Error('Product not found');
    }

    product.status = status;
    await product.save();
    res.json({
        success: true,
        message: 'Product status updated successfully',
        data: product
    });
}
);

//update product Noindex status
exports.updateProductNoindex = asyncHandler(async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { noIndex: req.body.noIndex },
      { new: true }
    );

    res.json({
      success: true,
      data: product
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});