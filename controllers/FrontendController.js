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
        const blogs = await Blog.find({ status: 'Published' }).populate('author').populate('category');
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
        const categories = await BlogCategory.find({ status: 'Active' });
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
        const blogs = await Blog.find({ category: blogCategory._id });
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
        const blogs = await Blog.find({ author: user._id, status: 'Published' }).populate('author').populate('category');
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
        });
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
        const categories = await ProductCategory.find({ status: 'active' });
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
        const products = await Product.find({ category: category._id, status: 'active' })
            .select('title images slug');
        res.status(200).json({ category, products });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};


//fetch all products with status active and populate the category
exports.getAllProducts = async (req, res) => {
    try {
        const products = await Product.find({ status: 'active' }).populate('category');
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}



//fetch product by slug with status active and populate the category also related products
exports.getProductBySlug = async (req, res) => {
    const { slug } = req.params;
    try {
        const product = await Product.findOne({ slug, status: 'active' }).populate('category');
        if (!product) {
            return res.status(404).json({ message: 'Product not found or not active' });
        }
        const relatedProducts = await
            Product.find({ category: product.category, _id: { $ne: product._id }, status: 'active' }).select('title slug images');
        res.status(200).json({ product, relatedProducts });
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
        const products = await Product.find({ category: productCategory._id, status: 'active' })
            .select('title slug image')
            .populate('category');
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
        const locations = await Location.find({ status: 'active' });
        res.status(200).json(locations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})


//get location details by slug
exports.locationdetails = asyncHandler(async (req,res) =>{
     const { slug } = req.params;
    try {
        const location = await Location.findOne({ slug, status: 'active' });
        if (!location) {
            return res.status(404).json({ message: 'Location not found or not published' });
        }
        res.status(200).json(location);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})






