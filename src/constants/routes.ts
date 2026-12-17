/** Application paths, so links and redirects never hardcode strings. */
export const routes = {
  home: '/',
  dashboard: '/dashboard',
  forbidden: '/forbidden',
  showcase: '/showcase',
  showcaseAdmin: '/showcase/admin',
  showcaseAuth: '/showcase/auth',
} as const;
