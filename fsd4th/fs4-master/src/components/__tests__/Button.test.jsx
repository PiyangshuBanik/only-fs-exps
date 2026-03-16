import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Button from '../Button';

// ─────────────────────────────────────────────────────────────────────────────
// Unit Tests: Button component
// Tests that Button renders the correct label and fires the onClick handler.
// ─────────────────────────────────────────────────────────────────────────────

describe('Button Component', () => {
  // ── Test 1: Renders the correct label text ──────────────────────────────
  test('renders the correct label text', () => {
    render(<Button label="Click Me" />);

    // Query the button by its accessible role and check the text
    const buttonElement = screen.getByRole('button', { name: /click me/i });
    expect(buttonElement).toBeInTheDocument();
    expect(buttonElement).toHaveTextContent('Click Me');
  });

  // ── Test 2: Calls onClick handler when clicked ──────────────────────────
  test('calls the onClick handler exactly once when clicked', async () => {
    // Create a Jest mock function to record calls
    const handleClick = jest.fn();
    render(<Button label="Submit" onClick={handleClick} />);

    const buttonElement = screen.getByRole('button', { name: /submit/i });

    // Simulate a real user click via userEvent
    await userEvent.click(buttonElement);

    // Assert the handler was called exactly once
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  // ── Test 3: Does NOT call onClick when disabled ─────────────────────────
  test('does not call onClick when the button is disabled', async () => {
    const handleClick = jest.fn();
    render(<Button label="Disabled Btn" onClick={handleClick} disabled />);

    const buttonElement = screen.getByRole('button', { name: /disabled btn/i });
    expect(buttonElement).toBeDisabled();

    // Clicking a disabled button should not fire the handler
    await userEvent.click(buttonElement);
    expect(handleClick).not.toHaveBeenCalled();
  });

  // ── Test 4: Renders with the correct default type ───────────────────────
  test('has default type of "button" to prevent accidental form submission', () => {
    render(<Button label="Default Type" />);
    const buttonElement = screen.getByRole('button', { name: /default type/i });
    expect(buttonElement).toHaveAttribute('type', 'button');
  });
});
