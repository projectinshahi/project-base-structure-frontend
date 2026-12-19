/** Application paths, so links and redirects never hardcode strings. */
export const routes = {
  home: '/',
  // Authentication (guest pages, plus links from emails)
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  verifyEmail: '/verify-email',
  // Signed-in area
  dashboard: '/dashboard',
  users: '/users',
  roles: '/roles',
  auditLogs: '/audit-logs',
  notifications: '/notifications',
  categories: '/categories', // sample module
  profile: '/profile',
  settings: '/settings',
  forbidden: '/forbidden',
  // Development only
  showcase: '/showcase',
  showcaseAdmin: '/showcase/admin',
  showcaseAuth: '/showcase/auth',
} as const;
