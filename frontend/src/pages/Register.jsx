import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await axios.post('/api/auth/register', {
        name,
        phone,
        email,
        password,
      });

      setSuccess(res.data || 'تم التسجيل بنجاح! حسابك في انتظار موافقة الأدمن. سيتم إعلامك عند التفعيل.');

      setTimeout(() => {
        navigate('/login');
      }, 4000);
    } catch (err) {
      console.error(err);
      const errorMessage = err.response?.data || 'حدث خطأ أثناء التسجيل';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-lg"
      >
        <h2 className="text-4xl font-bold mb-8 text-center text-gray-800">
          إنشاء حساب عميل جديد
        </h2>

        {success && (
          <div className="mb-6 p-5 bg-green-100 border border-green-400 text-green-800 rounded-lg text-center">
            {success}
          </div>
        )}

        {error && (
          <div className="mb-6 p-5 bg-red-100 border border-red-400 text-red-800 rounded-lg text-center">
            {error}
          </div>
        )}

        <input
          type="text"
          placeholder="الاسم الكامل"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full p-4 mb-5 border border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-300"
          required
          disabled={loading}
        />

        <input
          type="tel"
          placeholder="رقم الهاتف"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full p-4 mb-5 border border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-300"
          required
          disabled={loading}
        />

        <input
          type="email"
          placeholder="البريد الإلكتروني"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-4 mb-5 border border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-300"
          required
          disabled={loading}
        />

        <input
          type="password"
          placeholder="كلمة المرور"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-4 mb-8 border border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-300"
          required
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-4 rounded-lg text-white font-bold text-xl transition ${
            loading
              ? 'bg-blue-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 shadow-lg'
          }`}
        >
          {loading ? 'جاري التسجيل...' : 'تسجيل'}
        </button>

        <p className="mt-8 text-center text-gray-600">
          لديك حساب بالفعل؟{' '}
          <Link to="/login" className="text-blue-600 hover:underline font-bold">
            تسجيل الدخول
          </Link>
        </p>

        <p className="mt-6 text-center text-sm text-gray-500">
          ملاحظة: بعد التسجيل، سيتم مراجعة حسابك من قبل الأدمن قبل السماح بالدخول.
        </p>
      </form>
    </div>
  );
};

export default Register;
