import { useEffect, useState } from 'react';
import { collection, query, where, limit, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import Hero from '../components/layout/Hero';
import ProductCard from '../components/product/ProductCard';
import CategoryCard from '../components/product/CategoryCard';

const AudioIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" 
  width="24" height="24" viewBox="0 0 24 24" fill="none" 
  stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" 
  class="lucide lucide-headphones-icon lucide-headphones">
  <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>
  </svg>
);

const LaptopIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" 
  width="25" height="25" viewBox="0 0 24 24" 
  fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" s
  troke-linejoin="round" class="lucide lucide-laptop-icon lucide-laptop">
  <path d="M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z"/><path d="M20.054 15.987H3.946"/>
  </svg>
);

const PhoneIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" 
  stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-smartphone-icon lucide-smartphone">
  <rect width="14" height="20" x="5" y="2" rx="2" ry="2"/>
  <path d="M12 18h.01"/>
  </svg>
);

const HomeIcon = () => (
  <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M3 10.5 12 3l9 7.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5 9.5V20h14V9.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 20v-6h4v6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const sampleCategories = [
  { id: 'c1', name: 'Audio', icon: <AudioIcon />, productCount: 14 },
  { id: 'c2', name: 'Laptops', icon: <LaptopIcon />, productCount: 17 },
  { id: 'c3', name: 'Smartphones', icon: <PhoneIcon />, productCount: 12 },
  { id: 'c4', name: 'Smart Home', icon: <HomeIcon />, productCount: 16 },
];

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const q = query(
          collection(db, 'products'),
          where('featured', '==', true),
          limit(8)
        );
        const snapshot = await getDocs(q);
        const products = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setFeaturedProducts(products);
      } catch (err) {
        console.error('Failed to fetch featured products:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, []);

  return (
    <div>
      <Hero />

      <section className="section-container py-16">
        <h2 className="mb-6 text-2xl font-bold">Top Categories</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {sampleCategories.map((cat) => (
            <CategoryCard key={cat.id} category={cat} />
          ))}
        </div>
      </section>

      <section className="section-container py-16">
        <h2 className="mb-6 text-2xl font-bold">Featured Products</h2>

        {loading ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-lg bg-gray-200"
              />
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <p className="text-gray-500">
            No featured products yet. Mark a product as featured in the admin panel to have it appear here.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}