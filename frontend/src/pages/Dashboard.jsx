import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [role, setRole] = useState('');
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    axios
      .get('/api/auth/user-role', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setRole(res.data.role);

        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          setUserName(payload.name || '');
        } catch (e) {
          setUserName('');
        }

        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch role:', err);
        localStorage.removeItem('token');
        navigate('/login', { replace: true });
      });
  }, [navigate]);

  const handleLogout = () => {
    if (window.confirm('هل أنت متأكد من تسجيل الخروج؟')) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      navigate('/login', { replace: true });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-indigo-600 mb-4"></div>
          <p className="text-xl text-gray-700 font-medium">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  const getRoleConfig = () => {
    switch (role) {
      case 'admin':
        return {
          title: 'لوحة تحكم الأدمن',
          subtitle: 'إدارة كاملة للمتجر والمستخدمين',
          actions: [
            { to: '/add-merchant', label: 'إضافة تاجر جديد', icon: '👤' },
            { to: '/add-customer', label: 'إضافة عميل جديد', icon: '➕👥' },
            { to: '/manage-merchants', label: 'إدارة التجار', icon: '🏪' },
            { to: '/manage-customers', label: 'إدارة العملاء', icon: '👥' },
          ],
        };

      case 'merchant':
        return {
          title: 'لوحة تحكم التاجر',
          subtitle: 'إدارة منتجاتك ومتجرك الخاص',
          actions: [
            { to: '/add-product', label: 'إضافة منتج جديد', icon: '🥾' },
            { to: '/my-products', label: 'منتجاتي', icon: '📦' },
          ],
        };

      default: // customer
        return {
          title: 'مرحباً بك في ShoeStore',
          subtitle: 'استمتع بتسوق الأحذية المفضلة لديك',
          actions: [
            { to: '/products', label: 'تصفح المنتجات', icon: '🛍️' },
            { to: '/cart', label: 'سلة التسوق', icon: '🛒' },
            { to: '/orders', label: 'طلباتي', icon: '📋' },
          ],
        };
    }
  };

  const config = getRoleConfig();

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 text-right">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10 flex flex-col sm:flex-row-reverse justify-between items-center gap-6">
          <div className="text-right">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-800">
              {config.title}
            </h1>
            {userName && (
              <p className="text-2xl text-indigo-600 mt-2">مرحباً، {userName} 👋</p>
            )}
            <p className="text-xl text-gray-600 mt-4 max-w-3xl mx-auto">
              {config.subtitle}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition shadow-lg"
          >
            تسجيل الخروج 🚪
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
          {config.actions.map((action, index) => (
            <Link
              key={index}
              to={action.to}
              className="group block bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              <div className="p-10 text-center">
                <div className="text-6xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  {action.icon}
                </div>
                <h3 className="text-2xl font-semibold text-gray-800 mb-2">
                  {action.label}
                </h3>
                <p className="text-gray-500 text-lg">اضغط للمتابعة ←</p>
              </div>
              <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </Link>
          ))}
        </div>

        {role === 'customer' && (
          <div className="mt-20 text-center bg-white rounded-2xl shadow-lg py-10 px-8">
            <p className="text-xl md:text-2xl text-gray-700 font-medium">
              عروض حصرية وتخفيضات يومية قريبًا... تابعنا! 🎉
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
