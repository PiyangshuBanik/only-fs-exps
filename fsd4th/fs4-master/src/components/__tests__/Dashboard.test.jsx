import React from 'react';
import { render } from '@testing-library/react';
import Dashboard from '../Dashboard';

// ─────────────────────────────────────────────────────────────────────────────
// Snapshot Tests: Dashboard component
// Tests all four status states: loading, empty, error, loaded.
// On first run, Jest creates the snapshots. On subsequent runs, it compares
// against stored snapshots so any unexpected UI regressions fail the test.
// ─────────────────────────────────────────────────────────────────────────────

// Sample data used for the "loaded" state test
const SAMPLE_DATA = [
  { id: 1, title: 'Total Users',   value: '1,204' },
  { id: 2, title: 'Revenue (MTD)', value: '$48,320' },
  { id: 3, title: 'Active Sessions', value: '87' },
];

describe('Dashboard Component — Snapshot Tests', () => {
  // ── State 1: Loading ─────────────────────────────────────────────────────
  test('matches snapshot for the loading state', () => {
    const { asFragment } = render(<Dashboard status="loading" />);
    expect(asFragment()).toMatchSnapshot();
  });

  // ── State 2: Empty ───────────────────────────────────────────────────────
  test('matches snapshot for the empty state (no data)', () => {
    const { asFragment } = render(<Dashboard status="empty" data={[]} />);
    expect(asFragment()).toMatchSnapshot();
  });

  // ── State 3: Error ───────────────────────────────────────────────────────
  test('matches snapshot for the error state with an error message', () => {
    const { asFragment } = render(
      <Dashboard status="error" error="Failed to fetch dashboard data." />
    );
    expect(asFragment()).toMatchSnapshot();
  });

  // ── State 4: Loaded with data ────────────────────────────────────────────
  test('matches snapshot for the loaded state with sample data', () => {
    const { asFragment } = render(
      <Dashboard status="loaded" data={SAMPLE_DATA} />
    );
    expect(asFragment()).toMatchSnapshot();
  });

  // ── Edge case: loaded status but empty array falls back to empty UI ───────
  test('matches snapshot when status is "loaded" but data array is empty', () => {
    const { asFragment } = render(<Dashboard status="loaded" data={[]} />);
    expect(asFragment()).toMatchSnapshot();
  });
});
