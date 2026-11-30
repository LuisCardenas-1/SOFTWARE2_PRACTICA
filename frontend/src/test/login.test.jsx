import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import App from '../App.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';

it('invita a crear una cuenta desde el inicio de sesión', async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter
      initialEntries={['/login']}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );

  expect(screen.queryByText(/cuentas demo/i)).not.toBeInTheDocument();
  expect(screen.getByText(/regístrate con tu correo institucional/i)).toBeInTheDocument();

  await user.click(screen.getByRole('link', { name: 'Crear una cuenta' }));

  expect(await screen.findByRole('textbox', { name: 'Correo institucional' })).toBeInTheDocument();
});
