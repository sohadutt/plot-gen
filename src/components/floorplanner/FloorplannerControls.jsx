import { Move, Pencil, Eraser, Scissors, Ruler, Plus, Minus, Maximize2 } from 'lucide-react'
import { Button } from '../ui/Button'

const MODES = [
  { id: 'move', label: 'Move', icon: Move },
  { id: 'draw', label: 'Draw walls', icon: Pencil, hint: 'Click to place points. Enter a length for precision. Esc to finish.' },
  { id: 'cut', label: 'Cut', icon: Scissors, hint: 'Click a wall to split it, or enter a distance.' },
  { id: 'measure', label: 'Measure', icon: Ruler, hint: 'Click two points to measure. Esc to finish.' },
  { id: 'delete', label: 'Erase', icon: Eraser, hint: 'Click a wall or corner to remove it.' }
]

export function FloorplannerControls({ mode, onModeChange, onZoomIn, onZoomOut, onFitView, percent }) {
  const hint = MODES.find((tool) => tool.id === mode)?.hint
  return (
    <>
      <div role="group" aria-label="Drawing tools" className="glass planner-dock z-40">
        {MODES.map(({ id, label, icon: Icon }) => (
          <Button key={id} onClick={() => onModeChange(id)} aria-pressed={mode === id}
            aria-label={label} title={label} className="h-10 px-3 lg:px-4"
            variant={mode === id ? (id === 'delete' ? 'danger' : 'primary') : 'ghost'}>
            <Icon />
            <span className="hidden lg:inline">{label}</span>
          </Button>
        ))}
        {hint && <span className="pointer-events-none absolute bottom-full mb-3 hidden whitespace-nowrap rounded-full bg-slate-900/85 px-4 py-2 text-xs text-white sm:block">{hint}</span>}
      </div>
      <div role="group" aria-label="Zoom" className="glass viewport-corner left-3 flex items-center rounded-full p-1 md:left-5">
        <Button onClick={onZoomOut} variant="ghost" size="icon" aria-label="Zoom out"><Minus /></Button>
        <span className="min-w-11 text-center text-xs font-medium tabular-nums">{percent}%</span>
        <Button onClick={onZoomIn} variant="ghost" size="icon" aria-label="Zoom in"><Plus /></Button>
        <Button onClick={onFitView} variant="ghost" size="icon" aria-label="Fit to screen" title="Fit to screen"><Maximize2 /></Button>
      </div>
    </>
  )
}
