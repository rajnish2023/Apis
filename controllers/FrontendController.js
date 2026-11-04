const Blog = require('../models/BlogPost');
const BlogCategory = require('../models/BlogCategory');
const ProductCategory = require('../models/ProductCategory');
const Product = require('../models/Product');
const User = require('../models/User');
const Gallery = require('../models/ProductGallery');
const ProductBrassGallery = require('../models/ProductBrassGallery');
const Location = require('../models/Location');
const asyncHandler = require('express-async-handler');

// Fetch all blogs with status published and populate author and category 

exports.getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find({ status: 'Published' }).populate('author').populate('category').sort({ createdAt: -1 });
        res.status(200).json(blogs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};



// Fetch blog by slug
// exports.getBlogBySlug = async (req, res) => {
//     const { slug } = req.params;
//     try {
//         const blog = await Blog.findOne({ slug }).populate('author').populate('category');
//         res.status(200).json(blog);
//     }
//     catch (error) {
//         res.status(500).json({ message: error.message });
//     }
// };

exports.getBlogBySlug = async (req, res) => {
    const { slug } = req.params;
    try {
        const blog = await Blog.findOne({ slug, status: 'Published' }).populate('author').populate('category');
        if (!blog) {
            return res.status(404).json({ message: 'Blog not found or not published' });
        }
        res.status(200).json(blog);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// fetch categories list if status is active  

exports.getCategories = async (req, res) => {
    try {
        const categories = await BlogCategory.find({ status: 'Active' }).sort({ createdAt: -1 });
        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

//find blogs by category first find the category by slug and then populate the blogs 

exports.getBlogByCategorySlug = async (req, res) => {
    const { category } = req.params;
    try {
        const blogCategory = await BlogCategory.findOne({ slug: category });
        const blogs = await Blog.find({ category: blogCategory._id }).sort({ createdAt: -1 });
        res.status(200).json(blogs);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
}

//fetch bloglist by author name  first find the author by name and then populate the blogs  with status published 


exports.getBlogsByAuthor = async (req, res) => {
    const { author } = req.params;
    try {
        const user = await User.findOne({ slug: author });
        const blogs = await Blog.find({ author: user._id, status: 'Published' }).populate('author').populate('category').sort({ createdAt: -1 });
        res.status(200).json(blogs);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
}

//fetch authors list if status is active

exports.getAuthors = async (req, res) => {
    try {
        const authors = await User.find({ 
            status: 'Active', 
            role: { $ne: 'superAdmin' }  
        }).sort({ createdAt: -1 });
        res.status(200).json(authors);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


//blog show preview 

exports.getBlogPreview = async (req, res) => {
    const { slug } = req.params;
    try {
        const blog = await Blog.findOne({ slug }).populate('author').populate('category');
        res.status(200).json(blog);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};


//fetch all product categories with status active

exports.getProductCategories = async (req, res) => {
    try {
        const categories = await ProductCategory.find({ status: 'active' }).populate('parent', 'title slug').sort({ createdAt: -1 });
        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}


//fetch product categories by slug with status active
exports.getProductCategoryBySlug = async (req, res) => {
    const { slug } = req.params;
    try {
        const category = await ProductCategory.findOne({ slug, status: 'active' });
        if (!category) {
            return res.status(404).json({ message: 'Category not found or not active' });
        }
        
        const subcategories = await ProductCategory.find({ parent: category._id, status: 'active' }).sort({ createdAt: -1 });
        const subcategoryIds = subcategories.map(sub => sub._id);
        const categoryIds = [category._id, ...subcategoryIds];

        const products = await Product.find({
            $or: [
                { category: { $in: categoryIds } },
                { subcategory: { $in: categoryIds } }
            ],
            status: 'active'
        }).select('title images slug').sort({ createdAt: -1 });
        res.status(200).json({ category, products });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};


exports.getProductCategoryBySlugtest = async (req, res) => {
    const { categorySlug, subcategorySlug } = req.params;
    
    try {
        const parentCategory = await ProductCategory.findOne({ 
            slug: categorySlug, 
            status: 'active' 
        });

        if (!parentCategory) {
            return res.status(404).json({ message: 'Parent category not found or not active' });
        }
        
        const subcategory = await ProductCategory.findOne({ 
            slug: subcategorySlug,
            parent: parentCategory._id,
            status: 'active' 
        });

        if (!subcategory) {
            return res.status(404).json({ message: 'Subcategory not found under this parent category' });
        }
        const products = await Product.find({
            $or: [
                { category: subcategory._id },
                { subcategory: subcategory._id }
            ],
            status: 'active'
        }).select('title images slug').sort({ createdAt: -1 });
      
        res.status(200).json({ category: subcategory, products });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};


//fetch all products with status active and populate the category
exports.getAllProducts = async (req, res) => {
    try {
        const products = await Product.find({ status: 'active' })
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
                doc.subcategory = doc.category;
                doc.category = doc.category.parent;
            }
            return doc;
        });

        res.status(200).json(formatted);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}



//fetch product by slug with status active and populate the category also related products
exports.getProductBySlug = async (req, res) => {
    const { slug } = req.params;
    try {
        const product = await Product.findOne({ slug, status: 'active' })
            .populate({
                path: 'category',
                select: 'title slug parent description image featuredimage categoryicon aboutusimage ctaimage faqs metaTitle metaDescription metaKeywords status',
                populate: { path: 'parent', select: 'title slug' }
            })
            .populate('subcategory', 'title slug');
        if (!product) {
            return res.status(404).json({ message: 'Product not found or not active' });
        }
        const doc = product.toObject();
        if (doc.category && doc.category.parent) {
            doc.subcategory = doc.category;
            doc.category = doc.category.parent;
        }
        // Determine query for related products based on whether a subcategory exists
        const relatedQuery = { _id: { $ne: doc._id }, status: 'active' };
        if (product.subcategory) {
            relatedQuery.subcategory = product.subcategory._id;
        } else if (product.category) {
            relatedQuery.category = product.category._id;
        }

        const relatedProducts = await Product.find(relatedQuery).select('title slug images').sort({ createdAt: -1 }).limit(10);
        res.status(200).json({ product: doc, relatedProducts });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
}



//fetch all products by category slug with status active and populate the category
exports.getProductsByCategorySlug = async (req, res) => {
    const { category } = req.params;
    try {
        const productCategory = await ProductCategory.findOne({ slug: category, status: 'active' });
        if (!productCategory) {
            return res.status(404).json({ message: 'Category not found or not active' });
        }

        // Find all subcategories under this category
        const subcategories = await ProductCategory.find({ parent: productCategory._id, status: 'active' }).sort({ createdAt: -1 });
        const subcategoryIds = subcategories.map(sub => sub._id);
        const categoryIds = [productCategory._id, ...subcategoryIds];

        const products = await Product.find({
            $or: [
                { category: { $in: categoryIds } },
                { subcategory: { $in: categoryIds } }
            ],
            status: 'active'
        })
        .select('title slug images')
        .populate('category', 'title slug parent')
        .populate('subcategory', 'title slug')
        .sort({ createdAt: -1 });
        res.status(200).json({ category: productCategory, products });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


exports.getProductGalleryImages = asyncHandler(async (req, res) => {
    const galleries = await Gallery.find().sort({ createdAt: -1 });
    res.status(200).json(galleries);
});


exports.getProductBrassGalleryImages = asyncHandler(async (req, res) => {
    const galleries = await ProductBrassGallery.find().sort({ createdAt: -1 });
    res.status(200).json(galleries);
});


// get all locations
exports.getAllLocations = asyncHandler(async (req,res) => {
 try {
        const locations = await Location.find({ status: 'active' }).populate('products').sort({ createdAt: -1 });
        res.status(200).json(locations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})


//get location details by slug
 exports.locationdetails = asyncHandler(async (req, res) => {
    const { slug } = req.params;

    try {
        const location = await Location.findOne({
            slug,
            status: "active",
        }).populate({
            path: "products",
            select: "title slug images"
        });

        if (!location) {
            return res.status(404).json({
                message: "Location not found or not published",
            });
        }

        res.status(200).json(location);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
});

// fetch products by parent category slug and subcategory slug
exports.getProductsBySubcategorySlug = async (req, res) => {
    const { parentCategorySlug, subcategorySlug } = req.params;
    try {
        const parentCategory = await ProductCategory.findOne({ slug: parentCategorySlug, status: 'active' });
        if (!parentCategory) {
            return res.status(404).json({ message: 'Parent category not found or not active' });
        }

        const subcategory = await ProductCategory.findOne({ 
            slug: subcategorySlug, 
            parent: parentCategory._id, 
            status: 'active' 
        });
        if (!subcategory) {
            return res.status(404).json({ message: 'Subcategory not found or not active' });
        }

        const products = await Product.find({
            $or: [
                { subcategory: subcategory._id },
                { category: subcategory._id }
            ],
            status: 'active'
        })
        .populate('category', 'title slug parent')
        .populate('subcategory', 'title slug')
        .sort({ createdAt: -1 });

        res.status(200).json({ parentCategory, subcategory, products });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};






