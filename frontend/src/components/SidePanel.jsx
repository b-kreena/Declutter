import { useMemo } from 'react'

const CategoryIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
)

export default function SidePanel({
  categories,
  detections,
  visibleCategories,
  onToggleCategory,
  onToggleAll,
  searchQuery,
  onSearchChange,
  selectedId,
  onSelectItem,
  totalCount,
  isOpen,
  onClose,
}) {
  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    return detections.filter((d) => {
      if (!visibleCategories.has(d.category)) return false
      if (!q) return true
      return (
        d.label.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
      )
    })
  }, [detections, visibleCategories, searchQuery])

  const allVisible = categories.length > 0 && categories.every((c) => visibleCategories.has(c.name))

  return (
    <>
      <div className={`panel-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} />
      <aside className={`side-panel glass-strong ${isOpen ? 'open' : ''}`}>
        <div className="panel-header">
          <div>
            <h2>Detected Items</h2>
            <p className="panel-subtitle">
              {totalCount} item{totalCount !== 1 ? 's' : ''} found
            </p>
          </div>
          <button className="btn btn-icon" onClick={onClose} aria-label="Close panel">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="panel-search">
          <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            className="search-input"
            type="text"
            placeholder="Search items… e.g. book, cup, laptop"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="panel-categories">
          <div className="categories-header">
            <span>Categories</span>
            <button className="link-btn" onClick={() => onToggleAll(!allVisible)}>
              {allVisible ? 'Hide all' : 'Show all'}
            </button>
          </div>
          <div className="category-chips">
            {categories.map((cat) => (
              <label key={cat.name} className="category-chip" style={{ '--chip-color': cat.color }}>
                <input
                  type="checkbox"
                  checked={visibleCategories.has(cat.name)}
                  onChange={() => onToggleCategory(cat.name)}
                />
                <span className="chip-icon"><CategoryIcon /></span>
                <span className="chip-label">{cat.name}</span>
                <span className="chip-count">{cat.count}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="panel-items">
          {filteredItems.length === 0 ? (
            <div className="panel-empty">
              {searchQuery ? 'No items match your search' : 'No items detected yet'}
            </div>
          ) : (
            filteredItems.map((item) => (
              <button
                key={item.id}
                className={`item-card glass ${selectedId === item.id ? 'selected' : ''}`}
                style={{ '--item-color': item.color }}
                onClick={() => onSelectItem(selectedId === item.id ? null : item.id)}
              >
                <div className="item-color-dot" />
                <div className="item-info">
                  <span className="item-label">{item.label}</span>
                  <span className="item-meta">
                    {item.category} · {Math.round(item.confidence * 100)}% confidence
                  </span>
                </div>
                <svg className="item-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            ))
          )}
        </div>
      </aside>
    </>
  )
}
