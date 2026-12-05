import { useCallback, useMemo, useState } from 'react'
import AeroBackground from './components/AeroBackground.jsx'
import CareerTree from './components/CareerTree.jsx'
import DriftWall from './components/DriftWall.jsx'
import Header from './components/Header.jsx'
import RoleGrid from './components/RoleGrid.jsx'
import RolePanel from './components/RolePanel.jsx'
import Toolbar from './components/Toolbar.jsx'
import { roles } from './data/roles.js'
import { createCareerWallItems } from './lib/careerWall.js'
import './index.css'

function App() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All paths')
  const [selectedRoleId, setSelectedRoleId] = useState(roles[0].id)
  const wallItems = useMemo(() => createCareerWallItems(roles), [])
  const selectExploredRole = useCallback((roleId) => {
    setSelectedRoleId(roleId)
    setQuery('')
    setCategory('All paths')
  }, [])

  const filteredRoles = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return roles.filter((role) => {
      const matchesCategory = category === 'All paths' || role.category === category
      const matchesQuery =
        !normalizedQuery ||
        [role.title, role.category, role.description, ...role.skills]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery)

      return matchesCategory && matchesQuery
    })
  }, [category, query])

  const selectedRole =
    filteredRoles.find((role) => role.id === selectedRoleId) ?? filteredRoles[0] ?? roles[0]

  return (
    <div className="app-shell">
      <AeroBackground />
      <Header />
      <main className="page-content">
        <section className="hero-banner">
          <DriftWall
            items={wallItems}
            columns={5}
            tileWidth={176}
            tileHeight={116}
            gap={14}
            tilt={13}
            turn={-11}
            speed={30}
            depth={105}
            dim={0.6}
            overlayColor="#f5f6f1"
            onActivate={(item) => selectExploredRole(item.role.id)}
          />
          <div className="intro">
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR NEXT CHAPTER STARTS HERE</div>
            <h1>Find your place in <span>tech.</span></h1>
            <p>Explore the paths, skills, and opportunities that can shape your future in computer science.</p>
            <a className="hero-cta" href="#career-map">Explore the career tree <span aria-hidden="true">↓</span></a>
          </div>
        </section>

        <Toolbar
          query={query}
          category={category}
          onQueryChange={setQuery}
          onCategoryChange={setCategory}
        />

        <section className="tree-layout" aria-label="Interactive career tree and role details">
          <CareerTree
            roles={roles}
            selectedRoleId={selectedRole.id}
            onSelectRole={selectExploredRole}
          />
          <aside className="details-column">
            <RolePanel role={selectedRole} />
          </aside>
        </section>

        <section className="results-section">
          <div className="section-heading">
            <div>
              <span className="panel-kicker">PICK A PATH</span>
              <h2>Explore career paths</h2>
              <p>{filteredRoles.length} roles to get you started</p>
            </div>
            <span className="role-count">{String(filteredRoles.length).padStart(2, '0')} ROLES</span>
          </div>
          <RoleGrid
            roles={filteredRoles}
            selectedRoleId={selectedRole.id}
            onSelectRole={setSelectedRoleId}
          />
        </section>
      </main>
      <footer className="site-footer">
        <span>CS CAREER EXPLORER</span>
        <span>Curiosity is a great place to start.</span>
      </footer>
    </div>
  )
}

export default App
