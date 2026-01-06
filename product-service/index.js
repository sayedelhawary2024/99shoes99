const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
app.use(express.json());

// مهم جدًا: السماح للـ frontend من أي origin (أو حدد IP السيرفر)
app.use(cors({
  origin: true, // أو '*' لو عايز كل حاجة، أو 'http://your-ip'
  credentials: true
}));

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// أهم سطر: عرض الصور
app.use('/uploads', express.static(uploadDir));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB error:', err));

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, enum: ['رجالي', 'حريمي', 'أطفالي'], default: 'رجالي' },
  variants: [{
    color: String,
    sizes: [{ size: String, stock: Number }]
  }],
  images: [String],
  merchantId: mongoose.Schema.Types.ObjectId
});

const Product = mongoose.model('Product', productSchema);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, unique);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    if (allowed.test(file.mimetype) && allowed.test(path.extname(file.originalname).toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('صور فقط!'));
    }
  }
});

const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json('No token');
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(400).json('Invalid token');
  }
};

// إضافة منتج
app.post('/add-product', verifyToken, upload.array('images', 10), async (req, res) => {
  if (req.user.role !== 'merchant') return res.status(403).json('Forbidden');

  try {
    const { name, description, price, category, variants } = req.body;
    const parsedVariants = JSON.parse(variants);
    const imagePaths = req.files.map(f => `/uploads/${f.filename}`);

    const product = new Product({
      name,
      description,
      price: Number(price),
      category: category || 'رجالي',
      variants: parsedVariants,
      images: imagePaths,
      merchantId: req.user.id
    });

    await product.save();
    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json('Server error');
  }
});

// جلب منتجات التاجر
app.get('/my-products', verifyToken, async (req, res) => {
  if (req.user.role !== 'merchant') return res.status(403).json('Forbidden');
  const products = await Product.find({ merchantId: req.user.id }).sort({ createdAt: -1 });
  res.json(products);
});

// تعديل منتج
app.put('/update-product/:id', verifyToken, upload.array('images', 10), async (req, res) => {
  if (req.user.role !== 'merchant') return res.status(403).json('Forbidden');

  const product = await Product.findOne({ _id: req.params.id, merchantId: req.user.id });
  if (!product) return res.status(404).json('Not found');

  const { name, description, price, category, variants } = req.body;
  if (name) product.name = name;
  if (description) product.description = description;
  if (price) product.price = Number(price);
  if (category) product.category = category;
  if (variants) product.variants = JSON.parse(variants);
  if (req.files?.length > 0) {
    const newPaths = req.files.map(f => `/uploads/${f.filename}`);
    product.images.push(...newPaths);
  }

  await product.save();
  res.json(product);
});

// حذف منتج (اختياري)
app.delete('/delete-product/:id', verifyToken, async (req, res) => {
  if (req.user.role !== 'merchant') return res.status(403).json('Forbidden');
  const product = await Product.findOneAndDelete({ _id: req.params.id, merchantId: req.user.id });
  if (!product) return res.status(404).json('Not found');
  res.json('Deleted');
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Product service running on http://0.0.0.0:${PORT}`);
  console.log(`Images: http://YOUR_SERVER_IP:${PORT}/uploads/filename.jpg`);
});
