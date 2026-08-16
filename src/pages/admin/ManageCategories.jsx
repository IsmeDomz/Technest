import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FiPlus, FiEdit2, FiTrash2, FiTag } from 'react-icons/fi';
import useCategories from '../../hooks/useCategories';
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../services/categoryService';
import { toastSuccess, alertError, confirmDialog } from '../../services/alertService';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function ManageCategories() {
  const { categories, loading, refetch } = useCategories();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const openCreate = () => {
    setEditing(null);
    reset({ name: '', description: '' });
    setModalOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    reset({ name: category.name, description: category.description || '' });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (editing) {
        await updateCategory(editing.id, data);
        toastSuccess('Category updated');
      } else {
        await createCategory(data);
        toastSuccess('Category created');
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      console.error('Failed to save category:', err);
      alertError('Something went wrong', 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (category) => {
    const confirmed = await confirmDialog({
      title: `Delete "${category.name}"?`,
      text: 'Products in this category will keep their category name, but it will no longer appear in filters.',
    });
    if (!confirmed) return;
    try {
      await deleteCategory(category.id);
      toastSuccess('Category deleted');
      refetch();
    } catch (err) {
      console.error('Failed to delete category:', err);
      alertError('Delete failed', 'Please try again.');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Manage Categories</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Organize your products into categories
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <FiPlus size={16} /> Add Category
        </button>
      </div>

      <div className="card mt-6 p-6">
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : categories.length === 0 ? (
          <EmptyState
            icon={FiTag}
            title="No categories yet"
            description="Create your first category to help organize products."
            actionLabel="Add Category"
            onAction={openCreate}
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-800"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-gray-100">
                    {category.name}
                  </p>
                  {category.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-gray-500 dark:text-gray-400">
                      {category.description}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => openEdit(category)}
                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-primary-600 dark:hover:bg-gray-800"
                    aria-label="Edit category"
                  >
                    <FiEdit2 size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(category)}
                    className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                    aria-label="Delete category"
                  >
                    <FiTrash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add Category'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Name</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. Laptops"
              {...register('name', { required: 'Category name is required' })}
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Description (optional)</label>
            <textarea
              rows={3}
              className="input-field"
              placeholder="Short description"
              {...register('description')}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : editing ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
