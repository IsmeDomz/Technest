import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiX } from 'react-icons/fi';
import { useWishlist } from '../contexts/WishlistContext';
import { useCart } from '../contexts/CartContext';
import { formatCurrency } from '../utils/formatters';
import { toastSuccess } from '../services/alertService';
import EmptyState from '../components/ui/EmptyState';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function Wishlist() {
  const { items, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleAddToCart = (item) => {
    addToCart(
      { id: item.productId, name: item.name, price: item.price, images: [item.image], stock: 99 },
      1
    );
    toastSuccess(`${item.name} added to cart`);
  };

  if (loading) {
    return (
      <div className="section-container flex min-h-[60vh] items-center justify-center py-16">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="section-container py-16">
        <EmptyState
          icon={FiHeart}
          title="Your wishlist is empty"
          description="Save products you love so you can find them easily later."
          actionLabel="Browse Products"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="section-container py-10">
      <h1 className="text-2xl font-bold sm:text-3xl">My Wishlist</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {items.length} item{items.length !== 1 ? 's' : ''} saved
      </p>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.productId} className="card group relative overflow-hidden">
            <button
              onClick={() => removeFromWishlist(item.productId)}
              className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-500 hover:bg-red-500 hover:text-white dark:bg-gray-900/90"
              aria-label="Remove from wishlist"
            >
              <FiX size={14} />
            </button>

            <Link to={`/products/${item.productId}`} className="block">
              <div className="aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                    No Image
                  </div>
                )}
              </div>
              <div className="p-3">
                <h3 className="line-clamp-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {item.name}
                </h3>
                <p className="mt-1 font-bold text-gray-900 dark:text-white">
                  {formatCurrency(item.price)}
                </p>
              </div>
            </Link>

            <div className="px-3 pb-3">
              <button
                onClick={() => handleAddToCart(item)}
                className="btn-primary w-full !py-2 !text-sm"
              >
                <FiShoppingCart size={14} /> Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
