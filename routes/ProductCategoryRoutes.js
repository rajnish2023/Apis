const express = require('express');
const router = express.Router();
const ProductCategoryController = require('../controllers/ProductCategoryController');
const authUser = require('../middleware/authMiddleware');
const multer = require('multer');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, '/var/data/uploads');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + file.originalname);
    },
});
const upload = multer({ storage: storage });


router.post(
    '/createproductcategory',
    upload.fields([
        { name: 'image', maxCount: 1 },
        { name: 'categoryicon', maxCount: 1 },
        { name: 'featuredimage', maxCount: 1 },
        { name: 'aboutusimage', maxCount: 1 },
        { name: 'ctaimage', maxCount: 1 },
    ]),
    ProductCategoryController.createCategory
);
router.get('/getproductcategories', ProductCategoryController.getCategories);
router.get('/productcategorydetails/:slug', ProductCategoryController.getCategoryBySlug);
router.patch('/updateproductCategory/:Id', upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'categoryicon', maxCount: 1 },
    { name: 'featuredimage', maxCount: 1 },
    { name: 'aboutusimage', maxCount: 1 },
    { name: 'ctaimage', maxCount: 1 },
]), ProductCategoryController.updateCategory);
router.get('/getproductcategorybyId/:Id', ProductCategoryController.getCategoryById);
router.delete('/deleteproductcategory/:Id', ProductCategoryController.deleteCategory);
router.patch('/updateproductcategorystatus/:Id', ProductCategoryController.updateCategoryStatus);

module.exports = router;
