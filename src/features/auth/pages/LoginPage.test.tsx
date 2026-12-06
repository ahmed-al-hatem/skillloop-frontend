import { screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { api } from '@/shared/api/client';
import { tokenStorage } from '@/shared/lib/token-storage';
import { errorBody } from '@/test/fakeAdapter';
import { meQueryKey } from '../api/auth.queries';
import { authResponse, renderAuth, serveApi } from '../test/authTestUtils';
import { LoginPage } from './LoginPage';

const originalAdapter = api.defaults.adapter;
afterEach(() => {
  api.defaults.adapter = originalAdapter;
  tokenStorage.clear();
});

const email = () => screen.getByLabelText('البريد الإلكتروني');
const password = () => screen.getByLabelText('كلمة المرور');
const submit = () => screen.getByRole('button', { name: 'تسجيل الدخول' });

describe('LoginPage', () => {
  it('shows an error under each empty field, focuses the first and sends nothing', async () => {
    const calls = serveApi({ status: 200, data: authResponse });
    const { user } = renderAuth(<LoginPage />);

    await user.click(submit());

    expect(await screen.findByText('أدخل كلمة المرور')).toBeInTheDocument();
    expect(email()).toHaveAttribute('aria-invalid', 'true');
    expect(password()).toHaveAttribute('aria-invalid', 'true');
    expect(email()).toHaveFocus();
    expect(calls).toHaveLength(0);
  });

  it('starts the session on success', async () => {
    const calls = serveApi({ status: 200, data: authResponse });
    const { user, client } = renderAuth(<LoginPage />);

    await user.type(email(), 'member@skillloop.test');
    await user.type(password(), 'Member123');
    await user.click(submit());

    await waitFor(() => expect(tokenStorage.get()).toBe('access-1'));
    expect(tokenStorage.getRefresh()).toBe('refresh-1');
    expect(client.getQueryData(meQueryKey)).toEqual(authResponse.user);
    expect(calls[0]?.url).toBe('/auth/login');
    expect(JSON.parse(String(calls[0]?.data))).toEqual({
      email: 'member@skillloop.test',
      password: 'Member123',
    });
  });

  it('shows wrong credentials in an alert and clears the password', async () => {
    serveApi({ status: 401, data: errorBody('INVALID_CREDENTIALS', 'Invalid credentials') });
    const { user } = renderAuth(<LoginPage />);

    await user.type(email(), 'member@skillloop.test');
    await user.type(password(), 'wrong-pass1');
    await user.click(submit());

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(password()).toHaveValue('');
    expect(email()).toHaveValue('member@skillloop.test');
    expect(tokenStorage.get()).toBeNull();
  });

  it('puts server field errors under their field', async () => {
    serveApi({
      status: 422,
      data: errorBody('VALIDATION_ERROR', 'بيانات غير صالحة', [
        { field: 'email', message: 'هذا البريد غير مقبول' },
      ]),
    });
    const { user } = renderAuth(<LoginPage />);

    await user.type(email(), 'member@skillloop.test');
    await user.type(password(), 'Member123');
    await user.click(submit());

    expect(await screen.findByText('هذا البريد غير مقبول')).toBeInTheDocument();
    expect(email()).toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
