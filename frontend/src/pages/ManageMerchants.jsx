import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const ManageMerchants = () => {
  const [merchants, setMerchants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    axios
      .get('/api/auth/user-role', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (res.data.role !== 'admin') {
          navigate('/dashboard');
        } else {
          fetchMerchants();
        }
      })
      .catch(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
      });
  }, [navigate]);

  const fetchMerchants = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get('/api/auth/merchants', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMerchants(res.data); // صحيح: res.data مباشرة (مصفوفة من التجار)
      setLoading(false);
    } catch (err) {
      console.error('Error fetching merchants:', err);
      setError('فشل جلب التجار. تأكد من وجود تجار أو حاول مرة أخرى لاحقًا.');
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا التاجر نهائيًا؟ هذا الإجراء لا يمكن التراجع عنه.')) return;

    const token = localStorage.getItem('token');
    try {
      await axios.delete(`/api/auth/merchant/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMerchants(merchants.filter((m) => m._id !== id));
      alert('تم حذف التاجر بنجاح');
    } catch (err) {
      console.error(err);
      alert('فشل حذف التاجر: ' + (err.response?.data || 'خطأ في الخادم'));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600 mb-6"></div>
          <p className="text-2xl text-gray-700 font-semibold">جاري تحميل التجار...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-200 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* العنوان + زر الإضافة */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-12 gap-6">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 text-center sm:text-right">
            إدارة التجار
          </h1>
          <Link
            to="/add-merchant"
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg transition transform hover:scale-105 duration-300"
          >
            + إضافة تاجر جديد
          </Link>
        </div>

        {/* رسالة الخطأ */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-8 py-5 rounded-xl mb-10 text-center text-lg font-medium">
            {error}
          </div>
        )}

        {/* لو مفيش تجار */}
        {merchants.length === 0 ? (
          <div className="text-center py-24 bg-white/80 backdrop-blur rounded-3xl shadow-xl">
            <p className="text-3xl text-gray-600 mb-6">لا يوجد تجار حاليًا</p>
            <p className="text-xl text-gray-500">ابدأ بإضافة تاجر جديد من الزر أعلاه</p>
          </div>
        ) : (
          /* كروت التجار */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {merchants.map((merchant) => (
              <div
                key={merchant._id}
                className="bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl hover:-translate-y-3 transition-all duration-500 ease-in-out"
              >
                {/* الهيدر الملون */}
                <div className="bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 p-8 text-white">
                  <h3 className="text-2xl font-bold truncate">{merchant.name}</h3>
                  <p className="text-sm opacity-90 mt-2">تاجر نشط</p>
                </div>

                {/* البيانات */}
                <div className="p-8 space-y-5">
                  <div>
                    <p className="text-sm font-medium text-gray-500">البريد الإلكتروني</p>
                    <p className="text-gray-800 truncate">{merchant.email}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">رقم الهاتف</p>
                    <p className="text-gray-800">{merchant.phone}</p>
                  </div>

                  {/* الأزرار */}
                  <div className="flex gap-4 pt-6">
                    <button
                      onClick={() => navigate('/add-merchant', { state: { merchant } })}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-3 rounded-xl shadow-md transition duration-300"
                    >
                      تعديل
                    </button>
                    <button
                      onClick={() => handleDelete(merchant._id)}
                      className="flex-1 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white font-bold py-3 rounded-xl shadow-md transition duration-300"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageMerchants;
