import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { HomePage } from '../../features/home/pages/HomePage';
import { usePreferencesStore } from '../store/preferencesStore';
import { AppLayout } from './AppLayout';

const PREFERENCES_STORAGE_KEY = 'financetracker.preferences';

function renderApp() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<HomePage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('LanguageSwitcher', () => {
  it('updates visible texts, document language and persisted preference when switching to en-GB', async () => {
    const user = userEvent.setup();
    renderApp();

    const select = screen.getByRole('combobox', { name: 'Idioma' });
    expect(select).toHaveValue('es');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Bienvenido a FinanceTracker' }),
    ).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('es');

    await user.selectOptions(select, 'en-GB');

    await waitFor(() => {
      expect(screen.getByRole('combobox', { name: 'Language' })).toHaveValue('en-GB');
    });
    expect(
      screen.getByRole('heading', { level: 1, name: 'Welcome to FinanceTracker' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Primary navigation' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en-GB');
    expect(usePreferencesStore.getState().language).toBe('en-GB');

    const persisted = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    expect(persisted).not.toBeNull();
    const parsed = JSON.parse(persisted ?? '{}') as { state?: { language?: string } };
    expect(parsed.state?.language).toBe('en-GB');
  });
});
