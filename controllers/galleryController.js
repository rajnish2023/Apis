const asyncHandler = require('express-async-handler');
const Gallery = require('../models/Gallery');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
 
 
const uploadPath = '/var/data/uploads';
 

if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
}
 

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
 
const upload = multer({ storage });
 
const getGalleries = asyncHandler(async (req, res) => {
    const galleries = await Gallery.find().sort({ createdAt: -1 });
    res.status(200).json(galleries);
});
 
const createGallery = asyncHandler(async (req, res) => {
    const newGallery = new Gallery({
        images: req.files.map(file => file.filename),
        createdAt: new Date(),
    });
    await newGallery.save();
    res.status(201).json({ message: 'Gallery created successfully' });
});

const deleteGalleryImage = asyncHandler(async (req, res) => {
    const { galleryId, imageIndex } = req.params;
    const index = parseInt(imageIndex, 10);

    const gallery = await Gallery.findById(galleryId);
    if (!gallery) {
        res.status(404);
        throw new Error('Gallery not found');
    }

    if (isNaN(index) || index < 0 || index >= gallery.images.length) {
        res.status(400);
        throw new Error('Invalid image index');
    }
 
    const filePath = path.join(uploadPath, gallery.images[index]);
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }
 
    gallery.images.splice(index, 1);
    gallery.alts.splice(index, 1);
    gallery.titles.splice(index, 1);
 
    if (gallery.images.length === 0) {
        await Gallery.findByIdAndDelete(galleryId);
        return res.status(200).json({ message: 'Image deleted and empty gallery removed', data: null });
    }

    await gallery.save();
    res.status(200).json({ message: 'Image deleted successfully', data: gallery });
});

 
module.exports = { getGalleries, createGallery, deleteGalleryImage, upload }; 