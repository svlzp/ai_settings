'use client';

import { useForm } from 'react-hook-form';
import TextInput from './ui/TextInput';
import Banner from './ui/Banner';
import Button from './ui/Button';

export interface LoginFormValues {
  email: string;
  password: string;
}

interface LoginFormProps {
  onSubmit: (values: LoginFormValues) => Promise<void>;
  error?: string;
}

export default function LoginForm({ onSubmit, error }: LoginFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>();

  return (
    <div className="min-h-screen bg-[#0f1117] flex items-center justify-center px-4">
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">⚙</div>
          <h1 className="text-xl font-bold text-cyan-400">CNC AI</h1>
          <p className="text-gray-500 text-sm mt-1">Войдите через учётку Open WebUI</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <TextInput
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="user@example.com"
            error={errors.email?.message}
            {...register('email', { required: 'Введите email' })}
          />

          <TextInput
            label="Пароль"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password', { required: 'Введите пароль' })}
          />

          {error && <Banner variant="error" className="p-2">{error}</Banner>}

          <Button type="submit" variant="primary" size="md" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Проверяю...' : 'Войти'}
          </Button>
        </form>

        <p className="text-gray-600 text-xs text-center mt-4">
          Нужна роль <span className="text-gray-500">admin</span> в Open WebUI
        </p>
      </div>
    </div>
  );
}
