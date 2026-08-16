import { useState } from 'react';
import { FiChevronDown, FiX } from 'react-icons/fi';

function FilterSection({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-200 py-4 dark:border-gray-800 last:border-b-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-sm font-semibold text-gray-900 dark:text-gray-100"
      >
        {title}
        <FiChevronDown className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

/**
 * filters: { category, brand, minPrice, maxPrice }
 * onChange(partialFilters) merges into parent state
 */
export default function FilterSidebar({
  categories = [],
  brands = [],
  filters,
  onChange,
  onClear,
  className = '',
}) {
  const hasActiveFilters =
    filters.category || filters.brand || filters.minPrice || filters.maxPrice;

  return (
    <aside className={`card p-4 ${className}`}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-bold text-gray-900 dark:text-gray-100">Filters</h2>
        {hasActiveFilters && (
          <button
            onClick={onClear}
            className="flex items-center gap-1 text-xs font-medium text-primary-600 hover:underline"
          >
            <FiX size={14} /> Clear all
          </button>
        )}
      </div>

      <FilterSection title="Category">
        <div className="flex flex-col gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <input
              type="radio"
              name="category"
              checked={!filters.category}
              onChange={() => onChange({ category: '' })}
              className="accent-primary-600"
            />
            All Categories
          </label>
          {categories.map((cat) => (
            <label
              key={cat.id || cat.name}
              className="flex cursor-pointer items-center gap-2 text-sm text-gray-600 dark:text-gray-300"
            >
              <input
                type="radio"
                name="category"
                checked={filters.category === cat.name}
                onChange={() => onChange({ category: cat.name })}
                className="accent-primary-600"
              />
              {cat.name}
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Brand">
        <div className="flex flex-col gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <input
              type="radio"
              name="brand"
              checked={!filters.brand}
              onChange={() => onChange({ brand: '' })}
              className="accent-primary-600"
            />
            All Brands
          </label>
          {brands.map((brand) => (
            <label
              key={brand}
              className="flex cursor-pointer items-center gap-2 text-sm text-gray-600 dark:text-gray-300"
            >
              <input
                type="radio"
                name="brand"
                checked={filters.brand === brand}
                onChange={() => onChange({ brand })}
                className="accent-primary-600"
              />
              {brand}
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Price Range">
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={filters.minPrice || ''}
            onChange={(e) => onChange({ minPrice: e.target.value })}
            className="input-field !py-1.5 text-sm"
          />
          <span className="text-gray-400">–</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={filters.maxPrice || ''}
            onChange={(e) => onChange({ maxPrice: e.target.value })}
            className="input-field !py-1.5 text-sm"
          />
        </div>
      </FilterSection>
    </aside>
  );
}
