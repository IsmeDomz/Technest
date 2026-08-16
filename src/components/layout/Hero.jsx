import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

export default function Hero() {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), 200); return () => clearTimeout(t); }, []);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary-950 via-primary-900 to-gray-950 text-white">
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary-600/30 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-primary-400/20 blur-3xl" />

      <div className="section-container relative flex flex-col items-center gap-8 py-24 text-center lg:py-32">
        <span className={`badge bg-white/10 text-primary-200 transition-opacity duration-700 ${visible ? 'opacity-100' : 'opacity-0'}`}>
          New drops every week
        </span>

        <h1 className={`max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl transition-opacity duration-700 delay-200 ${visible ? 'opacity-100' : 'opacity-0'}`}>
          Technology,{' '}
          <span className="bg-gradient-to-r from-primary-300 to-primary-500 bg-clip-text text-transparent">
            beautifully simple.
          </span>
        </h1>

        <p className={`max-w-xl text-lg text-primary-100/80 transition-opacity duration-700 delay-300 ${visible ? 'opacity-100' : 'opacity-0'}`}>
          Discover premium gadgets curated for people who care about design, performance, and craft.
        </p>

        <div className={`flex flex-col gap-3 sm:flex-row transition-opacity duration-700 delay-400 ${visible ? 'opacity-100' : 'opacity-0'}`}>

          <Link
            to="/products"
            className={`group inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-primary-900 transform transition-transform duration-700 ease-out ${visible ? 'scale-100' : 'scale-110'} hover:bg-primary-50 active:scale-95`}
          >
            <span className="inline-block">Shop Now</span>
            <span className="transform transition-transform duration-300 group-hover:translate-x-2">
              <FiArrowRight />
            </span>
          </Link>
          <Link
            to="/about"
            className={`group inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 font-semibold text-white backdrop-blur transform transition-transform duration-700 ease-out ${visible ? 'scale-100' : 'scale-110'} hover:bg-white/10 active:scale-95`}
          >
            <span className="inline-block">Our Story</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
