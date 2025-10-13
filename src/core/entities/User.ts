// Core User entity
export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user';
  isActive: boolean;
  clientId?: number;
  hourlyRate?: number;
  skills?: string;
}

export class UserEntity {
  constructor(private user: User) {}

  isAdmin(): boolean {
    return this.user.role === 'admin';
  }

  canManageTasks(): boolean {
    return this.user.role === 'admin';
  }

  canViewAdminDashboard(): boolean {
    return this.user.role === 'admin';
  }

  getDisplayName(): string {
    return this.user.name || 'Employee';
  }

  getRole(): string {
    return this.user.role;
  }
}
