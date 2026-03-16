import React from 'react';

/**
 * A simple page Header component.
 * @param {string} title    - Main heading text.
 * @param {string} subtitle - Optional subtitle below the heading.
 */
function Header({ title, subtitle }) {
  return (
    <header className="header" data-testid="header">
      <h1 data-testid="header-title">{title}</h1>
      {subtitle && (
        <p data-testid="header-subtitle" className="subtitle">
          {subtitle}
        </p>
      )}
    </header>
  );
}

export default Header;
