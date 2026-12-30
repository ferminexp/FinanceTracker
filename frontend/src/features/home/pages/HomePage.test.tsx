import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { changeLanguage } from '../../../i18n/config';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  it('renders Spanish title and messages by default', () => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Bienvenido a FinanceTracker' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Gestiona tus finanzas personales y los gastos compartidos/),
    ).toBeInTheDocument();
    expect(screen.getByText(/La aplicación está en construcción/)).toBeInTheDocument();
  });

  it('renders English translation when the active language is en-GB', async () => {
    await changeLanguage('en-GB');

    render(<HomePage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Welcome to FinanceTracker' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Manage your personal finances and shared expenses/),
    ).toBeInTheDocument();
    expect(screen.getByText(/The application is under construction/)).toBeInTheDocument();
  });
});
