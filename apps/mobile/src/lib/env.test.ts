import { readPublicEnv } from './env';

describe('readPublicEnv', () => {
  it('falls back to local development defaults', () => {
    expect(readPublicEnv({})).toEqual({
      apiUrl: 'http://localhost:8787',
      supabaseUrl: 'http://127.0.0.1:54321',
      supabaseAnonKey: '',
    });
  });

  it('reads EXPO_PUBLIC_* values', () => {
    expect(readPublicEnv({ EXPO_PUBLIC_API_URL: 'https://api.example.test' }).apiUrl).toBe(
      'https://api.example.test',
    );
  });
});
