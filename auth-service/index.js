const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Resend } = require('resend');
require('dotenv').config();

const app = express();
app.use(express.json());

// الحل الرئيسي للمشكلة: السماح بـ CORS من موقعك الفعلي
app.use(cors({
  origin: 'http://72.60.186.188', // IP موقعك العام
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

const userSchema = new mongoose.Schema({
  name: String,
  phone: String,
  email: String,
  password: String,
  role: { type: String, default: 'customer' },
  isVerified: { type: Boolean, default: false },
  isApproved: { type: Boolean, default: false },
  verificationCode: String,
  verificationCodeExpires: Date,
  lastVerificationAttempt: Date,
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);
const resend = new Resend(process.env.RESEND_API_KEY);

// Middleware to verify JWT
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

// Register (customer only)
app.post('/register', async (req, res) => {
  const { name, phone, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) return res.status(400).send('User already exists');

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      phone,
      email,
      password: hashedPassword,
      role: 'customer',
      isApproved: false,
    });
    await user.save();

    console.log('='.repeat(80));
    console.log('NEW CUSTOMER PENDING APPROVAL');
    console.log(`Name: ${name} | Email: ${email} | Phone: ${phone}`);
    console.log('Waiting for admin approval...');
    console.log('='.repeat(80));

    res.status(201).send('تم التسجيل بنجاح! حسابك في انتظار موافقة الأدمن.');
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).send('Server error');
  }
});

// Login
app.post('/login', async (req, res) => {
  const { identifier, password } = req.body;
  try {
    const user = await User.findOne({ $or: [{ email: identifier }, { phone: identifier }] });
    if (!user) return res.status(400).send('User not found');

    if (user.role !== 'customer' && !user.isApproved) {
      user.isApproved = true;
      await user.save();
    }

    if (user.role === 'customer' && !user.isApproved) {
      return res.status(403).send('حسابك في انتظار موافقة الأدمن. لا يمكنك تسجيل الدخول حاليًا.');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).send('Invalid credentials');

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, role: user.role });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).send('Server error');
  }
});

// Approve customer (admin only)
app.post('/approve-customer/:id', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).send('Access forbidden');
  const { id } = req.params;
  try {
    const customer = await User.findOne({ _id: id, role: 'customer' });
    if (!customer) return res.status(404).send('Customer not found');
    customer.isApproved = true;
    await customer.save();
    console.log(`Customer approved by admin: ${customer.email}`);
    res.send('Customer approved successfully');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get pending customers (admin only)
app.get('/pending-customers', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).send('Access forbidden');
  try {
    const pending = await User.find({ role: 'customer', isApproved: false }).select('name email phone _id createdAt');
    res.json(pending);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get approved customers (admin only)
app.get('/approved-customers', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).send('Access forbidden');
  try {
    const approved = await User.find({ role: 'customer', isApproved: true }).select('name email phone _id createdAt');
    res.json(approved);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get all customers (admin only)
app.get('/customers', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).send('Access forbidden');
  try {
    const customers = await User.find({ role: 'customer' }).select('name email phone isApproved _id createdAt');
    res.json(customers);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Update customer (admin only)
app.put('/customer/:id', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).send('Access forbidden');
  const { id } = req.params;
  const { name, phone, email, password } = req.body;
  try {
    const customer = await User.findOne({ _id: id, role: 'customer' });
    if (!customer) return res.status(404).send('Customer not found');

    customer.name = name || customer.name;
    customer.phone = phone || customer.phone;
    customer.email = email || customer.email;
    if (password) {
      customer.password = await bcrypt.hash(password, 10);
    }
    await customer.save();
    res.send('Customer updated successfully');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Delete customer (admin only)
app.delete('/customer/:id', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).send('Access forbidden');
  const { id } = req.params;
  try {
    const customer = await User.findOneAndDelete({ _id: id, role: 'customer' });
    if (!customer) return res.status(404).send('Customer not found');
    console.log(`Customer deleted by admin: ${customer.email}`);
    res.send('Customer deleted successfully');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Add merchant (admin only)
app.post('/add-merchant', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).send('Access forbidden');
  const { name, phone, email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      phone,
      email,
      password: hashedPassword,
      role: 'merchant',
      isApproved: true,
    });
    await user.save();
    res.status(201).send('Merchant added');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get user role (protected)
app.get('/user-role', verifyToken, (req, res) => {
  res.json({ role: req.user.role });
});

// Get merchants (admin only)
app.get('/merchants', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).send('Access forbidden');
  try {
    const merchants = await User.find({ role: 'merchant' }).select('name email phone _id');
    res.json(merchants);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Update merchant (admin only)
app.put('/merchant/:id', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).send('Access forbidden');
  const { id } = req.params;
  const { name, phone, email, password } = req.body;
  try {
    const merchant = await User.findOne({ _id: id, role: 'merchant' });
    if (!merchant) return res.status(404).send('Merchant not found');

    merchant.name = name || merchant.name;
    merchant.phone = phone || merchant.phone;
    merchant.email = email || merchant.email;
    if (password) {
      merchant.password = await bcrypt.hash(password, 10);
    }
    await merchant.save();
    res.send('Merchant updated successfully');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Delete merchant (admin only)
app.delete('/merchant/:id', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).send('Access forbidden');
  const { id } = req.params;
  try {
    const merchant = await User.findOneAndDelete({ _id: id, role: 'merchant' });
    if (!merchant) return res.status(404).send('Merchant not found');
    res.send('Merchant deleted successfully');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});


// تبديل حالة الموافقة (حظر أو إلغاء حظر) للعميل - admin only
app.post('/toggle-customer-approval/:id', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).send('Access forbidden');
  const { id } = req.params;
  try {
    const customer = await User.findOne({ _id: id, role: 'customer' });
    if (!customer) return res.status(404).send('Customer not found');
    customer.isApproved = !customer.isApproved;
    await customer.save();
    console.log(`Customer ${customer.isApproved ? 'approved (unblocked)' : 'blocked'}: ${customer.email}`);
    res.send(`تم ${customer.isApproved ? 'إلغاء حظر' : 'حظر'} العميل بنجاح`);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Add customer by admin (admin only) - إضافة عميل من الأدمن مباشرة
app.post('/add-customer', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).send('Access forbidden');

  const { name, phone, email, password, isApproved = true } = req.body;

  if (!name || !phone || !email || !password) {
    return res.status(400).send('جميع الحقول مطلوبة: الاسم، الهاتف، الإيميل، كلمة المرور');
  }

  try {
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) return res.status(400).send('الإيميل أو رقم الهاتف مستخدم بالفعل');

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      phone,
      email,
      password: hashedPassword,
      role: 'customer',
      isApproved: isApproved, // الأدمن يقدر يحدد مباشرة مفعل أو لا
    });

    await user.save();

    console.log('='.repeat(80));
    console.log('NEW CUSTOMER ADDED BY ADMIN');
    console.log(`Name: ${name} | Email: ${email} | Phone: ${phone} | Approved: ${isApproved}`);
    console.log('='.repeat(80));

    res.status(201).send('تم إضافة العميل بنجاح');
  } catch (err) {
    console.error('Add customer by admin error:', err);
    res.status(500).send('Server error');
  }
});
app.listen(process.env.PORT, () => console.log(`Auth service running on port ${process.env.PORT}`));
