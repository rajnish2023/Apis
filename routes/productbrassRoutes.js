const express = require('express');
const { getProductGalleries, createProductGallery, deleteProductImage, upload } = require('../controllers/ProductbrassController');

const router = express.Router();
 
router.get('/getproductbrassgalleries', getProductGalleries);
router.post('/createproductbrassgalleries', upload.array('files', 50), createProductGallery);
router.delete('/deletegallerybrassproduct/:galleryId/images/:imageIndex', deleteProductImage);

module.exports = router;
