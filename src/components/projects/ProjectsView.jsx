import { Search, FolderOpen } from 'lucide-react'
import { toast } from 'sonner'
import { fetchFloorplanById } from '../../api/functions'
import { useFloorplans } from '../../hooks/useFloorplans'
import { Button } from '../ui/Button'
import { ROOM_TYPES } from '../../lib/constants'
import { Input } from '../ui/Input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../ui/Select'
import { GridSkeleton, EmptyState } from '../ui/Feedback'
import { cn } from '../../lib/utils'
import { ProjectCard } from './ProjectCard'

const ROOM_FILTERS = [{ value: 'all', label: 'All' }, ...ROOM_TYPES]

const SORT_OPTIONS = [
  { value: 'edited', label: 'Recently edited' },
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name', label: 'Name (A–Z)' }
]

export function ProjectsView({ onOpenFloorplan, onRenamed, onDeleted }) {
  const { projects, loading, failed, reload, query, filter, total, pages, actions } = useFloorplans()
  const { search, sort, roomType, visibility, page } = query
  const filtered = search || roomType !== 'all' || visibility !== 'all'

  const handleOpen = async (project) => {
    const toastId = toast.loading(`Opening “${project.name}”…`)
    try {
      const full = await fetchFloorplanById(project.id)
      onOpenFloorplan(JSON.stringify(full.layoutData), full.roomType, full.id, full.name)
      toast.success(`Loaded “${project.name}”`, { id: toastId })
    } catch (error) {
      console.error('Failed to open floorplan:', error)
      toast.error('Could not open that floorplan.', { id: toastId })
    }
  }

  return (
    <div className="studio-bg h-full overflow-y-auto pt-24">
      <div className="mx-auto w-full max-w-5xl px-4 pb-[calc(env(safe-area-inset-bottom)+5.5rem)] sm:px-5 sm:pb-10">
        <h1 className="mb-4 text-xl font-semibold text-ink">My floorplans</h1>

        <div className="mb-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <Input type="search" aria-label="Search floorplans" value={search} onChange={(e) => filter({ search: e.target.value })} placeholder="Search floorplans…" className="bg-surface pl-9" />
          </div>
          <Select value={visibility} onValueChange={(visibility) => filter({ visibility })}>
            <SelectTrigger aria-label="Sharing status" className="sm:w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All floorplans</SelectItem>
              <SelectItem value="public">Public</SelectItem>
              <SelectItem value="private">Private</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(sort) => filter({ sort })}>
            <SelectTrigger aria-label="Sort floorplans" className="sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {ROOM_FILTERS.map((r) => (
            <button
              key={r.value}
              onClick={() => filter({ roomType: r.value })}
              aria-pressed={roomType === r.value}
              className={cn(
                'shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                roomType === r.value ? 'bg-primary text-primary-foreground' : 'bg-surface text-ink-muted border border-line hover:text-ink'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="mb-4 flex items-center justify-between text-sm text-ink-muted">
          <span role="status">{loading ? 'Loading…' : failed ? 'Unavailable' : `${total} floorplan${total === 1 ? '' : 's'}`}</span>
          {filtered && <Button size="sm" variant="ghost" onClick={() => filter({ search: '', visibility: 'all', roomType: 'all' })}>Clear filters</Button>}
        </div>
        {loading ? (
          <GridSkeleton count={8} className="grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" />
        ) : failed ? (
          <EmptyState icon={FolderOpen} title="Could not load floorplans" action={<Button onClick={reload}>Retry</Button>} />
        ) : projects.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title={filtered ? 'No matching floorplans' : 'No floorplans yet'}
            description={filtered ? 'Try a different name or clear the filters.' : 'Save a design to see it here.'}
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onOpen={handleOpen}
                {...actions}
                onRename={async (plan, name) => {
                  const renamed = await actions.onRename(plan, name)
                  if (renamed) onRenamed(plan.id, name)
                  return renamed
                }}
                onDelete={async (id) => {
                  const deleted = await actions.onDelete(id)
                  if (deleted) onDeleted(id)
                  return deleted
                }}
              />
            ))}
          </div>
        )}
        {!loading && pages > 1 && (
          <nav aria-label="Floorplan pages" className="mt-6 flex items-center justify-center gap-4 text-sm text-ink">
            <Button variant="outline" disabled={page === 1} onClick={() => filter({ page: page - 1 })}>Previous</Button>
            <span>Page {page} of {pages}</span>
            <Button variant="outline" disabled={page === pages} onClick={() => filter({ page: page + 1 })}>Next</Button>
          </nav>
        )}
      </div>
    </div>
  )
}
