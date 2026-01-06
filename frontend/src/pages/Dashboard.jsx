import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [role, setRole] = useState('');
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
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch role:', err);
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login', { replace: true });
      });
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600 mb-6"></div>
          <p className="text-3xl text-gray-700 font-bold">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  const getRoleConfig = () => {
    switch (role) {
      case 'admin':
        return {
          title: 'مرحباً يا أدمن',
          emoji: '👑',
          gradient: 'from-red-600 via-pink-600 to-purple-700',
          actions: [
            { to: '/add-merchant', label: 'إضافة تاجر جديد', icon: '👤', bg: 'bg-gradient-to-r from-green-500 to-emerald-600' },
            { to: '/manage-merchants', label: 'إدارة التجار', icon: '📊', bg: 'bg-gradient-to-r from-indigo-500 to-purple-600' },
            { to: '/manage-customers', label: 'إدارة العملاء', icon: '👥', bg: 'bg-gradient-to-r from-blue-500 to-cyan-600' },
          ],
          description: 'أنت مسؤول النظام الكامل. يمكنك إدارة التجار والعملاء والمنتجات بكل سهولة.',
        };
      case 'merchant':
        return {
          title: 'مرحباً يا تاجر',
          emoji: '🏪',
          gradient: 'from-purple-600 via-indigo-600 to-blue-700',
          actions: [
            { to: '/add-product', label: 'إضافة منتج جديد', icon: '🥾', bg: 'bg-gradient-to-r from-purple-500 to-pink-600' },
            { to: '/my-products', label: 'منتجاتي', icon: '📦', bg: 'bg-gradient-to-r from-blue-500 to-cyan-600' },
          ],
          description: 'هنا يمكنك إضافة وإدارة منتجات متجرك الخاص بكل سهولة وسرعة.',
        };
      default: // customer
        return {
          title: 'مرحباً بك يا عميل',
          emoji: '👋',
          gradient: 'from-blue-600 via-cyan-600 to-teal-700',
          actions: [
            { to: '/products', label: 'تصفح الأحذية', icon: '🛍️', bg: 'bg-gradient-to-r from-blue-500 to-teal-600' },
            { to: '/cart', label: 'سلة التسوق', icon: '🛒', bg: 'bg-gradient-to-r from-orange-500 to-red-600' },
            { to: '/orders', label: 'طلباتي', icon: '📋', bg: 'bg-gradient-to-r from-gray-600 to-gray-800' },
          ],
          description: 'استمتع بتجربة تسوق رائعة مع أحدث وأفضل أنواع الأحذية بأسعار تنافسية!',
        };
    }
  };

  const config = getRoleConfig();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-200 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* الكارت الترحيبي الرئيسي */}
        <div className={`relative overflow-hidden rounded-3xl shadow-2xl bg-gradient-to-r ${config.gradient} text-white p-12 mb-16`}>
          <div className="absolute inset-0 bg-black opacity-30"></div>
          <div className="relative z-10 text-center">
            <h1 className="text-5xl md:text-7xl font-extrabold mb-6 drop-shadow-lg">
              {config.title} <span className="inline-block animate-bounce">{config.emoji}</span>
            </h1>
            <p className="text-xl md:text-2xl opacity-95 max-w-4xl mx-auto leading-relaxed">
              {config.description}
            </p>
          </div>
          <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-96 h-32 bg-white opacity-20 rounded-full blur-3xl"></div>
        </div>

        {/* كروت الإجراءات */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {config.actions.map((action, index) => (
            <Link
              key={index}
              to={action.to}
              className="group block transform hover:scale-110 hover:-translate-y-4 transition-all duration-500"
            >
              <div className={`relative h-80 rounded-3xl overflow-hidden shadow-2xl ${action.bg} flex flex-col items-center justify-center text-white`}>
                <div className="absolute inset-0 bg-black opacity-40 group-hover:opacity-60 transition duration-500"></div>
                <div className="relative z-10 text-center px-8">
                  <span className="text-8xl mb-6 block drop-shadow-2xl">{action.icon}</span>
                  <h3 className="text-3xl font-extrabold mb-4 drop-shadow-lg">{action.label}</h3>
                  <p className="text-xl opacity-90 mb-8">اضغط للذهاب</p>
                  <svg className="w-12 h-12 mx-auto animate-pulse drop-shadow-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-2 bg-white opacity-40"></div>
              </div>
            </Link>
          ))}
        </div>

        {/* رسالة إضافية للعميل */}
        {role === 'customer' && (
          <div className="mt-20 text-center bg-white/80 backdrop-blur-lg rounded-3xl py-12 px-8 shadow-2xl">
            <p className="text-2xl md:text-3xl text-gray-800 font-semibold">
              قريبًا: عروض حصرية، تخفيضات يومية، وتوصيات مخصصة فقط لك! 🎉
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
