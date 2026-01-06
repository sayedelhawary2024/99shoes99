import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AddProduct = () => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  // تحقق من إن المستخدم تاجر فقط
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
        if (res.data.role !== 'merchant') {
          navigate('/dashboard');
        }
      })
      .catch(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
      });
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const token = localStorage.getItem('token');

    try {
      await axios.post(
        '/api/products/add-product',
        {
          name,
          description,
          price: Number(price),
          imageUrl,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      alert('تم إضافة المنتج بنجاح!');
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(err.response?.data || 'حدث خطأ أثناء إضافة المنتج');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
          إضافة منتج جديد (أحذية)
        </h2>

        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white p-8 rounded-xl shadow-lg"
        >
          <input
            type="text"
            placeholder="اسم الحذاء (مثل: Nike Air Max)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-4 mb-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            required
            disabled={loading}
          />

          <textarea
            placeholder="وصف الحذاء (المقاسات، اللون، المميزات...)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="4"
            className="w-full p-4 mb-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
            required
            disabled={loading}
          />

          <input
            type="number"
            placeholder="السعر بالجنيه"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full p-4 mb-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            required
            min="1"
            disabled={loading}
          />

          <input
            type="url"
            placeholder="رابط صورة الحذاء (من الإنترنت)"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="w-full p-4 mb-6 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            required
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-lg text-white font-bold text-lg transition ${
              loading
                ? 'bg-purple-400 cursor-not-allowed'
                : 'bg-purple-600 hover:bg-purple-700'
            }`}
          >
            {loading ? 'جاري إضافة المنتج...' : 'إضافة المنتج'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;
