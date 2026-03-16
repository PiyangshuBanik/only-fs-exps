import React from 'react';

/**
 * A reusable Button component.
 * @param {string}   label   - The visible text label on the button.
 * @param {function} onClick - Callback fired when the button is clicked.
 * @param {string}   type    - HTML button type (default: "button").
 * @param {boolean}  disabled - Whether the button is disabled.
 */
function Button({ label, onClick, type = 'button', disabled = false }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="btn"
      data-testid="button"
    >
      {label}
    </button>
  );
}

export default Button;
