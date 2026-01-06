import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const ManageCustomers = () => {
  const [customers, setCustomers] = useState([]);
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
          fetchCustomers();
        }
      })
      .catch(() => {
        localStorage.removeItem('token');
        navigate('/login');
      });
  }, [navigate]);

  const fetchCustomers = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get('/api/auth/customers', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCustomers(res.data);
      setLoading(false);
    } catch (err) {
      setError('فشل جلب العملاء');
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    if (!window.confirm('هل تريد الموافقة على هذا العميل؟')) return;

    const token = localStorage.getItem('token');
    try {
      await axios.post(`/api/auth/approve-customer/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCustomers(customers.map(c => c._id === id ? { ...c, isApproved: true } : c));
      alert('تمت الموافقة على العميل بنجاح');
    } catch (err) {
      alert('فشل الموافقة');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا العميل نهائيًا؟')) return;

    const token = localStorage.getItem('token');
    try {
      await axios.delete(`/api/auth/customer/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCustomers(customers.filter(c => c._id !== id));
      alert('تم حذف العميل بنجاح');
    } catch (err) {
      alert('فشل حذف العميل');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-2xl text-gray-700">جاري تحميل العملاء...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-200 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-5xl font-extrabold text-center mb-12 text-gray-800">
          إدارة العملاء
        </h1>

        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-8 text-center">
            {error}
          </div>
        )}

        {customers.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-2xl text-gray-500">لا يوجد عملاء حاليًا</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {customers.map((customer) => (
              <div
                key={customer._id}
                className={`relative bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition duration-300 ${
                  !customer.isApproved ? 'border-l-8 border-yellow-500' : 'border-l-8 border-green-500'
                }`}
              >
                <div className="absolute top-4 right-4">
                  <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                    customer.isApproved
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {customer.isApproved ? 'مفعل' : 'في انتظار الموافقة'}
                  </span>
                </div>

                <h3 className="text-2xl font-bold text-gray-800 mb-4">{customer.name}</h3>
                <div className="space-y-3 text-gray-700">
                  <p><strong>الإيميل:</strong> {customer.email}</p>
                  <p><strong>الهاتف:</strong> {customer.phone}</p>
                  <p className="text-sm text-gray-500">
                    <strong>تاريخ التسجيل:</strong> {new Date(customer.createdAt).toLocaleDateString('ar-EG')}
                  </p>
                </div>

                <div className="mt-8 flex flex-col sm:flex-row gap-4">
                  {!customer.isApproved && (
                    <button
                      onClick={() => handleApprove(customer._id)}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-3 rounded-lg transition"
                    >
                      موافقة
                    </button>
                  )}
                  <button
                    onClick={() => navigate('/edit-customer', { state: { customer } })}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-3 rounded-lg transition"
                  >
                    تعديل
                  </button>
                  <button
                    onClick={() => handleDelete(customer._id)}
                    className="flex-1 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white font-bold py-3 rounded-lg transition"
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageCustomers;
