import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginForm from '../LoginForm';

// ─────────────────────────────────────────────────────────────────────────────
// Form Tests: LoginForm component
// Covers: filling inputs, triggering submit, validation errors, success message.
// ─────────────────────────────────────────────────────────────────────────────

describe('LoginForm Component', () => {
  // Helper: render the form and return the key elements for brevity
  const setup = () => {
    render(<LoginForm />);
    return {
      emailInput:    screen.getByLabelText(/email/i),
      passwordInput: screen.getByLabelText(/password/i),
      submitButton:  screen.getByTestId('submit-button'),
    };
  };

  // ── Test 1: Shows validation errors when form is submitted empty ─────────
  test('displays validation errors for both fields when submitted empty', async () => {
    const { submitButton } = setup();

    // Click submit without filling anything in
    await userEvent.click(submitButton);

    // Both error messages should appear
    expect(await screen.findByTestId('email-error')).toHaveTextContent(
      'Email is required.'
    );
    expect(screen.getByTestId('password-error')).toHaveTextContent(
      'Password is required.'
    );
  });

  // ── Test 2: Shows email format error for an invalid email ────────────────
  test('displays an email-format error when the email is malformed', async () => {
    const { emailInput, passwordInput, submitButton } = setup();

    // Type an invalid email but a valid password
    await userEvent.type(emailInput, 'not-an-email');
    await userEvent.type(passwordInput, 'validpassword');
    await userEvent.click(submitButton);

    expect(await screen.findByTestId('email-error')).toHaveTextContent(
      'Please enter a valid email address.'
    );
    // No password error should appear
    expect(screen.queryByTestId('password-error')).not.toBeInTheDocument();
  });

  // ── Test 3: Shows password length error ──────────────────────────────────
  test('displays a password-length error when password has fewer than 6 characters', async () => {
    const { emailInput, passwordInput, submitButton } = setup();

    await userEvent.type(emailInput, 'user@example.com');
    await userEvent.type(passwordInput, 'abc');  // Only 3 characters
    await userEvent.click(submitButton);

    expect(await screen.findByTestId('password-error')).toHaveTextContent(
      'Password must be at least 6 characters.'
    );
    // No email error should appear
    expect(screen.queryByTestId('email-error')).not.toBeInTheDocument();
  });

  // ── Test 4: Shows success message on valid submission ────────────────────
  test('displays a success message when the form is submitted with valid credentials', async () => {
    const { emailInput, passwordInput, submitButton } = setup();

    // Fill in valid values
    await userEvent.type(emailInput, 'user@example.com');
    await userEvent.type(passwordInput, 'securepassword');
    await userEvent.click(submitButton);

    // Success banner should appear
    const successMsg = await screen.findByTestId('success-message');
    expect(successMsg).toBeInTheDocument();
    expect(successMsg).toHaveTextContent('Login successful!');

    // No error messages should be visible
    expect(screen.queryByTestId('email-error')).not.toBeInTheDocument();
    expect(screen.queryByTestId('password-error')).not.toBeInTheDocument();
  });

  // ── Test 5: Clears errors after a failed then successful submission ───────
  test('clears validation errors when a previously-invalid form is corrected and resubmitted', async () => {
    const { emailInput, passwordInput, submitButton } = setup();

    // First submission — empty form, produces errors
    await userEvent.click(submitButton);
    expect(await screen.findByTestId('email-error')).toBeInTheDocument();

    // Fill in the fields correctly
    await userEvent.type(emailInput, 'jane@example.com');
    await userEvent.type(passwordInput, 'password123');
    await userEvent.click(submitButton);

    // Errors should be gone and success should appear
    expect(screen.queryByTestId('email-error')).not.toBeInTheDocument();
    expect(screen.queryByTestId('password-error')).not.toBeInTheDocument();
    expect(await screen.findByTestId('success-message')).toBeInTheDocument();
  });
});
