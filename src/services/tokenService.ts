/**
 * JWT Token Service
 * Handles JWT token validation, expiration checking, and automatic logout
 */

interface TokenPayload {
  nameid: string;
  unique_name: string;
  email: string;
  role: string;
  ClientId: string;
  UserId: string;
  UserName: string;
  Skills: string;
  HourlyRate: string;
  jti: string;
  iat: number;
  nbf: number;
  exp: number;
  iss: string;
  aud: string;
}

export class TokenService {
  private static instance: TokenService;
  private logoutCallback: (() => void) | null = null;
  private validationInterval: NodeJS.Timeout | null = null;
  private readonly VALIDATION_INTERVAL = 60000; // Check every minute

  private constructor() {}

  public static getInstance(): TokenService {
    if (!TokenService.instance) {
      TokenService.instance = new TokenService();
    }
    return TokenService.instance;
  }

  /**
   * Set the logout callback function
   */
  public setLogoutCallback(callback: () => void): void {
    this.logoutCallback = callback;
  }

  /**
   * Parse and validate JWT token
   */
  public parseToken(token: string): TokenPayload | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        console.error('❌ [TOKEN] Invalid JWT format');
        return null;
      }

      const payload = JSON.parse(atob(parts[1]));
      return payload as TokenPayload;
    } catch (error) {
      console.error('❌ [TOKEN] Failed to parse token:', error);
      return null;
    }
  }

  /**
   * Check if token is expired
   */
  public isTokenExpired(token: string): boolean {
    const payload = this.parseToken(token);
    if (!payload) {
      return true;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    const isExpired = payload.exp && payload.exp < currentTime;

    if (isExpired) {
      console.warn('⚠️ [TOKEN] Token is expired:', {
        issuedAt: new Date(payload.iat * 1000),
        expiresAt: new Date(payload.exp * 1000),
        currentTime: new Date(currentTime * 1000),
        timeUntilExpiry: payload.exp - currentTime
      });
    }

    return isExpired;
  }

  /**
   * Check if token will expire soon (within 5 minutes)
   */
  public isTokenExpiringSoon(token: string, minutesThreshold: number = 5): boolean {
    const payload = this.parseToken(token);
    if (!payload) {
      return true;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    const thresholdTime = currentTime + (minutesThreshold * 60);
    
    return payload.exp && payload.exp < thresholdTime;
  }

  /**
   * Get token expiration time in milliseconds
   */
  public getTokenExpirationTime(token: string): number | null {
    const payload = this.parseToken(token);
    if (!payload || !payload.exp) {
      return null;
    }
    return payload.exp * 1000;
  }

  /**
   * Get time until token expires in minutes
   */
  public getTimeUntilExpiration(token: string): number | null {
    const expirationTime = this.getTokenExpirationTime(token);
    if (!expirationTime) {
      return null;
    }

    const currentTime = Date.now();
    const timeUntilExpiry = expirationTime - currentTime;
    
    return timeUntilExpiry > 0 ? Math.floor(timeUntilExpiry / 60000) : 0;
  }

  /**
   * Validate token and handle expiration
   */
  public validateToken(token: string | null): boolean {
    if (!token) {
      console.warn('⚠️ [TOKEN] No token provided');
      this.handleTokenExpiration();
      return false;
    }

    if (this.isTokenExpired(token)) {
      console.warn('⚠️ [TOKEN] Token is expired, redirecting to login');
      this.handleTokenExpiration();
      return false;
    }

    // Check if token is expiring soon and warn user
    if (this.isTokenExpiringSoon(token, 5)) {
      const timeLeft = this.getTimeUntilExpiration(token);
      console.warn(`⚠️ [TOKEN] Token expires in ${timeLeft} minutes`);
      
      // You could show a notification to the user here
      // this.showTokenExpirationWarning(timeLeft);
    }

    return true;
  }

  /**
   * Handle token expiration by clearing storage and redirecting to login
   */
  private handleTokenExpiration(): void {
    console.log('🔄 [TOKEN] Handling token expiration...');
    
    // Clear token and user data from localStorage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    
    // Stop validation interval
    this.stopTokenValidation();
    
    // Call logout callback if set
    if (this.logoutCallback) {
      this.logoutCallback();
    } else {
      // Fallback: reload page to redirect to login
      console.log('🔄 [TOKEN] No logout callback set, reloading page...');
      window.location.reload();
    }
  }

  /**
   * Start periodic token validation
   */
  public startTokenValidation(): void {
    this.stopTokenValidation(); // Clear any existing interval
    
    this.validationInterval = setInterval(() => {
      const token = localStorage.getItem('auth_token');
      this.validateToken(token);
    }, this.VALIDATION_INTERVAL);
    
    console.log('✅ [TOKEN] Started periodic token validation');
  }

  /**
   * Stop periodic token validation
   */
  public stopTokenValidation(): void {
    if (this.validationInterval) {
      clearInterval(this.validationInterval);
      this.validationInterval = null;
      console.log('🛑 [TOKEN] Stopped periodic token validation');
    }
  }

  /**
   * Get token information for debugging
   */
  public getTokenInfo(token: string): any {
    const payload = this.parseToken(token);
    if (!payload) {
      return null;
    }

    return {
      userId: payload.UserId,
      userName: payload.UserName,
      email: payload.email,
      role: payload.role,
      issuedAt: new Date(payload.iat * 1000),
      expiresAt: new Date(payload.exp * 1000),
      timeUntilExpiry: this.getTimeUntilExpiration(token),
      isExpired: this.isTokenExpired(token),
      isExpiringSoon: this.isTokenExpiringSoon(token)
    };
  }
}

// Export singleton instance
export const tokenService = TokenService.getInstance();
