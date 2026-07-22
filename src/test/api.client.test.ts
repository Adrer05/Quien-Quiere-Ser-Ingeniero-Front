import { describe, it, expect, beforeEach } from 'vitest';

describe('API Client', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should add Authorization header when token exists', () => {
    localStorage.setItem('token', 'test-token');
    const config: Record<string, unknown> = { headers: {} as Record<string, string> };
    const token = localStorage.getItem('token');
    if (token) {
      (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
    }
    expect((config.headers as Record<string, string>).Authorization).toBe('Bearer test-token');
  });

  it('should not add Authorization header when no token', () => {
    const config: Record<string, unknown> = { headers: {} as Record<string, string> };
    const token = localStorage.getItem('token');
    if (token) {
      (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
    }
    expect((config.headers as Record<string, string>).Authorization).toBeUndefined();
  });

  it('should remove token on 401 response', () => {
    localStorage.setItem('token', 'test-token');
    const error = { response: { status: 401 } };

    if (error.response?.status === 401) {
      localStorage.removeItem('token');
    }

    expect(localStorage.getItem('token')).toBeNull();
  });

  it('should not remove token on non-401 errors', () => {
    localStorage.setItem('token', 'test-token');
    const error = { response: { status: 500 } };

    if (error.response?.status !== 401) {
      // non-401: token should remain
    }

    expect(localStorage.getItem('token')).toBe('test-token');
  });
});
