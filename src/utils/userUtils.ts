import type { User as AppUser, Role } from '../types/user';
import type { User as AuthUser } from '../services/api/authApi';

// Define an extended AuthUser interface that includes createdAt and updatedAt
interface ExtendedAuthUser extends Omit<AuthUser, 'role'> {
  role?: string | string[] | Role[];
  createdAt?: string;
  updatedAt?: string;
}

const createDefaultRole = (roleName: string): Role => ({
  id: `role-${roleName.toLowerCase()}`,
  name: roleName,
  description: `${roleName} role`
});

export const mapAuthUserToAppUser = (authUser: ExtendedAuthUser | null): AppUser | null => {
  if (!authUser) return null;
  
  // Get current timestamp for default values
  const now = new Date().toISOString();
  
  // Handle roles - convert string role to Role object if needed
  let roles: Role[] = [];
  if (authUser.role) {
    if (typeof authUser.role === 'string') {
      roles = [createDefaultRole(authUser.role)];
    } else if (Array.isArray(authUser.role)) {
      roles = authUser.role.map((role: string | Role): Role => 
        typeof role === 'string' ? createDefaultRole(role) : role
      );
    }
  }
  
  return {
    id: authUser.id || 'unknown-user',
    username: authUser.username || 'unknown',
    email: authUser.email || 'unknown@example.com',
    firstName: authUser.firstName || 'Unknown',
    lastName: authUser.lastName || 'User',
    avatarUrl: authUser.avatarUrl,
    status: 'ACTIVE',
    roles: roles,
    createdAt: 'createdAt' in authUser ? authUser.createdAt || now : now,
    updatedAt: 'updatedAt' in authUser ? authUser.updatedAt || now : now
  };
};
