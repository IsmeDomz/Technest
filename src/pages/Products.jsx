import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiX, FiPackage } from 'react-icons/fi';

import useProducts from '../hooks/useProducts';
import useCategories from '../hooks/useCategories';
import useDebounce from '../hooks/useDebounce';

import ProductCard from '../components/product/ProductCard';
import SearchBar from '../components/product/SearchBar';
import FilterSidebar from '../components/product/FilterSidebar';
import SortDropdown from '../components/product/SortDropdown';
import Pagination from '../components/ui/Pagination';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';

const PAGE_SIZE = 12;

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, loading } = useProducts();
  const { categories } = useCategories();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    brand: '',
    minPrice: '',
    maxPrice: '',
  });
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  // Reset to page 1 whenever filters/search/sort change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filters, sort]);

  // Keep URL in sync for shareable links (best-effort, non-blocking)
  useEffect(() => {
    const params = {};
    if (debouncedSearch) params.search = debouncedSearch;
    if (filters.category) params.category = filters.category;
    if (sort !== 'newest') params.sort = sort;
    setSearchParams(params, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, filters.category, sort]);

  const brands = useMemo(
    () => [...new Set(products.map((p) => p.brand).filter(Boolean))].sort(),
    [products]
  );

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (debouncedSearch) {
      const term = debouncedSearch.toLowerCase();
      result = result.filter((p) => p.name?.toLowerCase().includes(term));
    }
    if (filters.category) {
      result = result.filter((p) => p.category === filters.category);
    }
    if (filters.brand) {
      result = result.filter((p) => p.brand === filters.brand);
    }
    if (filters.minPrice) {
      result = result.filter((p) => p.price >= Number(filters.minPrice));
    }
    if (filters.maxPrice) {
      result = result.filter((p) => p.price <= Number(filters.maxPrice));
    }

    switch (sort) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      default:
        result.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    }

    return result;
  }, [products, debouncedSearch, filters, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const paginatedProducts = filteredProducts.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const handleFilterChange = (partial) => setFilters((prev) => ({ ...prev, ...partial }));
  const handleClearFilters = () => setFilters({ category: '', brand: '', minPrice: '', maxPrice: '' });

  return (
    <div className="section-container py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">All Products</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {loading ? 'Loading...' : `${filteredProducts.length} products found`}
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-md flex-1">
          <SearchBar value={search} onChange={setSearch} />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="btn-secondary !px-4 !py-2 text-sm lg:hidden"
          >
            <FiFilter size={16} /> Filters
          </button>
          <SortDropdown value={sort} onChange={setSort} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
        {/* Desktop filter sidebar */}
        <FilterSidebar
          categories={categories}
          brands={brands}
          filters={filters}
          onChange={handleFilterChange}
          onClear={handleClearFilters}
          className="hidden h-fit lg:block"
        />

        {/* Mobile filter modal */}
        <Modal
          isOpen={mobileFiltersOpen}
          onClose={() => setMobileFiltersOpen(false)}
          title="Filters"
        >
          <FilterSidebar
            categories={categories}
            brands={brands}
            filters={filters}
            onChange={handleFilterChange}
            onClear={handleClearFilters}
            className="!border-0 !p-0 !shadow-none"
          />
        </Modal>

        {/* Product grid */}
        <div>
          {loading ? (
            <div className="flex justify-center py-24">
              <LoadingSpinner size="lg" />
            </div>
          ) : paginatedProducts.length === 0 ? (
            <EmptyState
              icon={FiPackage}
              title="No products found"
              description="Try adjusting your search or filters."
              actionLabel="Clear filters"
              onAction={() => {
                handleClearFilters();
                setSearch('');
              }}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <div className="mt-10">
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
