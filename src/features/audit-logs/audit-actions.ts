/**
 * Audit actions the backend records (src/modules/*), with readable labels. Unknown actions still
 * show, humanized. Add a project's own actions here so they appear in the filter.
 */
export const AUDIT_ACTIONS: Record<string, string> = {
  'auth.registered': 'Account registered',
  'auth.login': 'Signed in',
  'auth.login_failed': 'Sign-in failed',
  'auth.logout': 'Signed out',
  'auth.logout_all': 'Signed out everywhere',
  'auth.email_verified': 'Email confirmed',
  'auth.password_changed': 'Password changed',
  'auth.password_reset_requested': 'Password reset requested',
  'auth.password_reset': 'Password reset',
  'auth.refresh_token_reuse_detected': 'Session token reuse detected',
  'user.created': 'User created',
  'user.updated': 'User updated',
  'user.profile_updated': 'Profile updated',
  'user.activated': 'User activated',
  'user.deactivated': 'User deactivated',
  'user.roles_changed': 'Roles changed',
  'user.password_reset_sent': 'Password reset sent',
  'user.avatar_updated': 'Profile photo updated',
  'user.avatar_removed': 'Profile photo removed',
  'role.created': 'Role created',
  'role.updated': 'Role updated',
  'role.permissions_changed': 'Role permissions changed',
  'role.deleted': 'Role deleted',
  'file.uploaded': 'File uploaded',
  'file.replaced': 'File replaced',
  'file.deleted': 'File deleted',
};

export const AUDIT_ENTITY_TYPES = ['user', 'role', 'file', 'session'] as const;

export function auditActionLabel(action: string): string {
  return (
    AUDIT_ACTIONS[action] ?? action.replace(/[._]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
  );
}
