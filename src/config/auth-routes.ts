/** Addresses of the login pages. The emailed links lead back to two of them. */
export const authRoutes = {
  login: "/login",
  register: "/register",
  verifyEmail: "/verify-email",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
} as const;

/** The login page with a message that logging out worked. */
export const loggedOutUrl = `${authRoutes.login}?status=logged-out`;
