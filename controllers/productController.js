const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const Category = require('../models/ProductCategory');

const safeParseJSON = (data, defaultValue = []) => {
  if (typeof data !== 'string') return data || defaultValue;
  if (!data.trim()) return defaultValue;
  try {
    return JSON.parse(data);
  } catch (e) {
    return defaultValue;
  }
};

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
    title, price, stock, category, subcategory, brand, sku,
    description, shortDescription, metaTitle, metaDescription, metaKeywords, status,specifications,faqs,schemaMarkup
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

  if (subcategory && subcategory !== 'null' && subcategory !== '') {
    const subcategoryExists = await Category.findById(subcategory);
    if (!subcategoryExists) {
      res.status(404);
      throw new Error('Subcategory not found');
    }
  }

  const slug = generateSlug(title);
  const exists = await Product.findOne({ slug });
  if (exists) {
    res.status(400);
    throw new Error('Product with this slug already exists');
  }

  const images = req.files?.images?.map(file => file.filename) || [];
  const featuredimage = req.files?.featuredimage?.[0]?.filename || null;

   
  const parsedFaqs = safeParseJSON(faqs);

  const parsedSpecifications = safeParseJSON(specifications);

  const parsedSchema = safeParseJSON(schemaMarkup);

  const product = await Product.create({
    title, slug, price, stock, category, subcategory: subcategory && subcategory !== 'null' && subcategory !== '' ? subcategory : null, brand, sku, description, shortDescription,
    images, featuredimage, metaTitle, metaDescription, metaKeywords, status,specifications:parsedSpecifications,faqs: parsedFaqs,schemaMarkup: parsedSchema
  });

  await product.populate('category', 'title slug');
  await product.populate('subcategory', 'title slug');

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product
  });
});

//Get all products
exports.getAllProducts = asyncHandler(async (req, res) => {
  const products = await Product.find()
    .populate({
      path: 'category',
      select: 'title slug parent',
      populate: { path: 'parent', select: 'title slug' }
    })
    .populate('subcategory', 'title slug')
    .sort({ createdAt: -1 });

  const formatted = products.map(p => {
    const doc = p.toObject();
    if (doc.category && doc.category.parent) {
      doc.subcategory = {
        _id: doc.category._id,
        title: doc.category.title,
        slug: doc.category.slug
      };
      doc.category = {
        _id: doc.category.parent._id,
        title: doc.category.parent.title,
        slug: doc.category.parent.slug
      };
    }
    return doc;
  });

  res.json({
    success: true,
    count: formatted.length,
    data: formatted
  });
});

//Get single product
exports.getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate({
      path: 'category',
      select: 'title slug parent description',
      populate: { path: 'parent', select: 'title slug description' }
    })
    .populate('subcategory', 'title slug description');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const doc = product.toObject();
  if (doc.category && doc.category.parent) {
    doc.subcategory = {
      _id: doc.category._id,
      title: doc.category.title,
      slug: doc.category.slug,
      description: doc.category.description
    };
    doc.category = {
      _id: doc.category.parent._id,
      title: doc.category.parent.title,
      slug: doc.category.parent.slug,
      description: doc.category.parent.description
    };
  }

  res.json({
    success: true,
    data: doc
  });
});

//Update product
exports.updateProduct = asyncHandler(async (req, res) => {
    const {
      title, slug, price, stock, category, subcategory, brand, sku,
      description, shortDescription, metaTitle, metaDescription, metaKeywords, status,specifications,faqs,schemaMarkup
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
    if (subcategory !== undefined) {
      product.subcategory = subcategory && subcategory !== 'null' && subcategory !== '' ? subcategory : null;
    }
    if (brand) product.brand = brand;
    if (sku) product.sku = sku;
    if (description) product.description = description;
    if (shortDescription !== undefined) product.shortDescription = shortDescription;
    if (metaTitle !== undefined) product.metaTitle = metaTitle;
    if (metaDescription !== undefined) product.metaDescription = metaDescription;
    if (metaKeywords !== undefined) product.metaKeywords = metaKeywords;
    if (status) product.status = status;
    if (faqs) {
      const parsedFaqs = safeParseJSON(faqs);
      product.faqs = parsedFaqs;
    }

    if (specifications) {
      const parsedspecifications = safeParseJSON(specifications);
      product.specifications = parsedspecifications;
    }

    if (schemaMarkup) {
      const parsedSchema = safeParseJSON(schemaMarkup);
      product.schemaMarkup = parsedSchema;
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
    await updatedProduct.populate('subcategory', 'title slug');
  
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
    
    const updatedProduct = await Product.findByIdAndUpdate(
        id,
        { status, updatedAt: Date.now() },
        { new: true }
    );
    if (!updatedProduct) {
        res.status(404);
        throw new Error('Product not found');
    }

    res.json({
        success: true,
        message: 'Product status updated successfully',
        data: updatedProduct
    });
});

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