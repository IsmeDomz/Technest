import { useState } from 'react';
import { FiMenu, FiX } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminTopbar({ onMenuClick }) {
  const { userProfile } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 dark:border-gray-800 dark:bg-gray-900 lg:px-8">
      <button
        onClick={onMenuClick}
        className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 lg:hidden"
        aria-label="Toggle sidebar"
      >
        <FiMenu size={20} />
      </button>
      <div className="ml-auto flex items-center gap-2 text-sm">
        <span className="text-gray-500 dark:text-gray-400">Signed in as</span>
        <span className="font-medium text-gray-900 dark:text-gray-100">
          {userProfile?.name || 'Admin'}
        </span>
      </div>
    </header>
  );
}
