import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FiMail, FiPhone, FiMapPin, FiSend } from 'react-icons/fi';
import { sendMessage } from '../services/messageService';
import { toastSuccess, alertError } from '../services/alertService';

export default function Contact() {
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await sendMessage(data);
      toastSuccess("Message sent! We'll get back to you soon.");
      reset();
    } catch (err) {
      console.error('Failed to send message:', err);
      alertError('Something went wrong', 'Please try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="section-container py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">Get in Touch</h1>
        <p className="mt-3 text-gray-500 dark:text-gray-400">
          Questions about an order, a product, or anything else? We'd love to hear from you.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Contact info */}
        <div className="space-y-4 lg:col-span-1">
          <div className="card flex items-start gap-4 p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600 dark:bg-primary-950 dark:text-primary-400">
              <FiMail size={18} />
            </div>
            <div>
              <p className="font-semibold text-gray-900 dark:text-gray-100">Email</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">technest@support.com</p>
            </div>
          </div>

          <div className="card flex items-start gap-4 p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600 dark:bg-primary-950 dark:text-primary-400">
              <FiPhone size={18} />
            </div>
            <div>
              <p className="font-semibold text-gray-900 dark:text-gray-100">Phone</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">+855 612 946 72</p>
            </div>
          </div>

          <div className="card flex items-start gap-4 p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600 dark:bg-primary-950 dark:text-primary-400">
              <FiMapPin size={18} />
            </div>
            <div>
              <p className="font-semibold text-gray-900 dark:text-gray-100">Address</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Phnom Penh, Cambodia
              </p>
            </div>
          </div>
        </div>

        {/* Contact form */}
        <div className="card p-6 lg:col-span-2">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">Name</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Your name"
                  {...register('name', { required: 'Name is required' })}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Email</label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="you@example.com"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Enter a valid email',
                    },
                  })}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Subject</label>
              <input
                type="text"
                className="input-field"
                placeholder="What's this about?"
                {...register('subject', { required: 'Subject is required' })}
              />
              {errors.subject && (
                <p className="mt-1 text-xs text-red-500">{errors.subject.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Message</label>
              <textarea
                rows={5}
                className="input-field"
                placeholder="Tell us more..."
                {...register('message', { required: 'Message is required' })}
              />
              {errors.message && (
                <p className="mt-1 text-xs text-red-500">{errors.message.message}</p>
              )}
            </div>

            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Sending...' : 'Send Message'} <FiSend size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}