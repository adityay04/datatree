const categories = [
  'All paths',
  'Engineering',
  'Data & AI',
  'Security',
  'Infrastructure',
  'Design',
  'Product',
]

function Toolbar({ query, category, onQueryChange, onCategoryChange }) {
  return (
    <div className="toolbar" id="careers">
      <label className="search-field">
        <span className="search-icon" aria-hidden="true">⌕</span>
        <span className="visually-hidden">Search career paths</span>
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search roles, skills, or interests..."
        />
        <kbd>⌘ K</kbd>
      </label>
      <label className="category-select-label">
        <span className="visually-hidden">Filter by category</span>
        <select value={category} onChange={(event) => onCategoryChange(event.target.value)}>
          {categories.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </label>
    </div>
  )
}

export default Toolbar
