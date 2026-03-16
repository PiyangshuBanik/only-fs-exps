import React, { useState } from 'react';

// Email format validation helper
const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/**
 * LoginForm component with client-side validation.
 * Validates:
 *  - Email is not empty and is well-formed
 *  - Password is not empty and at least 6 characters
 * Shows a success message on valid submission.
 */
function LoginForm() {
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [errors, setErrors]       = useState({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (!isValidEmail(email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!password.trim()) {
      newErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitted(false);
    } else {
      setErrors({});
      setSubmitted(true);
    }
  };

  return (
    <div className="form-wrapper" data-testid="login-form-wrapper">
      <h2>Login</h2>

      {submitted && (
        <p className="success-message" data-testid="success-message" role="alert">
          Login successful! Welcome back.
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate data-testid="login-form">
        {/* Email Field */}
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-describedby={errors.email ? 'email-error' : undefined}
            aria-invalid={!!errors.email}
          />
          {errors.email && (
            <span
              id="email-error"
              className="error-message"
              data-testid="email-error"
              role="alert"
            >
              {errors.email}
            </span>
          )}
        </div>

        {/* Password Field */}
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min. 6 characters"
            aria-describedby={errors.password ? 'password-error' : undefined}
            aria-invalid={!!errors.password}
          />
          {errors.password && (
            <span
              id="password-error"
              className="error-message"
              data-testid="password-error"
              role="alert"
            >
              {errors.password}
            </span>
          )}
        </div>

        <button type="submit" data-testid="submit-button">
          Sign In
        </button>
      </form>
    </div>
  );
}

export default LoginForm;
