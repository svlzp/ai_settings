'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import LoginForm, { type LoginFormValues } from '@/components/LoginForm';

export default function LoginPage() {
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleSubmit(values: LoginFormValues) {
    setError('');
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: values.email, password: values.password }),
    });

    if (res.ok) {
      router.push('/');
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error ?? 'Ошибка входа');
    }
  }

  return <LoginForm onSubmit={handleSubmit} error={error} />;
}
