import { inject } from 'vue';

// Shared activity components also run outside the admin layout.
export const useAdminConfirm = () => inject('adminConfirm', message => window.confirm(message));
