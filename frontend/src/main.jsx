import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';

import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AddMerchant from './pages/AddMerchant';
import AddProduct from './pages/AddProduct';
import VerifyEmail from './pages/VerifyEmail';
import ManageMerchants from './pages/ManageMerchants';
import ManageCustomers from './pages/ManageCustomers'; // ← صفحة إدارة العملاء الجديدة
import Navbar from './components/Navbar';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* الناف بار تظهر فقط بعد اللوجين */}
        <Navbar />

        {/* المحتوى الرئيسي */}
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/add-merchant" element={<AddMerchant />} />
            <Route path="/add-product" element={<AddProduct />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/manage-merchants" element={<ManageMerchants />} />
            <Route path="/manage-customers" element={<ManageCustomers />} /> {/* ← الروت الجديد */}
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  </React.StrictMode>
);
