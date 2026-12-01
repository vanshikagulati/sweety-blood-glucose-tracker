import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { authApi } from '../services/api';

vi.mock('../services/api', () => ({
  default: {},
  authApi: {
    register: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
    getMe: vi.fn(),
  },
  readingsApi: {
    list: vi.fn().mockResolvedValue({ readings: [], stats: {} }),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
  reportsApi: {
    daily: vi.fn().mockResolvedValue({ count: 0, highest: null, lowest: null, average: null, readings: [], empty: true }),
    monthToDate: vi.fn().mockResolvedValue({ count: 0, highest: null, lowest: null, average: null, series: [], readings: [], empty: true }),
    monthly: vi.fn().mockResolvedValue({ label: 'November 2026', count: 0, highest: null, lowest: null, average: null, series: [], readings: [], empty: true }),
  },
}));

function renderWithRouter(initialRoute = '/login') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Sweety Authentication & Protected Routes', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('redirects unauthenticated user from /dashboard to /login', async () => {
    renderWithRouter('/dashboard');
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(screen.getAllByText(/a little care, one reading at a time/i).length).toBeGreaterThanOrEqual(1);
  });

  it('fills demo credentials and logs in', async () => {
    const user = userEvent.setup();
    authApi.login.mockResolvedValueOnce({
      token: 'jwt-demo-token',
      user: { id: 'u1', name: 'Sweety Demo', email: 'demo@sweety.app' },
    });

    renderWithRouter('/login');
    await user.click(screen.getByRole('button', { name: /fill demo account credentials/i }));

    expect(screen.getByLabelText(/email address/i)).toHaveValue('demo@sweety.app');
    expect(screen.getByLabelText(/password/i)).toHaveValue('Sweety@123');

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(authApi.login).toHaveBeenCalledWith({
        email: 'demo@sweety.app',
        password: 'Sweety@123',
      });
    });

    expect(await screen.findByText(/hello, sweety/i)).toBeInTheDocument();
  });

  it('validates registration fields and displays friendly errors', async () => {
    const user = userEvent.setup();
    renderWithRouter('/register');

    await user.click(screen.getByRole('button', { name: /create account/i }));
    expect(
      (await screen.findAllByText('Name must be at least 2 characters long.')).length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Password must be at least 6 characters long.')).toBeInTheDocument();
    expect(authApi.register).not.toHaveBeenCalled();
  });
});
