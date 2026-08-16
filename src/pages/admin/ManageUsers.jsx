import { useState, useEffect } from 'react';
import { FiUsers, FiTrash2, FiShield } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import { getAllUsers, updateUserRole, deleteUserProfile } from '../../services/userService';
import { USER_ROLES } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';
import { toastSuccess, alertError, confirmDialog } from '../../services/alertService';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function ManageUsers() {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRoleChange = async (user, role) => {
    setUpdatingId(user.id);
    try {
      await updateUserRole(user.id, role);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, role } : u)));
      toastSuccess(`${user.name || user.email} is now ${role}`);
    } catch (err) {
      console.error('Failed to update role:', err);
      alertError('Update failed', 'Please try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (user) => {
    if (user.id === currentUser.uid) {
      alertError("Can't delete this account", 'You cannot delete your own admin account.');
      return;
    }
    const confirmed = await confirmDialog({
      title: `Remove ${user.name || user.email}?`,
      text: 'This removes their profile from the store. Their login will still exist in Firebase Authentication.',
    });
    if (!confirmed) return;
    try {
      await deleteUserProfile(user.id);
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      toastSuccess('User removed');
    } catch (err) {
      console.error('Failed to delete user:', err);
      alertError('Delete failed', 'Please try again.');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Manage Users</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {users.length} registered user{users.length !== 1 ? 's' : ''}
      </p>

      <div className="card mt-6 overflow-x-auto p-6">
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : users.length === 0 ? (
          <EmptyState icon={FiUsers} title="No users found" />
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500 dark:border-gray-800 dark:text-gray-400">
                <th className="pb-3 pr-4 font-medium">Name</th>
                <th className="pb-3 pr-4 font-medium">Email</th>
                <th className="pb-3 pr-4 font-medium">Joined</th>
                <th className="pb-3 pr-4 font-medium">Role</th>
                <th className="pb-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="py-3 pr-4 font-medium text-gray-900 dark:text-gray-100">
                    {user.name || '—'}
                    {user.id === currentUser.uid && (
                      <span className="ml-2 text-xs font-normal text-gray-400">(you)</span>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-gray-500 dark:text-gray-400">{user.email}</td>
                  <td className="py-3 pr-4 text-gray-500 dark:text-gray-400">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="py-3 pr-4">
                    <select
                      value={user.role}
                      disabled={updatingId === user.id || user.id === currentUser.uid}
                      onChange={(e) => handleRoleChange(user, e.target.value)}
                      className="input-field w-auto !py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value={USER_ROLES.CUSTOMER}>Customer</option>
                      <option value={USER_ROLES.ADMIN}>Admin</option>
                    </select>
                  </td>
                  <td className="py-3">
                    <button
                      onClick={() => handleDelete(user)}
                      className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                      aria-label="Delete user"
                      title={user.role === USER_ROLES.ADMIN ? 'Admin' : undefined}
                    >
                      {user.id === currentUser.uid ? (
                        <FiShield size={15} className="opacity-40" />
                      ) : (
                        <FiTrash2 size={15} />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
