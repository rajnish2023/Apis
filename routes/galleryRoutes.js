const express = require('express');
const router = express.Router();
const { getGalleries, createGallery,deleteGalleryImage, upload } = require('./../controllers/galleryController'); 


router.get('/getgalleries', getGalleries);
router.post('/creategalleries', upload.array('files'), createGallery);
router.delete('/deletegalleryproduct/:galleryId/images/:imageIndex', deleteGalleryImage);


module.exports = router;
