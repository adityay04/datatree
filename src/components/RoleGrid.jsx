import RoleCard from './RoleCard.jsx'

function RoleGrid({ roles, selectedRoleId, onSelectRole }) {
  if (roles.length === 0) {
    return (
      <div className="empty-state">
        <span aria-hidden="true">⌕</span>
        <h3>No paths found</h3>
        <p>Try a different search or category.</p>
      </div>
    )
  }

  return (
    <div className="role-grid">
      {roles.map((role) => (
        <RoleCard
          key={role.id}
          role={role}
          selected={role.id === selectedRoleId}
          onSelect={onSelectRole}
        />
      ))}
    </div>
  )
}

export default RoleGrid
