import React from 'react';
import { render } from '@testing-library/react';
import CardList from '../CardList';

// ─────────────────────────────────────────────────────────────────────────────
// Snapshot Tests: CardList component
// Covers: empty array (shows empty-state UI) and populated cards array.
// ─────────────────────────────────────────────────────────────────────────────

// Fixture data representing a realistic card list
const CARDS_FIXTURE = [
  {
    id: 1,
    title: 'Getting Started',
    description: 'Learn the basics of using the platform.',
    tag: 'Tutorial',
  },
  {
    id: 2,
    title: 'Advanced Configuration',
    description: 'Deep-dive into settings and customisation options.',
    tag: 'Guide',
  },
  {
    id: 3,
    title: 'API Reference',
    description: 'Full reference for all available API endpoints.',
    tag: 'Reference',
  },
];

describe('CardList Component — Snapshot Tests', () => {
  // ── State 1: No cards (empty array) ─────────────────────────────────────
  test('matches snapshot for an empty cards array (empty-state UI)', () => {
    const { asFragment } = render(<CardList cards={[]} />);
    expect(asFragment()).toMatchSnapshot();
  });

  // ── State 2: Cards with no tag ──────────────────────────────────────────
  test('matches snapshot for cards rendered without a tag property', () => {
    const cardsNoTag = [
      { id: 10, title: 'Card A', description: 'Description for card A.' },
      { id: 11, title: 'Card B', description: 'Description for card B.' },
    ];
    const { asFragment } = render(<CardList cards={cardsNoTag} />);
    expect(asFragment()).toMatchSnapshot();
  });

  // ── State 3: Fully populated cards with all fields ───────────────────────
  test('matches snapshot for a fully populated cards list with tags', () => {
    const { asFragment } = render(<CardList cards={CARDS_FIXTURE} />);
    expect(asFragment()).toMatchSnapshot();
  });

  // ── State 4: Single card ─────────────────────────────────────────────────
  test('matches snapshot for a list containing only a single card', () => {
    const singleCard = [CARDS_FIXTURE[0]];
    const { asFragment } = render(<CardList cards={singleCard} />);
    expect(asFragment()).toMatchSnapshot();
  });
});
