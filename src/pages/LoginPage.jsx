import { useState } from 'react';
import { canEnterPda } from '../access';
import { keepSession, login, logout } from '../services/authService';

export default function LoginPage({ onEnter }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setPending(true);
    try {
      const data = await login(email.trim(), password);
      if (!canEnterPda(data.role)) {
        keepSession(data);
        await logout();
        setError('Esta conta é da estação. O PDA é da sala.');
        return;
      }
      keepSession(data);
      onEnter(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível entrar.');
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center px-5 py-10">
      <p className="text-sm font-semibold text-primary-600">EatApp</p>
      <h1 className="mt-1 text-2xl font-semibold">PDA da sala</h1>
      <p className="mt-2 text-sm text-gray-500">Entra com a conta do restaurante.</p>
      <form className="mt-8 space-y-4" onSubmit={submit}>
        <label className="block text-sm font-medium">
          E-mail ou utilizador
          <input
            className="mt-1 min-h-11 w-full rounded-xl border border-gray-200 bg-white px-3"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-medium">
          Senha
          <input
            className="mt-1 min-h-11 w-full rounded-xl border border-gray-200 bg-white px-3"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          className="min-h-11 w-full rounded-xl bg-primary-500 text-sm font-semibold text-white disabled:opacity-60"
          disabled={pending}
        >
          {pending ? 'A entrar…' : 'Entrar'}
        </button>
      </form>
    </main>
  );
}
