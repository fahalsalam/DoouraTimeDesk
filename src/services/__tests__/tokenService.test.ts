/**
 * Token Service Tests
 * Simple tests to verify JWT token validation functionality
 */

import { tokenService } from '../tokenService';

// Mock JWT token for testing (expired)
const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1laWQiOiIxIiwidW5pcXVlX25hbWUiOiJGUyIsImVtYWlsIjoiZmFoYWxAZ21haWwuY29tIiwicm9sZSI6IkFkbWluIiwiQ2xpZW50SWQiOiIxMDAxIiwiVXNlcklkIjoiMSIsIlVzZXJOYW1lIjoiRlMiLCJTa2lsbHMiOiIiLCJIb3VybHlSYXRlIjoiMTcuMDAiLCJqdGkiOiI3M2ZiYWVkNy03OWRmLTQwYTctOGY4Yi1iMjA3YTFmYjRmNmQiLCJpYXQiOjE3NTc3MDYzNzQsIm5iZiI6MTc1NzcwNjM3NCwiZXhwIjoxNzU3NzA5OTc0LCJpc3MiOiJEb291cmEuQVBJIiwiYXVkIjoiRG9vdXJhLkNsaWVudCJ9.djp2zAvN_DMibNBF1sSugMwMrCxC_Xpfe3y9JNjU-IY';

// Future JWT token for testing (valid)
const futureToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1laWQiOiIxIiwidW5pcXVlX25hbWUiOiJGUyIsImVtYWlsIjoiZmFoYWxAZ21haWwuY29tIiwicm9sZSI6IkFkbWluIiwiQ2xpZW50SWQiOiIxMDAxIiwiVXNlcklkIjoiMSIsIlVzZXJOYW1lIjoiRlMiLCJTa2lsbHMiOiIiLCJIb3VybHlSYXRlIjoiMTcuMDAiLCJqdGkiOiI3M2ZiYWVkNy03OWRmLTQwYTctOGY4Yi1iMjA3YTFmYjRmNmQiLCJpYXQiOjE3NTc3MDYzNzQsIm5iZiI6MTc1NzcwNjM3NCwiZXhwIjoxOTk5OTk5OTk5LCJpc3MiOiJEb291cmEuQVBJIiwiYXVkIjoiRG9vdXJhLkNsaWVudCJ9.test_signature';

describe('TokenService', () => {
  describe('parseToken', () => {
    it('should parse valid JWT token', () => {
      const payload = tokenService.parseToken(expiredToken);
      expect(payload).toBeTruthy();
      expect(payload?.UserId).toBe('1');
      expect(payload?.UserName).toBe('FS');
      expect(payload?.role).toBe('Admin');
    });

    it('should return null for invalid token', () => {
      const payload = tokenService.parseToken('invalid.token.here');
      expect(payload).toBeNull();
    });
  });

  describe('isTokenExpired', () => {
    it('should detect expired token', () => {
      const isExpired = tokenService.isTokenExpired(expiredToken);
      expect(isExpired).toBe(true);
    });

    it('should detect valid future token', () => {
      const isExpired = tokenService.isTokenExpired(futureToken);
      expect(isExpired).toBe(false);
    });
  });

  describe('getTokenInfo', () => {
    it('should return token information', () => {
      const info = tokenService.getTokenInfo(expiredToken);
      expect(info).toBeTruthy();
      expect(info?.userId).toBe('1');
      expect(info?.userName).toBe('FS');
      expect(info?.role).toBe('Admin');
      expect(info?.isExpired).toBe(true);
    });
  });

  describe('validateToken', () => {
    it('should return false for expired token', () => {
      const isValid = tokenService.validateToken(expiredToken);
      expect(isValid).toBe(false);
    });

    it('should return false for null token', () => {
      const isValid = tokenService.validateToken(null);
      expect(isValid).toBe(false);
    });

    it('should return true for valid future token', () => {
      const isValid = tokenService.validateToken(futureToken);
      expect(isValid).toBe(true);
    });
  });
});
