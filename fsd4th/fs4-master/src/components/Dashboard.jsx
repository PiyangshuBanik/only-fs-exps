import React from 'react';

/**
 * Dashboard component that renders different UI based on `status` prop.
 *
 * @param {"loading"|"empty"|"error"|"loaded"} status - Current data status.
 * @param {Array}  data    - Array of data items (used when status === "loaded").
 * @param {string} error   - Error message string (used when status === "error").
 */
function Dashboard({ status, data = [], error = '' }) {
  if (status === 'loading') {
    return (
      <div data-testid="dashboard-loading" className="dashboard dashboard--loading">
        <div className="spinner" aria-label="Loading" />
        <p>Loading dashboard data&hellip;</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div data-testid="dashboard-error" className="dashboard dashboard--error" role="alert">
        <h2>Something went wrong</h2>
        <p className="error-text">{error || 'An unexpected error occurred.'}</p>
        <button data-testid="retry-button">Retry</button>
      </div>
    );
  }

  if (status === 'empty' || data.length === 0) {
    return (
      <div data-testid="dashboard-empty" className="dashboard dashboard--empty">
        <h2>No Data Available</h2>
        <p>There are no items to display right now. Check back later!</p>
      </div>
    );
  }

  // status === 'loaded' with data
  return (
    <div data-testid="dashboard-loaded" className="dashboard dashboard--loaded">
      <h2>Dashboard</h2>
      <ul className="dashboard-list" data-testid="dashboard-list">
        {data.map((item) => (
          <li key={item.id} data-testid={`dashboard-item-${item.id}`} className="dashboard-item">
            <strong>{item.title}</strong>
            {item.value !== undefined && (
              <span className="dashboard-value">{item.value}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Dashboard;
