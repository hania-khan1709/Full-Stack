import { useState } from 'react';

export default function SignupForm({ onSignupSuccess, onGoToLogin }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setAlert(null);

    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName, lastName, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not create account.');

      setAlert({ type: 'success', text: 'Account created! Redirecting to login...' });
      setTimeout(() => onSignupSuccess(), 700);
    } catch (err) {
      setAlert({ type: 'danger', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container my-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm p-4 bg-white">
            <h3 className="fw-bold text-center mb-1">Create Account</h3>
            <p className="text-muted text-center small mb-4">
              Join our store community today
            </p>

            {alert && <div className={`alert alert-${alert.type}`}>{alert.text}</div>}

            <form onSubmit={handleSubmit}>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label">First Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Adina"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Last Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Khan"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="name@example.com"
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
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-brown w-100 py-2 mt-2"
                disabled={submitting}
              >
                {submitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <hr className="my-4" />
            <p className="text-center small text-muted mb-0">
              Already registered?{' '}
              <button
                type="button"
                className="btn btn-link p-0 fw-bold text-sage text-decoration-none"
                onClick={onGoToLogin}
              >
                Login here
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
