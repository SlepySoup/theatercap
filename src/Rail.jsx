import Icon from './icons.jsx'

const ITEMS = [
  { id: 'home', name: 'Main menu' },
  { id: 'captions', name: 'Live captions' },
  { id: 'settings', name: 'Settings' },
]

// Down the left side in landscape, across the top in portrait where captions need the full width.
export default function Rail({ active, onSelect, wide }) {
  return (
    <nav className={`rail ${wide ? 'rail-side' : ''}`} aria-label="Main">
      {ITEMS.map(({ id, name }) => (
        <button
          key={id}
          className="rail-item"
          aria-label={name}
          aria-current={active === id ? 'page' : undefined}
          onClick={() => onSelect(id)}
        >
          <Icon name={id} />
        </button>
      ))}
    </nav>
  )
}
