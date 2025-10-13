export class LocalStorage {
  static save<T>(key: string, data: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  }

  static get<T>(key: string): T | null {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to get from localStorage:', error);
      return null;
    }
  }

  static remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Failed to remove from localStorage:', error);
    }
  }

  static clear(): void {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Failed to clear localStorage:', error);
    }
  }

  // Specific methods for common data
  static saveUser(user: any): void {
    this.save('user_data', user);
  }

  static getUser(): any | null {
    return this.get('user_data');
  }

  static saveToken(token: string): void {
    this.save('auth_token', token);
  }

  static getToken(): string | null {
    return this.get('auth_token');
  }

  static removeAuth(): void {
    this.remove('auth_token');
    this.remove('user_data');
  }
}
