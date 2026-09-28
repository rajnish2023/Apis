const asyncHandler = require('express-async-handler');
const ProductCategory = require('../models/ProductCategory');
const multer = require('multer');

// Multer configuration for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, './uploads');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + file.originalname);
    },
});
exports.upload = multer({ storage: storage });

const safeParseJSON = (data, defaultValue = []) => {
    if (typeof data !== 'string') return data || defaultValue;
    if (!data.trim()) return defaultValue;
    try {
        return JSON.parse(data);
    } catch (e) {
        return defaultValue;
    }
};

// Controller to create a new product category

exports.createCategory = asyncHandler(async (req, res) => {
    

    const { title, slug,shortdescription,sectionDescription,extDescription,description,status,metaTitle,metaDescription,metaKeywords,faqs,schemaMarkup,parent } = req.body;
    console.log(req.body);

    if (!slug) {
        return res.status(400).json({ message: 'Slug is required' });
    }
    const image = req.files?.image?.[0]?.filename;
    const categoryicon = req.files?.categoryicon?.[0]?.filename;
    const featuredimage = req.files?.featuredimage?.[0]?.filename;
    const aboutusimage = req.files?.aboutusimage?.[0]?.filename;
    const ctaimage = req.files?.ctaimage?.[0]?.filename;

    const parsedFaqs = safeParseJSON(faqs);
    const parsedSchema = safeParseJSON(schemaMarkup);
    const newCategory = new ProductCategory({
        title,
        slug,
        parent: parent && parent !== 'null' && parent !== '' && parent !== 'none' ? parent : null,
        shortdescription,
        sectionDescription,
        extdesc: extDescription,
        description,
        status,
        metaTitle,
        metaDescription,
        metaKeywords,
        schemaMarkup: parsedSchema,
        image,
        categoryicon,
        featuredimage,
        faqs: parsedFaqs,
        createdAt: Date.now(),
        aboutusimage,
        ctaimage
    });

    await newCategory.save();
    res.status(201).json(newCategory);
});

// Controller to get all categories
exports.getCategories = asyncHandler(async (req, res) => {
    const categories = await ProductCategory.find().populate('parent', 'title slug').sort({ createdAt: -1 });
    res.status(200).json(categories);
});

// Controller to get a single category by slug
exports.getCategoryBySlug = asyncHandler(async (req, res) => {
    const { slug } = req.params;
    const category = await ProductCategory.findOne({ slug, isDeleted: false });
    if (!category) {
        return res.status(404).json({ message: 'Category not found' });
    }
    res.status(200).json(category);
});

// Controller to update a category by ID
exports.updateCategory = asyncHandler(async (req, res) => {
    const { Id } = req.params;
    const { title, slug,shortdescription,sectionDescription,extDescription, description,metaTitle, metaDescription, metaKeywords, parent } = req.body;
    
    const image = req.files?.image?.[0]?.filename;
    const categoryicon = req.files?.categoryicon?.[0]?.filename;
    const featuredimage = req.files?.featuredimage?.[0]?.filename;
    const aboutusimage = req.files?.aboutusimage?.[0]?.filename;
    const ctaimage = req.files?.ctaimage?.[0]?.filename;
    
    const existingCategory = await ProductCategory.findById(Id);
    if (!existingCategory) {
        return res.status(404).json({ message: 'Category not found' });
    }

    // prevent circular parent reference
    if (parent !== undefined) {
        if (parent === Id) {
            return res.status(400).json({ message: 'A category cannot be its own parent.' });
        }
        existingCategory.parent = parent && parent !== 'null' && parent !== '' && parent !== 'none' ? parent : null;
    }

    // for faqs
    const { faqs } = req.body;
    const parsedFaqs = safeParseJSON(faqs);

    // for schema
    const { schemaMarkup } = req.body;
    const parsedSchema = safeParseJSON(schemaMarkup);

    existingCategory.title = title || existingCategory.title;
    existingCategory.slug = slug || existingCategory.slug;
    existingCategory.shortdescription = shortdescription ||existingCategory.shortdescription;
    existingCategory.sectionDescription = sectionDescription !== undefined ? sectionDescription : existingCategory.sectionDescription;
    existingCategory.extdesc = extDescription ||existingCategory.extdesc;
    existingCategory.description = description || existingCategory.description;
    existingCategory.image = image || existingCategory.image;
    existingCategory.categoryicon = categoryicon || existingCategory.categoryicon;
    existingCategory.featuredimage = featuredimage || existingCategory.featuredimage;
    existingCategory.aboutusimage = aboutusimage || existingCategory.aboutusimage;
    existingCategory.ctaimage = ctaimage || existingCategory.ctaimage;
    existingCategory.metaTitle = metaTitle || existingCategory.metaTitle;
    existingCategory.metaKeywords = metaKeywords || existingCategory.metaKeywords;
    existingCategory.metaDescription = metaDescription || existingCategory.metaDescription;

    existingCategory.updatedAt = Date.now();
    existingCategory.isActive = true || existingCategory.isActive;
    existingCategory.faqs = parsedFaqs || existingCategory.faqs;
    existingCategory.schemaMarkup = parsedSchema || existingCategory.schemaMarkup;
    await existingCategory.save();
    res.status(200).json(existingCategory);
});


// Controller to get a category by ID
exports.getCategoryById = asyncHandler(async (req, res) => {
    const { Id } = req.params;
    const category = await ProductCategory.findById(Id);
    if (!category) {
        return res.status(404).json({ message: 'Category not found' });
    }
    res.status(200).json(category);
}
);


// Controller to delete a category by ID
exports.deleteCategory = asyncHandler(async (req, res) => {
    const { Id } = req.params;

    const existingCategory = await ProductCategory.findById(Id);
    if (!existingCategory) {
        return res.status(404).json({ message: 'Category not found' });
    }
    await existingCategory.deleteOne();
    res.status(200).json({ message: 'Category deleted successfully' });
});


// controller to active or inactive status of category  

exports.updateCategoryStatus = asyncHandler(async (req, res) => {
    const { Id } = req.params;
    const { status } = req.body;

    const updatedCategory = await ProductCategory.findByIdAndUpdate(
        Id,
        { status, updatedAt: Date.now() },
        { new: true }
    );
    if (!updatedCategory) {
        return res.status(404).json({ message: 'Category not found' });
    }
    res.status(200).json(updatedCategory);
});



