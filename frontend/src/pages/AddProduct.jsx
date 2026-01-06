import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AddProduct = () => {
  // حالة النموذج
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('رجالي');
  const [images, setImages] = useState([]);
  const [variants, setVariants] = useState([]);
  const [newColor, setNewColor] = useState('');
  const [newSize, setNewSize] = useState('');
  const [newStock, setNewStock] = useState(0);
  const [currentColorIndex, setCurrentColorIndex] = useState(-1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // حالة المنتجات
  const [products, setProducts] = useState([]);
  const [fetchLoading, setFetchLoading] = useState(true);

  // حالة التعديل
  const [editingProduct, setEditingProduct] = useState(null);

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
        if (res.data.role !== 'merchant') {
          navigate('/dashboard');
        } else {
          fetchProducts(token);
        }
      })
      .catch(() => {
        localStorage.removeItem('token');
        navigate('/login');
      });
  }, [navigate]);

  const fetchProducts = async (token) => {
    try {
      const res = await axios.get('/api/products/my-products', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(res.data);
      setFetchLoading(false);
    } catch (err) {
      setError('فشل جلب المنتجات');
      setFetchLoading(false);
    }
  };

  const addColor = () => {
    if (newColor.trim()) {
      setVariants([...variants, { color: newColor.trim(), sizes: [] }]);
      setNewColor('');
    }
  };

  const addSizeToColor = () => {
    if (currentColorIndex === -1 || !newSize.trim() || newStock <= 0) return;
    const updated = [...variants];
    updated[currentColorIndex].sizes.push({ size: newSize.trim(), stock: newStock });
    setVariants(updated);
    setNewSize('');
    setNewStock(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (variants.length === 0) {
      setError('يجب إضافة لون واحد على الأقل');
      return;
    }
    if (images.length === 0 && !editingProduct) {
      setError('يجب اختيار صورة واحدة على الأقل');
      return;
    }

    setLoading(true);
    setError('');
    const token = localStorage.getItem('token');
    const formData = new FormData();

    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price);
    formData.append('category', category);
    formData.append('variants', JSON.stringify(variants));

    images.forEach((img) => formData.append('images', img));

    try {
      if (editingProduct) {
        const res = await axios.put(`/api/products/update-product/${editingProduct._id}`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProducts(products.map(p => p._id === editingProduct._id ? res.data : p));
        alert('تم تعديل المنتج بنجاح');
      } else {
        const res = await axios.post('/api/products/add-product', formData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProducts([res.data, ...products]);
        alert('تم إضافة المنتج بنجاح');
      }
      resetForm();
    } catch (err) {
      setError(err.response?.data || 'حدث خطأ أثناء الحفظ');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setPrice('');
    setCategory('رجالي');
    setImages([]);
    setVariants([]);
    setNewColor('');
    setCurrentColorIndex(-1);
    setEditingProduct(null);
  };

  const startEdit = (product) => {
    setName(product.name || '');
    setDescription(product.description || '');
    setPrice(product.price || '');
    setCategory(product.category || 'رجالي');
    setVariants(product.variants || []);
    setEditingProduct(product);
    setImages([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا المنتج نهائيًا؟')) return;

    const token = localStorage.getItem('token');
    try {
      await axios.delete(`/api/products/delete-product/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(products.filter(p => p._id !== id));
      alert('تم حذف المنتج بنجاح');
    } catch (err) {
      alert('فشل حذف المنتج');
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-12">
          {editingProduct ? 'تعديل منتج' : 'إضافة حذاء جديد'}
        </h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg mb-8 text-center">
            {error}
          </div>
        )}

        {/* النموذج */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-16">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-700 font-medium mb-2">اسم الحذاء</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">فئة الحذاء</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="رجالي">رجالي</option>
                <option value="حريمي">حريمي</option>
                <option value="أطفالي">أطفالي</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">السعر (جنيه)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                min="1"
                className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">الوصف</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="4"
                required
                className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            {!editingProduct && (
              <div className="md:col-span-2">
                <label className="block text-gray-700 font-medium mb-2">صور الحذاء (متعددة)</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => setImages(Array.from(e.target.files))}
                  required
                  className="w-full p-4 border border-gray-300 rounded-lg"
                />
                {images.length > 0 && <p className="mt-2 text-gray-600">{images.length} صور مختارة</p>}
              </div>
            )}

            {/* الألوان والمقاسات */}
            <div className="md:col-span-2 border-t pt-8">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">الألوان والمقاسات</h3>

              <div className="flex gap-4 mb-6">
                <input
                  type="text"
                  placeholder="لون جديد (مثل: أسود)"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  className="flex-1 p-4 border border-gray-300 rounded-lg"
                />
                <button type="button" onClick={addColor} className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                  إضافة لون
                </button>
              </div>

              {variants.map((v, i) => (
                <div key={i} className="bg-gray-50 p-6 rounded-lg mb-6 border">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-xl font-bold text-gray-800">{v.color}</h4>
                    <button type="button" onClick={() => setCurrentColorIndex(i)} className="text-blue-600 hover:underline">
                      إضافة مقاس
                    </button>
                  </div>

                  {currentColorIndex === i && (
                    <div className="flex gap-4 mb-4">
                      <input
                        type="text"
                        placeholder="مقاس (مثل: 42)"
                        value={newSize}
                        onChange={(e) => setNewSize(e.target.value)}
                        className="flex-1 p-3 border rounded-lg"
                      />
                      <input
                        type="number"
                        placeholder="الكمية"
                        value={newStock}
                        onChange={(e) => setNewStock(Number(e.target.value))}
                        min="1"
                        className="w-40 p-3 border rounded-lg"
                      />
                      <button type="button" onClick={addSizeToColor} className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700">
                        إضافة
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-4 gap-3">
                    {v.sizes.map((s, si) => (
                      <div key={si} className="bg-white p-3 rounded text-center border">
                        <strong>{s.size}</strong> <br />
                        <span className="text-sm text-gray-600">{s.stock} قطعة</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="md:col-span-2 flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-lg transition disabled:opacity-60"
              >
                {loading ? 'جاري الحفظ...' : (editingProduct ? 'حفظ التعديلات' : 'إضافة المنتج')}
              </button>
              {editingProduct && (
                <button type="button" onClick={resetForm} className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-4 rounded-lg transition">
                  إلغاء التعديل
                </button>
              )}
            </div>
          </form>
        </div>

        {/* قائمة المنتجات */}
        <h2 className="text-4xl font-bold text-center text-gray-800 mb-10">منتجاتي ({products.length})</h2>

        {fetchLoading ? (
          <p className="text-center text-2xl text-gray-600">جاري تحميل المنتجات...</p>
        ) : products.length === 0 ? (
          <p className="text-center text-2xl text-gray-500">لا توجد منتجات بعد، ابدأ بإضافة منتج جديد!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <div key={product._id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition">
                {product.images?.[0] ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-64 object-cover"
                  />
                ) : (
                  <div className="w-full h-64 bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-500">لا توجد صورة</span>
                  </div>
                )}
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">{product.name}</h3>
                  <p className="text-gray-600 mb-1">فئة: {product.category}</p>
                  <p className="text-3xl font-bold text-blue-600 mb-3">{product.price} جنيه</p>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>

                  <div className="mb-4">
                    <p className="font-medium text-gray-700">الألوان:</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {product.variants?.map((v, i) => (
                        <span key={i} className="bg-gray-100 px-3 py-1 rounded-full text-sm">
                          {v.color} ({v.sizes.length} مقاس)
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => startEdit(product)}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition"
                    >
                      تعديل
                    </button>
                    <button
                      onClick={() => handleDelete(product._id)}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg transition"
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

export default AddProduct;
