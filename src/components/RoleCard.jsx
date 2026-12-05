function RoleCard({ role, selected, onSelect }) {
  return (
    <button
      className={`role-card${selected ? ' is-selected' : ''}`}
      type="button"
      onClick={() => onSelect(role.id)}
      aria-pressed={selected}
    >
      <span className="card-topline">
        <span className="category-label">{role.category}</span>
        <span className="card-arrow" aria-hidden="true">↗</span>
      </span>
      <span className="role-card-title">{role.title}</span>
      <span className="role-card-description">{role.description}</span>
      <span className="card-bottomline">
        <span className="role-level">{role.level}</span>
        <span className="salary-range">{role.salary}</span>
      </span>
    </button>
  )
}

export default RoleCard
