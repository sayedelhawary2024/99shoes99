const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors({ origin: 'http://localhost:5173' }));

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

const productSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: Number,
  imageUrl: String,
  merchantId: mongoose.Schema.Types.ObjectId
});

const Product = mongoose.model('Product', productSchema);

// Verify JWT
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).send('Access denied');
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(400).send('Invalid token');
  }
};

// Merchant only: Add product
app.post('/add-product', verifyToken, async (req, res) => {
  if (req.user.role !== 'merchant') return res.status(403).send('Access forbidden');
  const { name, description, price, imageUrl } = req.body;
  const product = new Product({ name, description, price, imageUrl, merchantId: req.user.id });
  await product.save();
  res.status(201).send('Product added');
});

app.listen(process.env.PORT, () => console.log(`Product service running on port ${process.env.PORT}`));
