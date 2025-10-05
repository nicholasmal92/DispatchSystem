import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./LoginPage.css";

type LocationState = {
  from?: { pathname?: string };
};

export default function LoginPage() {
  const { login, error, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | undefined;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setLocalError(null);
    try {
      await login(email, password);
      const next = state?.from?.pathname ?? "/";
      navigate(next, { replace: true });
    } catch {
      setLocalError("Could not sign in with those credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const composedError = localError ?? error;

  return (
    <div className="login-shell">
      <div className="login-card">
        <header className="login-header">
          <span className="login-brand">TowingApp</span>
          <h1>Log in to the console</h1>
          <p>Use the credentials issued for dispatcher, admin, or driver access.</p>
        </header>
        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            placeholder="you@boxhilltowing.com"
            value={email}
            onChange={event => {
              clearError();
              setEmail(event.target.value);
            }}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="********"
            value={password}
            onChange={event => {
              clearError();
              setPassword(event.target.value);
            }}
            required
          />

          {composedError ? <div className="login-error">{composedError}</div> : null}

          <button className="button button-primary login-submit" type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <footer className="login-footer">
          <p>
            Demo accounts:
            <br />
            Dispatcher - ops@boxhilltowing.com / dispatch123
            <br />
            Admin - owner@boxhilltowing.com / admin123
            <br />
            Driver - driver@boxhilltowing.com / driver123
          </p>
        </footer>
      </div>
    </div>
  );
}
