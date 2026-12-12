import { useState } from 'react';

export default function LoginForm({ onLoginSuccess, onGoToSignup }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setAlert(null);

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed.');

      onLoginSuccess(data.user, data.accessToken);
    } catch (err) {
      setAlert({ type: 'danger', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container my-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card border-0 shadow-sm p-4 bg-white">
            <h3 className="fw-bold text-center mb-1">Welcome Back</h3>
            <p className="text-muted text-center small mb-4">
              Login to manage your account
            </p>

            {alert && <div className={`alert alert-${alert.type}`}>{alert.text}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="e.g. anna@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-sage w-100 py-2 mt-2"
                disabled={submitting}
              >
                {submitting ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <hr className="my-4" />
            <p className="text-center small text-muted mb-0">
              Don't have an account?{' '}
              <button
                type="button"
                className="btn btn-link p-0 fw-bold text-sage text-decoration-none"
                onClick={onGoToSignup}
              >
                Sign up
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
