import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiLink, FiX, FiPlus, FiArrowLeft } from 'react-icons/fi';

import useCategories from '../../hooks/useCategories';
import {
  getProductById,
  createProduct,
  updateProduct,
} from '../../services/productService';
import { toastSuccess, alertError } from '../../services/alertService';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function ProductForm() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { categories } = useCategories();

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [existingImages, setExistingImages] = useState([]);
  const [imageUrl, setImageUrl] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      brand: '',
      category: '',
      price: '',
      originalPrice: '',
      stock: '',
      shortDescription: '',
      description: '',
      featured: false,
      specifications: '',
    },
  });

  useEffect(() => {
    if (!isEditing) return;
    const load = async () => {
      setLoading(true);
      try {
        const product = await getProductById(id);
        if (!product) {
          alertError('Product not found', 'It may have been deleted.');
          navigate('/admin/products');
          return;
        }
        reset({
          name: product.name || '',
          brand: product.brand || '',
          category: product.category || '',
          price: product.price ?? '',
          originalPrice: product.originalPrice ?? '',
          stock: product.stock ?? '',
          shortDescription: product.shortDescription || '',
          description: product.description || '',
          featured: Boolean(product.featured),
          specifications: product.specifications || '',
        });
        setExistingImages(product.images || []);
      } catch (err) {
        console.error('Failed to load product:', err);
        alertError('Failed to load product', 'Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEditing]);

  const removeExistingImage = (idx) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrl.trim();
    if (!trimmed) return;
    setExistingImages((prev) => [...prev, trimmed]);
    setImageUrl('');
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const basePayload = {
        name: data.name.trim(),
        brand: data.brand.trim(),
        category: data.category,
        price: Number(data.price),
        originalPrice: data.originalPrice ? Number(data.originalPrice) : Number(data.price),
        stock: Number(data.stock),
        shortDescription: data.shortDescription.trim(),
        description: data.description.trim(),
        featured: data.featured,
        specifications: data.specifications.trim(),
      };

      if (isEditing) {
        await updateProduct(id, { ...basePayload, images: existingImages });
      } else {
        await createProduct({ ...basePayload, images: existingImages });
      }

      toastSuccess(isEditing ? 'Product updated' : 'Product created');
      navigate('/admin/products');
    } catch (err) {
      console.error('Failed to save product:', err);
      alertError('Something went wrong', 'Please check your inputs and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <Link
        to="/admin/products"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-primary-600 dark:text-gray-400"
      >
        <FiArrowLeft size={15} /> Back to Products
      </Link>

      <h1 className="text-2xl font-bold">{isEditing ? 'Edit Product' : 'Add Product'}</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {isEditing ? 'Update product details below' : 'Fill in the details for your new product'}
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main details */}
        <div className="card space-y-4 p-6 lg:col-span-2">
          <h2 className="text-lg font-bold">Product Details</h2>

          <div>
            <label className="mb-1 block text-sm font-medium">Product Name</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. UltraBook Pro 14"
              {...register('name', { required: 'Product name is required' })}
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Brand</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Asus"
                {...register('brand', { required: 'Brand is required' })}
              />
              {errors.brand && <p className="mt-1 text-xs text-red-500">{errors.brand.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Category</label>
              <select
                className="input-field"
                {...register('category', { required: 'Category is required' })}
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-xs text-red-500">{errors.category.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Short Description</label>
            <input
              type="text"
              className="input-field"
              placeholder="One-line summary shown on the product page"
              {...register('shortDescription')}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Full Description</label>
            <textarea
              rows={5}
              className="input-field"
              placeholder="Detailed product description"
              {...register('description', { required: 'Description is required' })}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>
            )}
          </div>

          {/* Specifications */}
          <div>
            <label className="mb-1 block text-sm font-medium">Specifications</label>
            <textarea
              rows={5}
              className="input-field"
              placeholder="e.g. RAM: 16GB, Storage: 512GB, Display: 14-inch OLED"
              {...register('specifications')}
            />
          </div>
        </div>

        {/* Sidebar: pricing, stock, images */}
        <div className="space-y-6">
          <div className="card space-y-4 p-6">
            <h2 className="text-lg font-bold">Pricing & Stock</h2>

            <div>
              <label className="mb-1 block text-sm font-medium">Price ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-field"
                placeholder="0.00"
                {...register('price', {
                  required: 'Price is required',
                  min: { value: 0, message: 'Price must be positive' },
                })}
              />
              {errors.price && <p className="mt-1 text-xs text-red-500">{errors.price.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Original Price ($, optional)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-field"
                placeholder="Leave blank if no discount"
                {...register('originalPrice')}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Stock Quantity</label>
              <input
                type="number"
                min="0"
                className="input-field"
                placeholder="0"
                {...register('stock', {
                  required: 'Stock is required',
                  min: { value: 0, message: 'Stock cannot be negative' },
                })}
              />
              {errors.stock && <p className="mt-1 text-xs text-red-500">{errors.stock.message}</p>}
            </div>

            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                {...register('featured')}
              />
              Feature on homepage
            </label>
          </div>

          <div className="card space-y-4 p-6">
            <h2 className="text-lg font-bold">Product Images</h2>

            {existingImages.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {existingImages.map((img, idx) => (
                  <div key={`existing-${idx}`} className="group relative aspect-square overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                    <img src={img} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(idx)}
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
                      aria-label="Remove image"
                    >
                      <FiX size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <div className="relative flex-1">
                <FiLink className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Paste image URL"
                  className="input-field pl-9"
                />
              </div>
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="btn-secondary shrink-0 !px-4"
              >
                <FiPlus size={16} /> Add
              </button>
            </div>

            <p className="text-xs text-gray-400">
              Paste a direct link to an image (ending in .jpg, .png, etc). First image is used as the main thumbnail.
            </p>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting
              ? 'Saving...'
              : isEditing
                ? 'Save Changes'
                : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}