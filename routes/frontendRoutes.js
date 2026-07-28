const express = require('express');
const FrontViewController = require('../controllers/FrontendController');

const router = express.Router();

// Route to fetch all blogs
router.get('/blogs', FrontViewController.getAllBlogs);

// Route to fetch blogs by category slug
router.get('/blogs/category/:category', FrontViewController.getBlogByCategorySlug);

// Route to fetch blogs by author
router.get('/blogs/author/:author', FrontViewController.getBlogsByAuthor);


//Route to fetch blog detaisl by slug 
router.get('/blogs/:slug', FrontViewController.getBlogBySlug);

// Route to fetch categories list 
router.get('/blog/categories', FrontViewController.getCategories);

// Route to get author list
router.get('/blog/authors', FrontViewController.getAuthors);


//route to show blog preview
router.get('/blogs/preview/:slug', FrontViewController.getBlogPreview);


// Route to fetch all active categories
router.get('/categories', FrontViewController.getProductCategories);

// Route to ProductCategory details by slug
router.get('/categorydetailstest/:categorySlug/:subcategorySlug', FrontViewController.getProductCategoryBySlugtest);

router.get('/categorydetails/:slug',FrontViewController.getProductCategoryBySlug)

// Route tp fetch all products by category slug

router.get('/productscategory/:category', FrontViewController.getProductsByCategorySlug);

// Route to fetch products by parent category slug and subcategory slug
router.get('/productscategory/:parentCategorySlug/:subcategorySlug', FrontViewController.getProductsBySubcategorySlug);


// Route to fetch all active products
router.get('/products', FrontViewController.getAllProducts);

// Route to fetch product details by slug
router.get('/productdetails/:slug', FrontViewController.getProductBySlug);

// Route to get Product Media Images

router.get('/productgalleryimages', FrontViewController.getProductGalleryImages);

// Route to get Product Brass Gallery Images

router.get('/productbrassgalleryimages', FrontViewController.getProductBrassGalleryImages);

// Route to get All Locations
router.get('/locations',FrontViewController.getAllLocations);

//Route to get location details
router.get('/locationdetails/:slug',FrontViewController.locationdetails);








 

module.exports = router;