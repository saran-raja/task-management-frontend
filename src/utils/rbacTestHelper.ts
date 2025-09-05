import { store } from '../redux/store';

/**
 * RBAC Test Helper - Debug utility to check role and permission data
 */
export class RBACTestHelper {
  
  /**
   * Get current user data from Redux store
   */
  static getCurrentUser() {
    const state = store.getState();
    return state.auth.user;
  }

  /**
   * Get current user token
   */
  static getCurrentToken() {
    const state = store.getState();
    return state.auth.token;
  }

  /**
   * Check if user has specific role
   */
  static hasRole(roleName: string): boolean {
    const user = this.getCurrentUser();
    if (!user?.roles) return false;
    return user.roles.some((role: any) => role.name === roleName || role === roleName);
  }

  /**
   * Check if user has specific permission
   */
  static hasPermission(permissionName: string): boolean {
    const user = this.getCurrentUser();
    
    // Admin users have all permissions
    if (this.hasRole('ADMIN')) {
      return true;
    }
    
    if (!user?.permissions) return false;
    return user.permissions.includes(permissionName);
  }

  /**
   * Log current user's roles and permissions
   */
  static logUserData() {
    const user = this.getCurrentUser();
    const token = this.getCurrentToken();
    
    console.group('🔒 RBAC Debug Information');
    console.log('User:', user);
    console.log('Token:', token ? `${token.substring(0, 20)}...` : 'None');
    console.log('Roles:', user?.roles);
    console.log('Permissions:', user?.permissions);
    console.log('Is Admin:', this.hasRole('ADMIN'));
    console.groupEnd();
  }

  /**
   * Test specific permissions
   */
  static testPermissions(permissions: string[]) {
    console.group('🧪 Permission Test Results');
    permissions.forEach(permission => {
      const hasPermission = this.hasPermission(permission);
      console.log(`${permission}: ${hasPermission ? '✅' : '❌'}`);
    });
    console.groupEnd();
  }

  /**
   * Test API endpoints accessibility
   */
  static async testAPIEndpoints() {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
    const token = this.getCurrentToken();
    
    const endpoints = [
      { name: 'Users', url: `${baseUrl}/users?page=0&size=5` },
      { name: 'Roles', url: `${baseUrl}/roles?page=0&limit=10` },
      { name: 'Tasks', url: `${baseUrl}/tasks?page=0&size=10` },
      { name: 'Projects', url: `${baseUrl}/projects?page=0&size=10` },
      { name: 'Teams', url: `${baseUrl}/teams?page=0&size=10` }
    ];

    console.group('🌐 API Endpoint Test Results');
    
    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint.url, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        const status = response.status;
        const statusText = response.statusText;
        const emoji = status === 200 ? '✅' : status === 403 ? '🚫' : '❌';
        
        console.log(`${emoji} ${endpoint.name}: ${status} ${statusText}`);
        
        if (status === 200) {
          const data = await response.json();
          console.log(`   Data preview:`, data);
        }
      } catch (error) {
        console.log(`❌ ${endpoint.name}: Network Error`, error);
      }
    }
    
    console.groupEnd();
  }

  /**
   * Complete RBAC verification
   */
  static async runCompleteTest() {
    console.log('🚀 Starting Complete RBAC Test...\n');
    
    // 1. Log user data
    this.logUserData();
    
    // 2. Test common permissions
    const commonPermissions = [
      'TASK_VIEW', 'TASK_CREATE', 'TASK_EDIT', 'TASK_DELETE',
      'PROJECT_VIEW', 'PROJECT_CREATE', 'PROJECT_EDIT', 'PROJECT_DELETE',
      'TEAM_VIEW', 'TEAM_CREATE', 'TEAM_EDIT', 'TEAM_DELETE',
      'USER_VIEW', 'USER_CREATE', 'USER_EDIT', 'USER_DELETE',
      'ROLE_VIEW', 'ROLE_CREATE', 'ROLE_EDIT', 'ROLE_DELETE',
      'REPORT_VIEW', 'SYSTEM_SETTINGS'
    ];
    
    this.testPermissions(commonPermissions);
    
    // 3. Test API endpoints
    await this.testAPIEndpoints();
    
    console.log('✅ RBAC Test Complete!');
  }
}

// Make it available globally for easy testing
(window as any).RBACTest = RBACTestHelper;

export default RBACTestHelper;
