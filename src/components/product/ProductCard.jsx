import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiEye, FiStar } from 'react-icons/fi';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatCurrency } from '../../utils/formatters';
import { toastSuccess, toastInfo } from '../../services/alertService';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { currentUser } = useAuth();

  const inWishlist = isInWishlist(product.id);
  const outOfStock = (product.stock ?? 0) <= 0;
  const image = product.images?.[0] || product.image || '';

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addToCart(product, 1);
    toastSuccess(`${product.name} added to cart`);
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser) {
      toastInfo('Please sign in to use wishlist');
      return;
    }
    toggleWishlist(product);
  };

  return (
    <Link
      to={`/products/${product.id}`}
      className="card group relative flex flex-col overflow-hidden animate-fade-in"
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-300 dark:text-gray-700">
            No Image
          </div>
        )}

        {outOfStock && (
          <span className="absolute left-3 top-3 badge bg-gray-900/80 text-white">Out of Stock</span>
        )}

        {product.discount > 0 && (
          <span className="absolute left-3 top-3 badge bg-red-500 text-white">-{product.discount}%</span>
        )}

        <button
          onClick={handleToggleWishlist}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition ${
            inWishlist
              ? 'bg-red-500 text-white'
              : 'bg-white/80 text-gray-600 hover:text-red-500 dark:bg-gray-900/80 dark:text-gray-300'
          }`}
          aria-label="Toggle wishlist"
        >
          <FiHeart size={16} fill={inWishlist ? 'currentColor' : 'none'} />
        </button>

        {/* Hover overlay actions */}
        <div className="absolute inset-x-0 bottom-0 flex translate-y-full gap-2 bg-gradient-to-t from-black/60 to-transparent p-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <button
            onClick={handleAddToCart}
            disabled={outOfStock}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/95 py-2 text-xs font-semibold text-gray-900 transition hover:bg-white disabled:opacity-50"
          >
            <FiShoppingCart size={14} /> Add to Cart
          </button>
          <span className="flex items-center justify-center rounded-lg bg-white/95 px-3 py-2 text-gray-900">
            <FiEye size={14} />
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col gap-1 p-4">
        {product.brand && (
          <span className="text-xs font-medium uppercase tracking-wide text-primary-600 dark:text-primary-400">
            {product.brand}
          </span>
        )}
        <h3 className="line-clamp-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
          {product.name}
        </h3>

        <div className="mt-1 flex items-center gap-1 text-xs text-amber-500">
          <FiStar size={13} fill="currentColor" />
          <span className="font-medium">{product.rating?.toFixed?.(1) ?? product.rating ?? '0.0'}</span>
          {product.reviewCount != null && (
            <span className="text-gray-400 dark:text-gray-500">({product.reviewCount})</span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-gray-400 line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>
          <span
            className={`text-xs font-medium ${
              outOfStock ? 'text-red-500' : 'text-green-600 dark:text-green-400'
            }`}
          >
            {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
          </span>
        </div>
      </div>
    </Link>
  );
}
