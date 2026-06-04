const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const cors = require('cors');
const galleryRoutes = require('./routes/galleryRoutes')
const blogCategoryRoutes = require('./routes/blogCategoryRoutes');
const blogPostRoutes = require('./routes/blogPostRoutes');
const userAuthRoutes = require('./routes/userAuthRoute');
const frontendRoutes = require('./routes/frontendRoutes');
const productCategoryRoutes = require('./routes/ProductCategoryRoutes');
const productRoutes = require('./routes/ProductRoutes');
const productGalleryRoutes = require('./routes/productgalleryRoutes');
const locationRoutes = require('./routes/locationRoutes');
const productBrassGalleryRoutes = require('./routes/productbrassRoutes');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/uploads', express.static('/var/data/uploads'));


// Routes
app.use('/api', galleryRoutes);
app.use('/api', blogCategoryRoutes);
app.use('/api/blog', blogPostRoutes);
app.use('/api/auth', userAuthRoutes);
app.use('/api/frontend', frontendRoutes);
app.use('/api/productcategory', productCategoryRoutes);
app.use('/api/product', productRoutes);
app.use('/api/productgallery', productGalleryRoutes);
app.use('/api/productbrassgalleries', productBrassGalleryRoutes);
app.use('/api/locations', locationRoutes);


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on https://stonediscoveruk-apibackend.onrender.com:${PORT}`));
