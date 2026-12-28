export const authService = {
  async login({ email, password }) {
    await new Promise((r) => setTimeout(r, 500));

    if (email === 'admin@taller.com' && password === '123456') {
      return {
        token: 'mock-jwt-token',
        user: { id: 1, name: 'Admin Taller', role: 'admin', email },
      };
    }

    throw new Error('Credenciales inválidas');
  },

  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  },

  getSession() {
    const token = localStorage.getItem('auth_token');
    const user = localStorage.getItem('auth_user');
    return token && user ? { token, user: JSON.parse(user) } : null;
  },
};