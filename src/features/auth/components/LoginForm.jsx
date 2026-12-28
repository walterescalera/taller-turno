import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';
import styles from './LoginForm.module.css';

const schema = z.object({
  email: z.string().trim().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
  rememberMe: z.boolean().optional(),
});

export function LoginForm({
  onSuccess,
  onForgotPassword,
  onRegister,
  onOAuthLogin,
}) {
  const { login } = useAuth();
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      const session = await login(data);
      onSuccess?.(session);
    } catch (err) {
      setServerError(err?.message ?? 'No se pudo iniciar sesión.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={styles.form} noValidate>
      <div className={styles.fieldGroup}>
        <label className={styles.label} htmlFor="email">
          Email/Usuario
        </label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          placeholder="ejemplo@correo.com"
          className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
          {...register('email')}
        />
        {errors.email && (
          <span className={styles.errorText} role="alert">
            {errors.email.message}
          </span>
        )}
      </div>

      <div className={styles.fieldGroup}>
        <label className={styles.label} htmlFor="password">
          Contraseña
        </label>
        <div className={styles.passwordWrap}>
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••"
            className={`${styles.input} ${styles.inputWithToggle} ${
              errors.password ? styles.inputError : ''
            }`}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className={styles.toggleBtn}
          >
            {showPassword ? 'Ocultar' : 'Ver'}
          </button>
        </div>
        {errors.password && (
          <span className={styles.errorText} role="alert">
            {errors.password.message}
          </span>
        )}
      </div>

      <div className={styles.optionsRow}>
        <label className={styles.checkboxLabel}>
          <input type="checkbox" {...register('rememberMe')} />
          <span>Recordar sesión</span>
        </label>
        <button
          type="button"
          onClick={onForgotPassword}
          className={styles.linkBtn}
        >
          ¡Olvidé mi contraseña!
        </button>
      </div>

      {serverError && (
        <p className={styles.errorText} role="alert">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className={styles.submitBtn}
      >
        {isSubmitting ? 'INGRESANDO...' : 'INGRESAR →'}
      </button>

      <div className={styles.dividerRow}>
        <div className={styles.dividerLine} />
        <span className={styles.dividerText}>o ingresar con</span>
        <div className={styles.dividerLine} />
      </div>

      <div className={styles.socialGrid}>
        <button
          type="button"
          onClick={() => onOAuthLogin?.('google')}
          className={styles.socialBtn}
        >
          G
        </button>
        <button
          type="button"
          onClick={() => onOAuthLogin?.('apple')}
          className={styles.socialBtn}
        >
          Apple
        </button>
      </div>

      <p className={styles.footerText}>
        ¿No tienes una cuenta?{' '}
        <button
          type="button"
          onClick={onRegister}
          className={styles.footerLink}
        >
          Regístrate aquí
        </button>
      </p>
    </form>
  );
}

export default LoginForm;