const getSeverityColor = (severity) => {
  switch (severity) {
    case 'Critical':
      return { text: '#ef4444', bg: '#fee2e2', border: '#fca5a5' }; // red
    case 'High':
      return { text: '#f97316', bg: '#ffedd5', border: '#fed7aa' }; // orange
    case 'Medium':
      return { text: '#eab308', bg: '#fef9c3', border: '#fef08a' }; // yellow
    case 'Low':
      default:
      return { text: '#22c55e', bg: '#dcfce7', border: '#bbf7d0' }; // green
  }
};

module.exports = { getSeverityColor };
