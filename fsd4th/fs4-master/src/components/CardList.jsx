import React from 'react';

/**
 * A single Card sub-component.
 */
function Card({ title, description, tag }) {
  return (
    <div className="card" data-testid="card">
      <div className="card-header">
        <h3 className="card-title" data-testid="card-title">{title}</h3>
        {tag && <span className="card-tag" data-testid="card-tag">{tag}</span>}
      </div>
      <p className="card-description" data-testid="card-description">{description}</p>
    </div>
  );
}

/**
 * CardList component that renders a collection of Card items.
 *
 * @param {Array} cards - Array of { id, title, description, tag } objects.
 */
function CardList({ cards = [] }) {
  if (cards.length === 0) {
    return (
      <div className="cardlist-empty" data-testid="cardlist-empty">
        <p>No cards to display.</p>
      </div>
    );
  }

  return (
    <div className="cardlist" data-testid="cardlist">
      {cards.map((card) => (
        <Card
          key={card.id}
          title={card.title}
          description={card.description}
          tag={card.tag}
        />
      ))}
    </div>
  );
}

export default CardList;
