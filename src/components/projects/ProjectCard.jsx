import { useRef, useState } from 'react'
import { Trash2, Home, Share2, Copy, Pencil, Loader2, Ellipsis, Link2 } from 'lucide-react'
import { toast } from 'sonner'
import { ROOM_TYPES } from '../../lib/constants'
import { formatRelativeTime } from '../../lib/utils'
import { Switch } from '../ui/Switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/Dialog'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../ui/DropdownMenu'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'

const actions = {
  rename: { label: 'Rename', icon: Pencil, description: 'Update the name shown in your workspace.' },
  duplicate: { label: 'Make a copy', icon: Copy, description: 'Copy the last saved layout into a private floorplan. Renders and public links stay with the original.' },
  share: { label: 'Share', icon: Share2, description: 'Anyone with the public link can view this floorplan and its completed renders. Turning sharing off permanently revokes the link.' },
  delete: { label: 'Delete', icon: Trash2, description: 'This permanently deletes the saved floorplan and its public link. You can’t undo this action.' }
}

export function ProjectCard({ project, onOpen, onDelete, onTogglePublic, onRename, onDuplicate }) {
  const [action, setAction] = useState(null)
  const [draftName, setDraftName] = useState('')
  const [busy, setBusy] = useState(false)
  const trigger = useRef(null)
  const roomLabel = ROOM_TYPES.find((r) => r.value === project.roomType)?.label || project.roomType
  const shareUrl = project.shareToken ? `${window.location.origin}/view/${project.shareToken}` : ''
  const name = draftName.trim()
  const needsName = action === 'rename' || action === 'duplicate'

  async function submit(event) {
    event.preventDefault()
    if (busy || (needsName && !name)) return
    setBusy(true)
    try {
      const completed = action === 'delete'
        ? await onDelete(project.id)
        : action === 'duplicate'
          ? await onDuplicate(project, name)
          : await onRename(project, name)
      if (completed) setAction(null)
    } finally {
      setBusy(false)
    }
  }

  async function toggleSharing(checked) {
    setBusy(true)
    try {
      await onTogglePublic(project, checked)
    } finally {
      setBusy(false)
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      toast.success('Link copied.')
    } catch {
      toast.error('Could not copy the link. Select the address to copy it manually.')
    }
  }

  return (
    <article className="relative min-w-0 rounded-2xl border border-line bg-surface transition-shadow hover:shadow-panel">
      <button onClick={() => onOpen(project)} className="block w-full rounded-2xl text-left">
        <span className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-t-2xl bg-blueprint-grid">
          {project.thumbnailUrl ? (
            <img loading="lazy" decoding="async" referrerPolicy="no-referrer" src={project.thumbnailUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <Home className="size-9 text-primary/60" strokeWidth={1.5} />
          )}
        </span>
        <span className="block p-3.5">
          <span className="block truncate text-sm font-semibold">{project.name}</span>
          <span className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-muted">
            <span>{roomLabel}</span>
            <span>·</span>
            <span>{formatRelativeTime(project.updatedAt)}</span>
            {project.isPublic && <span className="text-primary">· Public</span>}
          </span>
        </span>
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button ref={trigger} size="icon" className="glass absolute top-2 right-2" aria-label={`Actions for ${project.name}`}>
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="rounded-2xl p-1.5">
          {Object.entries(actions).map(([key, { label, icon: Icon }]) => (
            <DropdownMenuItem key={key} destructive={key === 'delete'} className="px-3 py-2.5"
              onSelect={() => {
                setDraftName(key === 'duplicate' ? `Copy of ${project.name}`.slice(0, 100) : project.name)
                setAction(key)
              }}>
              <Icon className="size-4" />{label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={!!action} onOpenChange={(open) => { if (!busy && !open) setAction(null) }}>
        <DialogContent className="max-w-sm" showClose={!busy} onCloseAutoFocus={() => trigger.current?.focus()}>
          <DialogHeader>
            <DialogTitle className="pr-6 wrap-anywhere">
              {needsName ? actions[action].label : `${actions[action]?.label} “${project.name}”`}
            </DialogTitle>
            <DialogDescription>{actions[action]?.description}</DialogDescription>
          </DialogHeader>
          {action === 'share' ? (
            <>
              <div className="flex items-center justify-between text-sm font-medium">
                Public link
                <Switch aria-label="Public link" disabled={busy} checked={!!project.isPublic} onCheckedChange={toggleSharing} />
              </div>
              {project.isPublic && (
                <div className="mt-4 flex items-center gap-2">
                  <Input aria-label="Share address" readOnly value={shareUrl} placeholder="Creating public link…" onFocus={(e) => e.target.select()} />
                  <Button aria-label="Copy link" size="icon" className="shrink-0" disabled={!shareUrl || busy} onClick={copyLink}>
                    <Link2 />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <form onSubmit={submit}>
              {needsName && (
                <label className="block text-sm font-medium">
                  Name
                  <Input className="mt-2" maxLength={100} disabled={busy} value={draftName} onChange={(e) => setDraftName(e.target.value)} />
                </label>
              )}
              <DialogFooter>
                <Button type="button" variant="outline" disabled={busy} onClick={() => setAction(null)}>Cancel</Button>
                <Button type="submit" variant={action === 'delete' ? 'danger' : 'primary'}
                  disabled={busy || (needsName && !name) || (action === 'rename' && name === project.name)}>
                  {busy && <Loader2 className="animate-spin" />}
                  {actions[action]?.label}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </article>
  )
}
