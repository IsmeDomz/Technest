import Swal from 'sweetalert2';

// Toast — small, auto-dismissing notification (top-right)
export const toast = (icon, title) => {
  Swal.fire({
    toast: true,
    position: 'top-right',
    icon,
    title,
    showConfirmButton: false,
    timer: 1000,
    timerProgressBar: true,
    customClass: {
      popup: 'colored-toast',
    },
  });
};

export const toastSuccess = (title) => toast('success', title);
export const toastError = (title) => toast('error', title);
export const toastInfo = (title) => toast('info', title);
export const toastWarning = (title) => toast('warning', title);

// Confirm dialog — for destructive actions (delete product, cancel order, etc.)
export const confirmDialog = async ({
  title = 'Are you sure?',
  text = "This action can't be undone.",
  icon = 'warning',
  confirmButtonText = 'Yes, confirm',
  cancelButtonText = 'Cancel',
}) => {
  const result = await Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    confirmButtonColor: '#2563eb',
    cancelButtonColor: '#6b7280',
    customClass: {
      popup: 'rounded-2xl',
    },
  });
  return result.isConfirmed;
};

// Basic success/error modal for form submissions
export const alertSuccess = (title, text) =>
  Swal.fire({ icon: 'success', title, text, confirmButtonColor: '#2563eb' });

export const alertError = (title, text) =>
  Swal.fire({ icon: 'error', title, text, confirmButtonColor: '#2563eb' });
