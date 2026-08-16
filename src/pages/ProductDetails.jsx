import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiMinus, FiPlus, FiCheck, FiChevronRight } from 'react-icons/fi';

import { getProductById, getRelatedProducts } from '../services/productService';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';
import { formatCurrency } from '../utils/formatters';
import { toastSuccess, toastInfo } from '../services/alertService';

import Rating from '../components/ui/Rating';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ProductCard from '../components/product/ProductCard';
import EmptyState from '../components/ui/EmptyState';

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState('description');

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { currentUser } = useAuth();

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setActiveImage(0);
      setQuantity(1);
      try {
        const data = await getProductById(id);
        if (cancelled) return;
        setProduct(data);
        if (data?.category) {
          const rel = await getRelatedProducts(data.category, data.id);
          if (!cancelled) setRelated(rel);
        }
      } catch (err) {
        console.error('Failed to load product:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!product) {
    return (
      <EmptyState
        title="Product not found"
        description="This product may have been removed or the link is incorrect."
        actionLabel="Back to Products"
        actionTo="/products"
      />
    );
  }

  const images = product.images?.length ? product.images : product.image ? [product.image] : [];
  const outOfStock = (product.stock ?? 0) <= 0;
  const inWishlist = isInWishlist(product.id);

  const handleAddToCart = () => {
    if (outOfStock) return;
    addToCart(product, quantity);
    toastSuccess(`${quantity} × ${product.name} added to cart`);
  };

  const handleToggleWishlist = () => {
    if (!currentUser) {
      toastInfo('Please sign in to use wishlist');
      return;
    }
    toggleWishlist(product);
  };

  const specs = product.specifications || {};

  return (
    <div className="section-container py-10">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
        <Link to="/" className="hover:text-primary-600">Home</Link>
        <FiChevronRight size={14} />
        <Link to="/products" className="hover:text-primary-600">Products</Link>
        <FiChevronRight size={14} />
        <span className="truncate text-gray-900 dark:text-gray-100">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="card mb-3 aspect-square overflow-hidden">
            {images[activeImage] ? (
              <img
                src={images[activeImage]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-gray-300 dark:text-gray-700">
                No Image
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    activeImage === idx
                      ? 'border-primary-600'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`${product.name} ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          {product.brand && (
            <span className="text-sm font-medium uppercase tracking-wide text-primary-600 dark:text-primary-400">
              {product.brand}
            </span>
          )}
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{product.name}</h1>

          <div className="mt-3">
            <Rating value={product.rating || 0} count={product.reviewCount} />
          </div>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold">{formatCurrency(product.price)}</span>
            {product.originalPrice > product.price && (
              <span className="text-lg text-gray-400 line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>

          <p className={`mt-2 text-sm font-medium ${outOfStock ? 'text-red-500' : 'text-green-600 dark:text-green-400'}`}>
            {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
          </p>

          {product.shortDescription && (
            <p className="mt-4 text-gray-600 dark:text-gray-300">{product.shortDescription}</p>
          )}

          {/* Quantity + actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-xl border border-gray-300 dark:border-gray-700">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-gray-600 hover:text-primary-600 dark:text-gray-300"
                aria-label="Decrease quantity"
              >
                <FiMinus size={16} />
              </button>
              <span className="w-10 text-center font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(product.stock ?? 99, q + 1))}
                className="p-3 text-gray-600 hover:text-primary-600 dark:text-gray-300"
                aria-label="Increase quantity"
              >
                <FiPlus size={16} />
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={outOfStock}
              className="btn-primary flex-1 sm:flex-none"
            >
              <FiShoppingCart size={18} /> Add to Cart
            </button>

            <button
              onClick={handleToggleWishlist}
              className={`btn-secondary !px-3.5 ${inWishlist ? '!border-red-400 !text-red-500' : ''}`}
              aria-label="Toggle wishlist"
            >
              <FiHeart size={18} fill={inWishlist ? 'currentColor' : 'none'} />
            </button>
          </div>

          {!outOfStock && (
            <p className="mt-4 flex items-center gap-1.5 text-sm text-green-600 dark:text-green-400">
              <FiCheck size={16} /> Ready to ship
            </p>
          )}

          {/* Tabs: description / specs */}
          <div className="mt-8 border-t border-gray-200 pt-6 dark:border-gray-800">
            <div className="mb-4 flex gap-6 border-b border-gray-200 dark:border-gray-800">
              {['description', 'specifications'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`-mb-px border-b-2 pb-2 text-sm font-medium capitalize transition ${
                    tab === t
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {tab === 'description' ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                {product.description || 'No description available.'}
              </p>
            ) : Object.keys(specs).length > 0 ? (
              <dl className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                {Object.entries(specs).map(([key, value]) => (
                  <div key={key} className="flex justify-between border-b border-gray-100 py-2 text-sm dark:border-gray-800">
                    <dt className="font-medium capitalize text-gray-500 dark:text-gray-400">{key}</dt>
                    <dd className="text-gray-900 dark:text-gray-100">{String(value)}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">No specifications listed.</p>
            )}
          </div>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-xl font-bold">Related Products</h2>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
