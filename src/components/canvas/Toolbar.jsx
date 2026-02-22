const TOOLS = [
  { id: 'hand', label: 'Hand', shortcut: 'H', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 11V7a2 2 0 0 0-4 0v2M14 9V5a2 2 0 0 0-4 0v5M10 10V6a2 2 0 0 0-4 0v8c0 4.418 3.582 8 8 8h1a7 7 0 0 0 7-7v-5a2 2 0 0 0-4 0v3"/>
    </svg>
  )},
  { id: 'selection', label: 'Select', shortcut: 'V', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M5 3l14 9-7 2-3 7z"/>
    </svg>
  )},
  { id: 'rectangle', label: 'Rectangle', shortcut: 'R', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="5" width="18" height="14" rx="1"/>
    </svg>
  )},
  { id: 'circle', label: 'Circle', shortcut: 'O', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9"/>
    </svg>
  )},
  { id: 'line', label: 'Line', shortcut: 'L', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <line x1="4" y1="20" x2="20" y2="4"/>
    </svg>
  )},
  { id: 'arrow', label: 'Arrow', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="20" x2="20" y2="4"/><polyline points="10 4 20 4 20 14"/>
    </svg>
  )},
  { id: 'pencil', label: 'Pencil', shortcut: 'P', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3l4 4L7 21H3v-4L17 3z"/>
    </svg>
  )},
  { id: 'text', label: 'Text', shortcut: 'T', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <line x1="6" y1="4" x2="18" y2="4"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="8" y1="20" x2="16" y2="20"/>
    </svg>
  )},
  { id: 'image', label: 'Image', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>
    </svg>
  )},
  { id: 'frame', label: 'Frame', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <rect x="3" y="3" width="18" height="18" rx="1" strokeDasharray="4 3"/>
    </svg>
  )},
  { id: 'embed', label: 'Embed', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10A15.3 15.3 0 0 1 12 2z"/>
    </svg>
  )},
  { id: 'laser', label: 'Laser', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="21"/>
      <line x1="3" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="21" y2="12"/>
    </svg>
  )},
  { id: 'lasso', label: 'Lasso', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 16c0-4.418 3.582-8 8-8s8 3.582 8 8"/><path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4c1.1 0 2.1-.45 2.83-1.17"/>
      <circle cx="16" cy="18" r="2"/>
    </svg>
  )},
]

export default function Toolbar({ activeTool, setActiveTool }) {
  return (
    <div className="toolbar">
      {TOOLS.map(tool => (
        <button
          key={tool.id}
          className={`toolbar-btn${activeTool === tool.id ? ' active' : ''}`}
          onClick={() => setActiveTool(tool.id)}
          title={`${tool.label}${tool.shortcut ? ` (${tool.shortcut})` : ''}`}
        >
          {tool.icon}
        </button>
      ))}
    </div>
  )
}
