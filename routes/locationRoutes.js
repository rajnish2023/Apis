const express = require('express');
const router = express.Router();
const multer = require('multer');

const {
  getLocations,
  createLocation,
  getLocationById,
  updateLocation,
  deleteLocation,
  updateLocationStatus,
} = require('../controllers/locationController');

const authUser = require('../middleware/authMiddleware');
 
const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const isValid = allowed.test(file.originalname.toLowerCase());
    if (isValid) cb(null, true);
    else cb(new Error('Only image files allowed'));
  },
});
 


const uploadFields = upload.fields([
  { name: 'banner', maxCount: 1 },
  { name: 'gallery_0', maxCount: 20 }
]);
 

router.get('/getlocations',getLocations); 
router.post('/create',authUser, uploadFields, createLocation);
router.get('/edit/:id',getLocationById)
router.put('/update/:id',authUser, uploadFields, updateLocation);
router.delete('/delete/:id', deleteLocation);
router.patch('/status/:id', updateLocationStatus);

module.exports = router;