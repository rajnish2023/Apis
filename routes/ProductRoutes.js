const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  updateProductStatus
} = require('../controllers/productController');

const authUser = require('../middleware/authMiddleware');

router.post('/createproduct', authUser, upload.array('images'), createProduct);
router.get('/getproducts', getAllProducts);
router.get('/getproductbyId/:id', getProductById);
router.patch('/updateproduct/:id', authUser, upload.array('images'), updateProduct);
router.delete('/deleteproduct/:id', deleteProduct);
router.patch('/updateproductstatus/:id', updateProductStatus);

module.exports = router; 
