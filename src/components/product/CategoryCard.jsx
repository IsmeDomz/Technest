import { Link } from 'react-router-dom';

export default function CategoryCard({ category }) {
  return (
    <Link
      to={`/products?category=${encodeURIComponent(category.name)}`}
      className="card group flex flex-col items-center gap-3 p-6 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-primary-50 text-3xl transition-transform group-hover:scale-110 dark:bg-primary-950">
        {category.image ? (
          <img src={category.image} alt={category.name} className="h-full w-full object-cover" />
        ) : category.icon ? (
          typeof category.icon === 'string' ? <span>{category.icon}</span> : <span className="flex h-full w-full items-center justify-center text-primary-600 dark:text-primary-300">{category.icon}</span>
        ) : (
          <span>📦</span>
        )}
      </div>
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-gray-100">{category.name}</h3>
        {category.productCount != null && (
          <p className="text-xs text-gray-500 dark:text-gray-400">{category.productCount} products</p>
        )}
      </div>
    </Link>
  );
}
