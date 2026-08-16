import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FiUser, FiMail, FiPhone, FiMapPin, FiShield } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { updateUserProfile } from '../services/userService';
import { toastSuccess, alertError } from '../services/alertService';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function Profile() {
  const { currentUser, userProfile, refreshProfile } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: userProfile?.name || '',
      phone: userProfile?.phone || '',
      address: userProfile?.address || '',
    },
  });

  if (!userProfile) {
    return (
      <div className="section-container flex min-h-[60vh] items-center justify-center py-16">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await updateUserProfile(currentUser.uid, {
        name: data.name,
        phone: data.phone,
        address: data.address,
      });
      await refreshProfile();
      toastSuccess('Profile updated');
    } catch (err) {
      console.error('Failed to update profile:', err);
      alertError('Update failed', 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="section-container py-10">
      <h1 className="text-2xl font-bold sm:text-3xl">My Profile</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Manage your account details
      </p>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Summary card */}
        <div className="card flex flex-col items-center p-6 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-100 text-2xl font-bold text-primary-600 dark:bg-primary-950 dark:text-primary-400">
            {(userProfile.name || currentUser.email || '?').charAt(0).toUpperCase()}
          </div>
          <h2 className="mt-4 text-lg font-bold">{userProfile.name}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{currentUser.email}</p>
          <span
            className={`badge mt-3 ${
              userProfile.role === 'admin'
                ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400'
                : 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-400'
            }`}
          >
            <FiShield className="mr-1" size={12} />
            {userProfile.role === 'admin' ? 'Administrator' : 'Customer'}
          </span>
          {!currentUser.emailVerified && (
            <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
              Your email is not verified yet.
            </p>
          )}
        </div>

        {/* Edit form */}
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-lg font-bold">Edit Details</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Full Name</label>
              <div className="relative">
                <FiUser className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  className="input-field pl-9"
                  {...register('name', { required: 'Name is required' })}
                />
              </div>
              {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Email</label>
              <div className="relative">
                <FiMail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  disabled
                  value={currentUser.email}
                  className="input-field cursor-not-allowed pl-9 opacity-60"
                />
              </div>
              <p className="mt-1 text-xs text-gray-400">Email cannot be changed here.</p>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Phone Number</label>
              <div className="relative">
                <FiPhone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="tel"
                  className="input-field pl-9"
                  placeholder="+855 12 345 678"
                  {...register('phone')}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Address</label>
              <div className="relative">
                <FiMapPin className="pointer-events-none absolute left-3 top-3.5 text-gray-400" />
                <textarea rows={3} className="input-field pl-9" {...register('address')} />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
