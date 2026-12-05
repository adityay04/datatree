function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="#" aria-label="CS Career Explorer home">
        <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
        <span>cs<span className="brand-accent">.</span>paths</span>
      </a>
      <nav className="header-nav" aria-label="Main navigation">
        <a href="#careers">Explore careers</a>
        <a href="#career-map">Career map</a>
      </nav>
    </header>
  )
}

export default Header
