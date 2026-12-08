const Location = require('../models/Location');
const fs = require('fs');
const path = require('path');

const uploadPath = '/var/data/uploads';


const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};
 
const saveFile = (file) => {
  const dir = path.join(uploadPath);
  ensureDir(dir);

  const fileName = file.originalname.replace(/\s/g, '').toLowerCase();;
  const filePath = path.join(dir, fileName);

  fs.writeFileSync(filePath, file.buffer);

  return `${fileName}`;  
};
 
const generateSlug = (text = '') =>
  text.toLowerCase().trim().replace(/[\s_]+/g, '-').replace(/[^\w\-]+/g, '');


exports.getLocations = async (req, res) => {
  try {
    const locations = await Location.find().populate('products').sort({ createdAt: -1 });

    res.json({
      success: true,
      data: locations,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch locations',
    });
  }
};
 
exports.createLocation = async (req, res) => {
    console.log(req.body);
  try {
    const {
      title,
      slug,
      shortdescription,
      description,
      metaTitle,
      metaDescription,
      metaKeywords,
      status,
    } = req.body;

    const galleriesData = JSON.parse(req.body.galleries || '[]');
    const faqs = JSON.parse(req.body.faqs || '[]');
    const schemas = JSON.parse(req.body.schemas || '[]');
    const products = JSON.parse(req.body.products || '[]');
 
    let bannerPath = '';
    if (req.files?.banner) {
      bannerPath = saveFile(req.files.banner[0]);
    }
 
    const galleryFiles = req.files?.gallery_0 || [];
    const imagePaths = galleryFiles.map((file) => saveFile(file));

    const galleries = [
      {
        images: imagePaths,
        altTexts: galleriesData[0]?.altTexts || [],
      },
    ];

    let finalSlug = slug ? generateSlug(slug) : generateSlug(title);

    let exists = await Location.findOne({ slug: finalSlug });
    let i = 1;
    while (exists) {
      finalSlug = `${generateSlug(title)}-${i++}`;
      exists = await Location.findOne({ slug: finalSlug });
    }

    const location = await Location.create({
      title,
      slug: finalSlug,
      shortdescription,
      description,
      banner: bannerPath,
      galleries,
      products,
      metaTitle,
      metaDescription,
      metaKeywords,
      status,
      faqs,
      schemas
    });

    res.status(201).json({ success: true, data: location });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};

 exports.getLocationById = async (req, res) => {
  try {
    const { id } = req.params;

    const location = await Location.findById(id).populate('products');

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Location not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: location,
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};
 
exports.updateLocation = async (req, res) => {
    console.log(req.body);
  try {
    const { id } = req.params;

    const location = await Location.findById(id);
    if (!location) return res.status(404).json({ success: false });

    const {
      title,
      slug,
      shortdescription,
      description,
      metaTitle,
      metaDescription,
      metaKeywords,
      status,
    } = req.body;

    const galleriesData = JSON.parse(req.body.galleries || '[]');
    const faqs = JSON.parse(req.body.faqs || '[]');
    const schemas = JSON.parse(req.body.schemas || '[]');
    const products = JSON.parse(req.body.products || '[]');
 
    if (req.files?.banner) {
      location.banner = saveFile(req.files.banner[0]);
    }
 
    if (!location.galleries || location.galleries.length === 0) {
        location.galleries = [{ images: [], altTexts: [] }];
    }
    
    if (galleriesData.length > 0 && galleriesData[0].images !== undefined) {
        location.galleries[0].images = galleriesData[0].images;
    }

    if (req.files?.gallery_0) {
      const newImgs = req.files.gallery_0.map((f) => saveFile(f));
      location.galleries[0].images.push(...newImgs);
    }
    
    if (galleriesData.length > 0) {
        location.galleries[0].altTexts = galleriesData[0]?.altTexts || [];
    }
 
    if (title || slug) {
      let newSlug = slug ? generateSlug(slug) : generateSlug(title);

      let exists = await Location.findOne({ slug: newSlug, _id: { $ne: id } });
      let i = 1;

      while (exists) {
        newSlug = `${generateSlug(title)}-${i++}`;
        exists = await Location.findOne({ slug: newSlug, _id: { $ne: id } });
      }

      location.slug = newSlug;
    }
 
    location.title = title ?? location.title;
    location.shortdescription = shortdescription ?? location.shortdescription;
    location.description = description ?? location.description;
    location.metaTitle = metaTitle ?? location.metaTitle;
    location.metaDescription = metaDescription ?? location.metaDescription;
    location.metaKeywords = metaKeywords ?? location.metaKeywords;
    location.status = status ?? location.status;
    location.faqs = faqs.length ? faqs : location.faqs;
    location.schemas = schemas.length ? schemas : location.schemas;
    location.products = products;

    await location.save();

    res.json({ success: true, data: location });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};
 
exports.deleteLocation = async (req, res) => {
  try {
    const { id } = req.params;

    const location = await Location.findByIdAndDelete(id);
    if (!location) return res.status(404).json({ success: false });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false });
  }
};
 
exports.updateLocationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const location = await Location.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    res.json({ success: true, data: location });
  } catch (err) {
    res.status(500).json({ success: false });
  }
};