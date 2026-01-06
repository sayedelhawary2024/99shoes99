import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Navbar = () => {
  const [role, setRole] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedRole = localStorage.getItem('role');

    if (!token) {
      setRole('');
      return;
    }

    if (savedRole) {
      setRole(savedRole);
    } else {
      axios
        .get(`${process.env.REACT_APP_AUTH_API}/auth/user-role`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          setRole(res.data.role);
          localStorage.setItem('role', res.data.role);
        })
        .catch(() => {
          localStorage.clear();
          setRole('');
          navigate('/login');
        });
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setRole('');
    navigate('/login');
  };

  if (!localStorage.getItem('token')) return null;

  const getRoleName = () => {
    if (role === 'admin') return 'الأدمن 👑';
    if (role === 'merchant') return 'التاجر 🏪';
    return 'العميل 👤';
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* أقصى اليسار (RTL): الترحيب + تسجيل الخروج + زر الموبايل */}
          <div className="flex items-center space-x-reverse space-x-8">
            <div className="hidden md:flex items-center space-x-reverse space-x-4">
              <span className="text-lg font-medium text-gray-700">
                مرحباً، {getRoleName()}
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-6 py-2.5 rounded-lg font-semibold shadow-sm transition duration-300"
              >
                تسجيل الخروج
              </button>
            </div>

            {/* زر الهامبرجر للموبايل */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition duration-200"
              aria-label="فتح القائمة"
            >
              <svg className="w-7 h-7 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
                />
              </svg>
            </button>
          </div>

          {/* الجانب الأيمن: الروابط + اللوجو في أقصى اليمين خالص */}
          <div className="flex items-center space-x-reverse space-x-8">
            {/* الروابط (هتبقى على يسار اللوجو) */}
            <div className="hidden md:flex items-center space-x-reverse space-x-6">
              {role === 'admin' && (
                <>
                  <Link to="/add-merchant" className="text-gray-700 hover:text-indigo-600 font-medium px-4 py-2 rounded-lg transition duration-300">
                    إضافة تاجر
                  </Link>
                  <Link to="/manage-merchants" className="text-gray-700 hover:text-indigo-600 font-medium px-4 py-2 rounded-lg transition duration-300">
                    إدارة التجار
                  </Link>
                  <Link to="/manage-customers" className="text-gray-700 hover:text-indigo-600 font-medium px-4 py-2 rounded-lg transition duration-300">
                    إدارة العملاء
                  </Link>
                </>
              )}

              {role === 'merchant' && (
                <>
                  <Link to="/add-product" className="text-gray-700 hover:text-indigo-600 font-medium px-4 py-2 rounded-lg transition duration-300">
                    إضافة منتج
                  </Link>
                  <Link to="/my-products" className="text-gray-700 hover:text-indigo-600 font-medium px-4 py-2 rounded-lg transition duration-300">
                    منتجاتي
                  </Link>
                  <Link to="/my-orders" className="text-gray-700 hover:text-indigo-600 font-medium px-4 py-2 rounded-lg transition duration-300">
                    طلباتي
                  </Link>
                </>
              )}

              {role === 'customer' && (
                <>
                  <Link to="/products" className="text-gray-700 hover:text-indigo-600 font-medium px-4 py-2 rounded-lg transition duration-300">
                    تصفح المنتجات
                  </Link>
                  <Link to="/cart" className="text-gray-700 hover:text-indigo-600 font-medium px-4 py-2 rounded-lg transition duration-300">
                    عربة التسوق
                  </Link>
                  <Link to="/my-orders" className="text-gray-700 hover:text-indigo-600 font-medium px-4 py-2 rounded-lg transition duration-300">
                    طلباتي
                  </Link>
                  <Link to="/wishlist" className="text-gray-700 hover:text-indigo-600 font-medium px-4 py-2 rounded-lg transition duration-300">
                    المفضلة
                  </Link>
                </>
              )}
            </div>

            {/* اللوجو في أقصى اليمين خالص - يودي على /dashboard فقط */}
            <Link
              to="/dashboard"
              className="flex items-center space-x-reverse space-x-3 text-2xl font-extrabold text-gray-800 hover:text-indigo-600 transition duration-300"
            >
              <span className="text-3xl">🥾</span>
              <span>ShoeStore</span>
            </Link>
          </div>
        </div>
      </div>

      {/* قائمة الموبايل */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
          <div className="px-4 py-6 space-y-4">
            <div className="pb-4 border-b border-gray-200 text-center">
              <span className="text-lg font-medium text-gray-700">
                مرحباً، {getRoleName()}
              </span>
            </div>

            {role === 'admin' && (
              <>
                <Link to="/add-merchant" onClick={() => setMobileMenuOpen(false)} className="block py-3 px-5 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-lg font-medium text-center transition">
                  إضافة تاجر
                </Link>
                <Link to="/manage-merchants" onClick={() => setMobileMenuOpen(false)} className="block py-3 px-5 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-lg font-medium text-center transition">
                  إدارة التجار
                </Link>
                <Link to="/manage-customers" onClick={() => setMobileMenuOpen(false)} className="block py-3 px-5 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-lg font-medium text-center transition">
                  إدارة العملاء
                </Link>
              </>
            )}

            {role === 'merchant' && (
              <>
                <Link to="/add-product" onClick={() => setMobileMenuOpen(false)} className="block py-3 px-5 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-lg font-medium text-center transition">
                  إضافة منتج
                </Link>
                <Link to="/my-products" onClick={() => setMobileMenuOpen(false)} className="block py-3 px-5 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-lg font-medium text-center transition">
                  منتجاتي
                </Link>
                <Link to="/my-orders" onClick={() => setMobileMenuOpen(false)} className="block py-3 px-5 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-lg font-medium text-center transition">
                  طلباتي
                </Link>
              </>
            )}

            {role === 'customer' && (
              <>
                <Link to="/products" onClick={() => setMobileMenuOpen(false)} className="block py-3 px-5 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-lg font-medium text-center transition">
                  تصفح المنتجات
                </Link>
                <Link to="/cart" onClick={() => setMobileMenuOpen(false)} className="block py-3 px-5 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-lg font-medium text-center transition">
                  عربة التسوق
                </Link>
                <Link to="/my-orders" onClick={() => setMobileMenuOpen(false)} className="block py-3 px-5 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-lg font-medium text-center transition">
                  طلباتي
                </Link>
                <Link to="/wishlist" onClick={() => setMobileMenuOpen(false)} className="block py-3 px-5 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-lg font-medium text-center transition">
                  المفضلة
                </Link>
              </>
            )}

            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-3 px-5 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-lg font-medium text-center transition bg-indigo-100"
            >
              لوحة التحكم الرئيسية
            </Link>

            <button
              onClick={handleLogout}
              className="w-full mt-6 bg-red-500 hover:bg-red-600 text-white py-3 rounded-lg font-bold text-lg shadow-md transition duration-300"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
