import React from 'react';
import { render, screen } from '@testing-library/react';
import Header from '../Header';

// ─────────────────────────────────────────────────────────────────────────────
// Unit Tests: Header component
// Tests that Header renders the correct title and optional subtitle.
// ─────────────────────────────────────────────────────────────────────────────

describe('Header Component', () => {
  // ── Test 1: Renders the title text inside an <h1> ───────────────────────
  test('renders the title text in an h1 element', () => {
    render(<Header title="My Awesome App" />);

    // The heading should be accessible by role
    const heading = screen.getByRole('heading', { level: 1, name: /my awesome app/i });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveTextContent('My Awesome App');
  });

  // ── Test 2: Renders subtitle when provided ──────────────────────────────
  test('renders the subtitle paragraph when the subtitle prop is provided', () => {
    render(<Header title="Dashboard" subtitle="Welcome to your dashboard" />);

    const subtitle = screen.getByTestId('header-subtitle');
    expect(subtitle).toBeInTheDocument();
    expect(subtitle).toHaveTextContent('Welcome to your dashboard');
  });

  // ── Test 3: Does NOT render subtitle when omitted ───────────────────────
  test('does not render a subtitle element when the subtitle prop is omitted', () => {
    render(<Header title="No Subtitle Here" />);

    // Subtitle element should not be present in the DOM at all
    expect(screen.queryByTestId('header-subtitle')).not.toBeInTheDocument();
  });
});
