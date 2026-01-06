import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AddCustomer = () => {
  // حالة النموذج
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // حالة العملاء
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [fetchLoading, setFetchLoading] = useState(true);

  // حالة التعديل
  const [editingCustomer, setEditingCustomer] = useState(null);

  const navigate = useNavigate();

  // جلب العملاء عند تحميل الصفحة
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchCustomers = async () => {
      try {
        const res = await axios.get('/api/auth/customers', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCustomers(res.data);
        setFilteredCustomers(res.data);
        setFetchLoading(false);
      } catch (err) {
        setError('فشل جلب العملاء');
        setFetchLoading(false);
      }
    };

    fetchCustomers();
  }, [navigate]);

  // تصفية العملاء حسب البحث
  useEffect(() => {
    const term = searchTerm.toLowerCase();
    const filtered = customers.filter(
      (c) =>
        c.name?.toLowerCase().includes(term) ||
        c.phone?.includes(term) ||
        c.email?.toLowerCase().includes(term)
    );
    setFilteredCustomers(filtered);
  }, [searchTerm, customers]);

  // رفع النموذج (إضافة أو تعديل)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const token = localStorage.getItem('token');

    try {
      if (editingCustomer) {
        // تعديل
        await axios.put(`/api/auth/customer/${editingCustomer._id}`, {
          name,
          phone,
          email,
          ...(password && { password }),
        }, {
          headers: { Authorization: `Bearer ${token}` },
        });

        // تحديث القائمة محليًا
        setCustomers(customers.map(c => 
          c._id === editingCustomer._id 
            ? { ...c, name, phone, email }
            : c
        ));

        alert('تم تعديل العميل بنجاح');
      } else {
        // إضافة جديدة
        const res = await axios.post('/api/auth/add-customer', {
          name,
          phone,
          email,
          password,
          isApproved: true,
        }, {
          headers: { Authorization: `Bearer ${token}` },
        });

        // إضافة العميل الجديد للقائمة
        const newCustomer = {
          _id: res.data._id || Date.now(), // لو الـ backend مش بيرجع id
          name,
          phone,
          email,
          isApproved: true,
          createdAt: new Date().toISOString(),
        };
        setCustomers([newCustomer, ...customers]);
        alert('تم إضافة العميل بنجاح');
      }

      // إعادة تعيين النموذج
      resetForm();
    } catch (err) {
      setError(err.response?.data || 'حدث خطأ أثناء الحفظ');
      setLoading(false);
    }
  };

  const resetForm = () => {
    setName('');
    setPhone('');
    setEmail('');
    setPassword('');
    setEditingCustomer(null);
    setLoading(false);
  };

  // بدء تعديل عميل
  const startEdit = (customer) => {
    setName(customer.name || '');
    setPhone(customer.phone || '');
    setEmail(customer.email || '');
    setPassword('');
    setEditingCustomer(customer);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // حظر / إلغاء حظر
  const handleToggleBlock = async (id, currentStatus) => {
    if (!window.confirm(`هل أنت متأكد من ${currentStatus ? 'حظر' : 'إلغاء حظر'} هذا العميل؟`)) return;

    const token = localStorage.getItem('token');
    try {
      await axios.post(`/api/auth/toggle-customer-approval/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCustomers(customers.map(c =>
        c._id === id ? { ...c, isApproved: !currentStatus } : c
      ));

      alert(`تم ${!currentStatus ? 'حظر' : 'إلغاء حظر'} العميل بنجاح`);
    } catch (err) {
      alert('فشل تغيير حالة الحساب');
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-5xl font-bold text-center mb-12">
          {editingCustomer ? 'تعديل عميل' : 'إضافة عميل جديد'}
        </h1>

        {/* رسالة الخطأ */}
        {error && (
          <div className="bg-red-600 p-4 rounded-lg mb-8 text-center text-lg">
            {error}
          </div>
        )}

        {/* نموذج الإضافة / التعديل */}
        <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 mb-12">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-lg mb-2">الاسم الكامل</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full p-4 rounded-lg bg-gray-700 border border-gray-600 focus:border-blue-500 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-lg mb-2">رقم الهاتف</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full p-4 rounded-lg bg-gray-700 border border-gray-600 focus:border-blue-500 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-lg mb-2">البريد الإلكتروني</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full p-4 rounded-lg bg-gray-700 border border-gray-600 focus:border-blue-500 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-lg mb-2">
                كلمة المرور {editingCustomer && '(اتركه فارغًا لعدم التغيير)'}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={editingCustomer ? 'اتركه فارغًا لعدم التغيير' : 'مطلوب'}
                required={!editingCustomer}
                className="w-full p-4 rounded-lg bg-gray-700 border border-gray-600 focus:border-blue-500 outline-none transition"
              />
            </div>

            <div className="md:col-span-2 flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-4 rounded-lg transition disabled:opacity-60"
              >
                {loading ? 'جاري الحفظ...' : (editingCustomer ? 'حفظ التعديلات' : 'إضافة العميل')}
              </button>
              {editingCustomer && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-4 rounded-lg transition"
                >
                  إلغاء التعديل
                </button>
              )}
            </div>
          </form>
        </div>

        {/* شريط البحث */}
        <div className="mb-8">
          <input
            type="text"
            placeholder="ابحث بالاسم أو رقم الهاتف أو الإيميل..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-96 p-4 rounded-lg bg-gray-800 border border-gray-700 focus:border-blue-500 outline-none transition text-white"
          />
        </div>

        {/* قائمة العملاء */}
        <h2 className="text-3xl font-bold mb-8">قائمة العملاء ({filteredCustomers.length})</h2>

        {fetchLoading ? (
          <p className="text-center text-xl">جاري تحميل العملاء...</p>
        ) : filteredCustomers.length === 0 ? (
          <p className="text-center text-xl text-gray-400">لا يوجد عملاء حاليًا</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCustomers.map((customer) => (
              <div
                key={customer._id}
                className="bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-2xl font-bold">{customer.name}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                    customer.isApproved ? 'bg-green-600' : 'bg-red-600'
                  }`}>
                    {customer.isApproved ? 'مفعل' : 'محظور'}
                  </span>
                </div>

                <div className="space-y-2 text-lg">
                  <p>📧 {customer.email}</p>
                  <p>📱 {customer.phone}</p>
                  <p>📅 {new Date(customer.createdAt).toLocaleDateString('ar-EG')}</p>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => startEdit(customer)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-bold transition"
                  >
                    تعديل
                  </button>
                  <button
                    onClick={() => handleToggleBlock(customer._id, customer.isApproved)}
                    className={`flex-1 py-3 rounded-lg font-bold transition ${
                      customer.isApproved
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-green-600 hover:bg-green-700'
                    }`}
                  >
                    {customer.isApproved ? 'حظر' : 'إلغاء حظر'}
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

export default AddCustomer;
