function BugBadge({ type, value }) {
  // Normalize value for CSS class (e.g. "In Progress" -> "in-progress")
  const normalizedValue = value.toLowerCase().replace(/\s+/g, '-');
  const badgeClass = `badge badge-${type}-${normalizedValue}`;

  return (
    <span className={badgeClass}>
      {value}
    </span>
  );
}

export default BugBadge;
