import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';

const AddMerchant = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const merchantToEdit = location.state?.merchant;

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isEditMode = !!merchantToEdit;

  // تحميل البيانات للتعديل
  useEffect(() => {
    if (isEditMode && merchantToEdit) {
      setFormData({
        name: merchantToEdit.name || '',
        phone: merchantToEdit.phone || '',
        email: merchantToEdit.email || '',
        password: '',
      });
    }
  }, [isEditMode, merchantToEdit]);

  // تحقق من صلاحية الأدمن
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const apiBase = process.env.REACT_APP_AUTH_API || 'http://72.60.186.188:3001';

    axios
      .get(`${apiBase}/user-role`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (res.data.role !== 'admin') {
          navigate('/dashboard');
        }
      })
      .catch((err) => {
        console.error('Error checking role:', err);
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
      });
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const token = localStorage.getItem('token');
    const apiBase = process.env.REACT_APP_AUTH_API || 'http://72.60.186.188:3001';

    try {
      if (isEditMode) {
        const updateData = {
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
        };

        if (formData.password.trim()) {
          updateData.password = formData.password;
        }

        await axios.put(`${apiBase}/merchant/${merchantToEdit._id}`, updateData, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setSuccess('تم تعديل بيانات التاجر بنجاح!');
      } else {
        if (!formData.password.trim()) {
          setError('كلمة المرور مطلوبة عند إضافة تاجر جديد');
          setLoading(false);
          return;
        }

        await axios.post(`${apiBase}/add-merchant`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setSuccess('تم إضافة التاجر بنجاح!');
        setFormData({ name: '', phone: '', email: '', password: '' });
      }

      setTimeout(() => navigate('/manage-merchants'), 2000);
    } catch (err) {
      const msg = err.response?.data || 'حدث خطأ أثناء الحفظ';
      setError(msg);
      console.error('Submit error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-10 text-center text-white">
            <h2 className="text-4xl md:text-5xl font-extrabold">
              {isEditMode ? 'تعديل بيانات التاجر' : 'إضافة تاجر جديد'}
            </h2>
            {isEditMode && (
              <p className="mt-4 text-xl opacity-90">
                تعديل: <span className="font-bold">{merchantToEdit?.name}</span>
              </p>
            )}
          </div>

          <div className="p-8 lg:p-12">
            {error && (
              <div className="mb-8 p-6 bg-red-100 border border-red-400 text-red-700 rounded-xl text-lg text-center font-medium">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-8 p-6 bg-green-100 border border-green-400 text-green-700 rounded-xl text-lg text-center font-medium">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <label className="block text-xl font-semibold text-gray-700 mb-3">
                  اسم التاجر
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-300 transition"
                  placeholder="أدخل الاسم الكامل"
                />
              </div>

              <div>
                <label className="block text-xl font-semibold text-gray-700 mb-3">
                  رقم الهاتف
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-300 transition"
                  placeholder="مثال: 01012345678"
                />
              </div>

              <div>
                <label className="block text-xl font-semibold text-gray-700 mb-3">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-300 transition"
                  placeholder="example@domain.com"
                />
              </div>

              <div>
                <label className="block text-xl font-semibold text-gray-700 mb-3">
                  كلمة المرور
                  {isEditMode && (
                    <span className="text-base font-normal text-gray-500 block mt-1">
                      (اتركه فارغًا إذا لا تريد تغييره)
                    </span>
                  )}
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required={!isEditMode}
                  disabled={loading}
                  className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-300 transition"
                  placeholder={isEditMode ? 'أدخل كلمة مرور جديدة إذا أردت' : 'أدخل كلمة مرور قوية'}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-6 pt-8">
                <button
                  type="submit"
                  disabled={loading}
                  className={`flex-1 py-5 rounded-xl text-white font-bold text-xl shadow-lg transition transform hover:scale-105 ${
                    loading
                      ? 'bg-indigo-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700'
                  }`}
                >
                  {loading ? 'جاري الحفظ...' : isEditMode ? 'حفظ التعديلات' : 'إضافة التاجر'}
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/manage-merchants')}
                  disabled={loading}
                  className="flex-1 py-5 rounded-xl bg-gray-500 hover:bg-gray-600 text-white font-bold text-xl shadow-lg transition"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddMerchant;
