function RolePanel({ role }) {
  if (!role) return null

  return (
    <section className="role-panel panel" aria-live="polite">
      <div className="panel-heading">
        <span className="panel-kicker">ROLE SPOTLIGHT</span>
        <span className="demand-pill"><span />{role.demand}</span>
      </div>
      <span className="spotlight-category">{role.category}</span>
      <h2>{role.title}</h2>
      <p className="spotlight-description">{role.description}</p>
      <div className="spotlight-example">
        <p><strong>A simple way to think of it</strong>{role.simpleIdea}</p>
        <p><strong>Example</strong>{role.example}</p>
      </div>
      <div className="spotlight-salary">
        <span>Typical US salary range</span>
        <strong>{role.salary}</strong>
      </div>
      <div className="spotlight-section">
        <h3>Skills to explore</h3>
        <div className="skill-list">
          {role.skills.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}
        </div>
      </div>
      <div className="spotlight-section">
        <h3>A possible starting path</h3>
        <ol className="pathway-list">
          {role.pathway.map((step, index) => (
            <li key={step}>
              <span className="step-number">{String(index + 1).padStart(2, '0')}</span>
              {step}
            </li>
          ))}
        </ol>
      </div>
      <div className="spotlight-section">
        <h3>A day in the role</h3>
        <p className="spotlight-extra">{role.dayInLife}</p>
      </div>
      <div className="spotlight-section difficulty-section">
        <h3>How challenging can it feel?</h3>
        <div
          className="difficulty-meter"
          aria-label={`Difficulty ${role.difficulty} out of 5: ${role.difficultyNote}`}
        >
          <span className="difficulty-dots" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((level) => (
              <i className={level <= role.difficulty ? 'is-filled' : ''} key={level} />
            ))}
          </span>
          <strong>{role.difficulty}/5</strong>
        </div>
        <p className="spotlight-extra">{role.difficultyNote}</p>
      </div>
    </section>
  )
}

export default RolePanel
