import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiFacebook, FiTwitch, FiInstagram, FiYoutube, FiGithub } from 'react-icons/fi';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { toastSuccess, toastError } from '../../services/alertService';

const socialLinks = [
  { label: 'Facebook', href: 'https://www.facebook.com/DomDumbledorE/', Icon: FiFacebook },
  { label: 'YouTube', href: 'https://www.youtube.com/@Domz-101', Icon: FiYoutube },
  { label: 'GitHub', href: 'https://github.com/IsmeDomz', Icon: FiGithub },
  { label: 'Twitch', href: 'https://www.twitch.tv/ryn_pz', Icon: FiTwitch },
];


function SocialLinks() {
  return (
    <div className="mt-4 flex gap-3 text-gray-500 dark:text-gray-400">
      {socialLinks.map(({ label, href, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="hover:text-primary-600 transition-colors"
        >
          <Icon size={18} />
        </a>
      ))}
    </div>
  );
}

export default function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'newsletter'), {
        email: email.trim(),
        createdAt: serverTimestamp(),
      });
      toastSuccess('Subscribed! Thanks for joining.');
      setEmail('');
    } catch (err) {
      console.error(err);
      toastError('Something went wrong. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="border-t border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
      <div className="section-container grid grid-cols-2 gap-8 py-12 sm:grid-cols-4">
        <div className="col-span-2 sm:col-span-1">
          <Link to="/" className="text-xl font-extrabold text-primary-600">
            TechNest
          </Link>
          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
            Premium tech gadgets, curated for people who want the best.
          </p>
          <SocialLinks />
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-900 dark:text-gray-100">Shop</h4>
          <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
            <li><Link to="/products" className="hover:text-primary-600">All Products</Link></li>
            <li><Link to="/products?sort=newest" className="hover:text-primary-600">New Arrivals</Link></li>
            <li><Link to="/wishlist" className="hover:text-primary-600">Wishlist</Link></li>
            <li><Link to="/cart" className="hover:text-primary-600">Cart</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-900 dark:text-gray-100">Company</h4>
          <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
            <li><Link to="/about" className="hover:text-primary-600">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-primary-600">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-900 dark:text-gray-100">Account</h4>
          <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
            <li><Link to="/login" className="hover:text-primary-600">Sign In</Link></li>
            <li><Link to="/register" className="hover:text-primary-600">Register</Link></li>
            <li><Link to="/orders" className="hover:text-primary-600">Order History</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-200 py-4 text-center text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
        © {new Date().getFullYear()} TechNest. All rights reserved. Built as a university final project Build by Domz.
      </div>
    </footer>
  );
}
