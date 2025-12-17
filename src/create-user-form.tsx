import type { CSSProperties, Dispatch, FormEvent, SetStateAction } from 'react';
import { useMemo, useState } from 'react';

interface CreateUserFormProps {
  setUserWasCreated: Dispatch<SetStateAction<boolean>>;
}

type PasswordRule = {
  message: string;
  isValid: boolean;
};

const API_BASE = import.meta.env.VITE_API_BASE;
const API_TOKEN = import.meta.env.VITE_API_TOKEN;

function CreateUserForm({ setUserWasCreated }: CreateUserFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordRules = useMemo<PasswordRule[]>(
    () => [
      {
        message: 'Password must be at least 10 characters long',
        isValid: password.length >= 10,
      },
      {
        message: 'Password must be at most 24 characters long',
        isValid: password.length <= 24,
      },
      {
        message: 'Password cannot contain spaces',
        isValid: !password.includes(' '),
      },
      {
        message: 'Password must contain at least one number',
        isValid: /[0-9]/.test(password),
      },
      {
        message: 'Password must contain at least one uppercase letter',
        isValid: /[A-Z]/.test(password),
      },
      {
        message: 'Password must contain at least one lowercase letter',
        isValid: /[a-z]/.test(password),
      },
    ],
    [password],
  );

  const failingRules = passwordRules.filter((rule) => !rule.isValid);
  const isPasswordValid = failingRules.length === 0;
  const canSubmit = username.trim() !== '' && isPasswordValid && !isSubmitting;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit) return;

    setIsSubmitting(true);
    setApiError(null);

    try {
      const res = await fetch(`${API_BASE}/challenge-signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${API_TOKEN}`,
        },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) return setUserWasCreated(true);
      if ([401, 403].includes(res.status))
        setApiError('Not authenticated to access this resource.');
      else if (res.status === 400)
        setApiError(
          'Sorry, the entered password is not allowed, please try a different one.',
        );
      else setApiError('Something went wrong, please try again.');
    } catch {
      setApiError('Something went wrong, please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    setApiError(null);
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setApiError(null);
  };

  return (
    <div style={formWrapper}>
      <form style={form} onSubmit={handleSubmit}>
        <label htmlFor="username" style={formLabel}>
          Username
        </label>
        <input
          id="username"
          name="username"
          type="text"
          style={formInput}
          value={username}
          onChange={(e) => handleUsernameChange(e.target.value)}
        />

        <label htmlFor="password" style={formLabel}>
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          style={formInput}
          value={password}
          onChange={(e) => handlePasswordChange(e.target.value)}
          aria-invalid={password.length > 0 && !isPasswordValid}
        />

        {failingRules.length > 0 && (
          <ul>
            {failingRules.map((rule) => (
              <li key={rule.message}>
                {password.length > 0 && <span aria-hidden="true">❌</span>}{' '}
                {rule.message}
              </li>
            ))}
          </ul>
        )}

        {apiError && <p>{apiError}</p>}

        <button type="submit" style={formButton} disabled={!canSubmit}>
          Create User
        </button>
      </form>
    </div>
  );
}

export { CreateUserForm };

const formWrapper: CSSProperties = {
  maxWidth: '500px',
  width: '80%',
  backgroundColor: '#efeef5',
  padding: '24px',
  borderRadius: '8px',
};

const form: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

const formLabel: CSSProperties = {
  fontWeight: 700,
};

const formInput: CSSProperties = {
  outline: 'none',
  padding: '8px 16px',
  height: '40px',
  fontSize: '14px',
  backgroundColor: '#f8f7fa',
  border: '1px solid rgba(0, 0, 0, 0.12)',
  borderRadius: '4px',
};

const formButton: CSSProperties = {
  outline: 'none',
  borderRadius: '4px',
  border: '1px solid rgba(0, 0, 0, 0.12)',
  backgroundColor: '#7135d2',
  color: 'white',
  fontSize: '16px',
  fontWeight: 500,
  height: '40px',
  padding: '0 8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: '8px',
  alignSelf: 'flex-end',
  cursor: 'pointer',
};
