import { screen, waitFor } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { api } from '@/shared/api/client';
import { tokenStorage } from '@/shared/lib/token-storage';
import { errorBody } from '@/test/fakeAdapter';
import { authResponse, renderAuth, serveApi } from '../test/authTestUtils';
import { RegisterForm } from './RegisterForm';

const originalAdapter = api.defaults.adapter;
afterEach(() => {
  api.defaults.adapter = originalAdapter;
  tokenStorage.clear();
});

const field = (label: string) => screen.getByLabelText(label, { exact: true });
const submit = () => screen.getByRole('button', { name: 'إنشاء حساب' });

async function fillValidForm(user: UserEvent) {
  await user.type(field('الاسم الكامل'), 'سامر حداد');
  await user.type(field('البريد الإلكتروني'), 'samer@example.com');
  await user.type(field('رقم الهاتف'), '991234567');
  await user.type(field('كلمة المرور'), 'Member123');
  await user.type(field('تأكيد كلمة المرور'), 'Member123');
}

describe('RegisterForm', () => {
  it('shows an error under every empty field, focuses the first and sends nothing', async () => {
    const calls = serveApi({ status: 201, data: authResponse });
    const { user } = renderAuth(<RegisterForm />);

    await user.click(submit());

    await waitFor(() => expect(field('الاسم الكامل')).toHaveAttribute('aria-invalid', 'true'));
    for (const label of ['البريد الإلكتروني', 'رقم الهاتف', 'كلمة المرور']) {
      expect(field(label)).toHaveAttribute('aria-invalid', 'true');
    }
    expect(field('الاسم الكامل')).toHaveFocus();
    expect(calls).toHaveLength(0);
  });

  it('flags a confirmation that differs from the password', async () => {
    const { user } = renderAuth(<RegisterForm />);

    await user.type(field('كلمة المرور'), 'Member123');
    await user.type(field('تأكيد كلمة المرور'), 'Member124');

    await waitFor(() => expect(field('تأكيد كلمة المرور')).toHaveAttribute('aria-invalid', 'true'));
  });

  it('sends the form and starts the session', async () => {
    const calls = serveApi({ status: 201, data: authResponse });
    const { user } = renderAuth(<RegisterForm />);

    await fillValidForm(user);
    await user.click(submit());

    await waitFor(() => expect(tokenStorage.get()).toBe('access-1'));
    expect(calls[0]?.url).toBe('/auth/register');
    expect(JSON.parse(String(calls[0]?.data))).toMatchObject({
      fullName: 'سامر حداد',
      email: 'samer@example.com',
      phone: '+963991234567',
    });
  });

  it('puts EMAIL_TAKEN under the email field', async () => {
    serveApi({ status: 409, data: errorBody('EMAIL_TAKEN', 'Email already registered') });
    const { user } = renderAuth(<RegisterForm />);

    await fillValidForm(user);
    await user.click(submit());

    await waitFor(() => expect(field('البريد الإلكتروني')).toHaveAttribute('aria-invalid', 'true'));
    expect(field('البريد الإلكتروني')).toHaveFocus();
    expect(field('الاسم الكامل')).not.toHaveAttribute('aria-invalid');
    expect(tokenStorage.get()).toBeNull();
  });
});
