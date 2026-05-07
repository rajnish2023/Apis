const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  updateProductStatus,
  updateProductNoindex
} = require('../controllers/productController');

const authUser = require('../middleware/authMiddleware');

router.post('/createproduct', authUser, upload.fields([
    { name: 'images', maxCount: 5 },
    { name: 'featuredimage', maxCount: 1 },
]), createProduct);
router.get('/getproducts', getAllProducts);
router.get('/getproductbyId/:id', getProductById);
router.patch('/updateproduct/:id', authUser, upload.fields([
    { name: 'images', maxCount: 5 },
    { name: 'featuredimage', maxCount: 1 },
]), updateProduct);
router.delete('/deleteproduct/:id', deleteProduct);
router.patch('/updateproductstatus/:id', updateProductStatus);
router.put('/productnoindex/:id',updateProductNoindex);

module.exports = router; 
