import React from 'react';

const StatusBadge = ({ status }) => {
  const normalized = (status || 'Pending').toLowerCase().replace(/\s+/g, '-');
  return <span className={`status-badge status-${normalized}`}>{status}</span>;
};

export default StatusBadge;
