import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { authApi, readingsApi, reportsApi } from '../services/api';
import { getTodayDateString, shiftDateString } from '../utils/glucose';

vi.mock('../services/api', () => ({
  default: {},
  authApi: {
    register: vi.fn(),
    login: vi.fn(),
    logout: vi.fn().mockResolvedValue({ message: 'Logged out' }),
    getMe: vi.fn(),
  },
  readingsApi: {
    list: vi.fn().mockResolvedValue({ readings: [], stats: {} }),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
  reportsApi: {
    daily: vi.fn(),
    monthToDate: vi.fn(),
    monthly: vi.fn(),
  },
}));

const today = getTodayDateString();

function seedAuthenticatedSession() {
  localStorage.setItem('sweety_token', 'valid-token');
  localStorage.setItem(
    'sweety_user',
    JSON.stringify({ id: 'u1', name: 'Sweety Demo', email: 'demo@sweety.app' })
  );
  authApi.getMe.mockResolvedValue({
    user: { id: 'u1', name: 'Sweety Demo', email: 'demo@sweety.app' },
  });
}

describe('Sweety Dashboard, Validation & Reports', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    seedAuthenticatedSession();
  });

  it('renders friendly empty states across daily, month-to-date, and previous month reports', async () => {
    reportsApi.daily.mockResolvedValue({
      date: today,
      highest: null,
      lowest: null,
      average: null,
      count: 0,
      readings: [],
      empty: true,
    });
    reportsApi.monthToDate.mockResolvedValue({
      startDate: `${today.slice(0, 7)}-01`,
      endDate: today,
      highest: null,
      lowest: null,
      average: null,
      count: 0,
      series: [],
      readings: [],
      empty: true,
    });
    reportsApi.monthly.mockResolvedValue({
      label: 'November 2026',
      highest: null,
      lowest: null,
      average: null,
      count: 0,
      series: [],
      readings: [],
      empty: true,
    });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText(/no readings logged for this day yet/i)).toBeInTheDocument();
    expect(await screen.findAllByText(/nothing to summarize yet/i)).toHaveLength(3);
  });

  it('validates required, whole number, 40-600 range, future dates, and duplicate slots', async () => {
    const user = userEvent.setup();
    reportsApi.daily.mockResolvedValue({
      date: today,
      highest: 120,
      lowest: 120,
      average: 120,
      count: 1,
      readings: [
        {
          id: 'r1',
          value: 120,
          slot: 'MORNING_FASTING',
          slotLabel: 'Morning (fasting)',
          readingDate: today,
          notes: 'Fasting check',
        },
      ],
      empty: false,
    });
    reportsApi.monthToDate.mockResolvedValue({
      startDate: `${today.slice(0, 7)}-01`,
      endDate: today,
      highest: 120,
      lowest: 120,
      average: 120,
      count: 1,
      series: [],
      readings: [],
      empty: false,
    });
    reportsApi.monthly.mockResolvedValue({
      label: 'November 2026',
      highest: 140,
      lowest: 90,
      average: 115,
      count: 4,
      series: [],
      readings: [],
      empty: false,
    });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    const submitBtn = await screen.findByRole('button', { name: /add reading/i });
    const valueInput = screen.getByLabelText(/glucose level/i);
    const slotSelect = screen.getByLabelText(/meal slot/i);
    const dateInput = screen.getByLabelText(/reading date/i);

    // 1. Missing value
    await user.click(submitBtn);
    expect(await screen.findByText('Glucose value is required.')).toBeInTheDocument();

    // 2. Decimal value
    await user.type(valueInput, '115.5');
    await user.click(submitBtn);
    expect(await screen.findByText('Glucose value must be a whole number.')).toBeInTheDocument();

    // 3. Below 40
    await user.clear(valueInput);
    await user.type(valueInput, '35');
    await user.click(submitBtn);
    expect(await screen.findByText('Glucose value must be at least 40 mg/dl.')).toBeInTheDocument();

    // 4. Above 600
    await user.clear(valueInput);
    await user.type(valueInput, '650');
    await user.click(submitBtn);
    expect(await screen.findByText('Glucose value cannot exceed 600 mg/dl.')).toBeInTheDocument();

    // 5. Future date
    await user.clear(valueInput);
    await user.type(valueInput, '110');
    await user.clear(dateInput);
    await user.type(dateInput, shiftDateString(today, 2));
    await user.click(submitBtn);
    expect(await screen.findByText('Future dates are not allowed.')).toBeInTheDocument();

    // 6. Duplicate slot on today
    await user.clear(dateInput);
    await user.type(dateInput, today);
    await user.selectOptions(slotSelect, 'MORNING_FASTING');
    await user.click(submitBtn);
    expect(
      await screen.findByText('A reading for this slot already exists on the selected date.')
    ).toBeInTheDocument();

    // 7. Valid submission on open slot
    await user.selectOptions(slotSelect, 'AFTER_BREAKFAST');
    readingsApi.create.mockResolvedValueOnce({
      reading: {
        id: 'r2',
        value: 110,
        slot: 'AFTER_BREAKFAST',
        slotLabel: 'After breakfast',
        readingDate: today,
      },
    });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(readingsApi.create).toHaveBeenCalledWith({
        value: 110,
        slot: 'AFTER_BREAKFAST',
        readingDate: today,
        notes: null,
      });
    });
  });

  it('supports deleting a reading via confirmation modal', async () => {
    const user = userEvent.setup();
    reportsApi.daily.mockResolvedValue({
      date: today,
      highest: 122,
      lowest: 122,
      average: 122,
      count: 1,
      readings: [
        {
          id: 'r1',
          value: 122,
          slot: 'MORNING_FASTING',
          slotLabel: 'Morning (fasting)',
          readingDate: today,
          notes: null,
        },
      ],
      empty: false,
    });
    reportsApi.monthToDate.mockResolvedValue({ count: 1, highest: 122, lowest: 122, average: 122, series: [], readings: [] });
    reportsApi.monthly.mockResolvedValue({ label: 'November 2026', count: 0, highest: null, lowest: null, average: null, series: [], readings: [] });
    readingsApi.remove.mockResolvedValueOnce({ message: 'Reading deleted successfully.' });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    const deleteBtn = await screen.findByRole('button', {
      name: /delete morning \(fasting\) reading/i,
    });
    await user.click(deleteBtn);

    expect(await screen.findByText(/delete reading\?/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(readingsApi.remove).toHaveBeenCalledWith('r1');
    });
  });
});
