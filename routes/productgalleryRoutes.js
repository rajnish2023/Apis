const express = require('express');
const { getProductGalleries, createProductGallery, deleteProductImage, upload } = require('../controllers/productgalleryController');

const router = express.Router();
 
router.get('/getproductgalleries', getProductGalleries);
router.post('/createprodyctgalleries', upload.array('files', 50), createProductGallery);
router.delete('/deletegalleryproduct/:galleryId/images/:imageIndex', deleteProductImage);

module.exports = router;
