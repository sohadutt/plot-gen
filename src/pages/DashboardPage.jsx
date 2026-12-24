import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ArrowRight, Bath, BedDouble, Clock3, CookingPot, FolderOpen, Home, LayoutGrid, Plus, Share2, Sofa, UserRound } from 'lucide-react'
import { Brand } from '../components/layout/Brand'
import { useFloorplans } from '../hooks/useFloorplans'
import { ROOM_TYPES } from '../lib/constants'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '../components/ui/Button'
import { GridSkeleton, EmptyState } from '../components/ui/Feedback'
import { ThemeToggle } from '../components/ui/ThemeToggle'
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/Avatar'
import { AccountMenu } from '../components/layout/AccountMenu'
import { ProjectCard } from '../components/projects/ProjectCard'
import { NewFloorplanDialog } from '../components/dialogs/NewFloorplanDialog'

const roomIcons = { bedroom: BedDouble, 'living-room': Sofa, kitchen: CookingPot, bathroom: Bath }

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const { projects: floorplans, total, shared, categories, loading, failed, reload, actions } =
    useFloorplans({ pageSize: 8, stats: true })
  const [newDialogOpen, setNewDialogOpen] = useState(false)

  const handleOpen = (project) => {
    navigate('/planner', { state: { openFloorplanId: project.id } })
  }

  const handleConfirmNew = (roomType) => {
    navigate('/planner', { state: { newRoomType: roomType } })
  }

  const firstName = user?.name?.split(' ')[0]
  const latestProject = floorplans[0]
  const initials = user?.name
    ?.split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || '?'
  const byRoomType = ROOM_TYPES.map((rt) => ({
    ...rt,
    count: categories[rt.value] || 0
  })).filter((rt) => rt.count > 0).sort((a, b) => b.count - a.count)

  return (
    <div className="studio-bg h-full w-full overflow-y-auto">
      <header className="glass">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5">
          <Brand />
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate('/profile')} className="hidden sm:inline-flex">
              <UserRound className="h-4 w-4" />
              Profile
            </Button>
            <ThemeToggle variant="ghost" />
            <AccountMenu />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-5 sm:py-8">
        <section className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="glass min-w-0 rounded-3xl p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
              <div>
                <h1 className="text-3xl font-semibold tracking-tight wrap-anywhere">{firstName ? `Welcome back, ${firstName}` : 'Welcome back'}</h1>
                <p className="mt-2 text-sm text-ink-muted">Start a floorplan or pick up where you left off.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => navigate('/planner', { state: { initialTab: 'projects' } })} className="w-full sm:w-auto">
                  <FolderOpen className="h-4 w-4" />
                  Browse all
                </Button>
                <Button variant="primary" onClick={() => setNewDialogOpen(true)} className="w-full sm:w-auto">
                  <Plus className="h-4 w-4" />
                  New floorplan
                </Button>
              </div>
            </div>

            {!loading && latestProject && (
              <button
                onClick={() => handleOpen(latestProject)}
                className="mt-6 flex w-full items-center justify-between rounded-md border border-line bg-paper px-4 py-3 text-left transition-colors hover:bg-secondary"
              >
                <span className="min-w-0">
                  <span className="block text-xs font-medium text-ink-muted">Continue editing</span>
                  <span className="mt-0.5 block truncate text-sm font-semibold text-ink">{latestProject.name}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" />
              </button>
            )}
          </div>

          <aside className="glass flex flex-col justify-center rounded-3xl p-6">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{user?.name}</p>
                <p className="truncate text-xs text-ink-muted">{user?.email}</p>
              </div>
            </div>
            <Button variant="outline" className="mt-4 w-full" onClick={() => navigate('/profile')}>
              <UserRound className="h-4 w-4" />
              Edit profile
            </Button>
          </aside>
        </section>

        {!loading && !failed && (
          <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-lg border border-line bg-surface p-4 shadow-sm">
              <div className="flex items-center gap-2 text-ink-muted">
                <LayoutGrid className="h-4 w-4" />
                <span className="text-xs font-medium">Projects</span>
              </div>
              <p className="mt-1.5 text-2xl font-semibold text-ink">{total}</p>
            </div>
            <div className="rounded-lg border border-line bg-surface p-4 shadow-sm">
              <div className="flex items-center gap-2 text-ink-muted">
                <Clock3 className="h-4 w-4" />
                <span className="text-xs font-medium">Recent</span>
              </div>
              <p className="mt-1.5 truncate text-sm font-semibold text-ink">{latestProject?.name || '-'}</p>
            </div>
            <div className="rounded-lg border border-line bg-surface p-4 shadow-sm">
              <div className="flex items-center gap-2 text-ink-muted">
                <Share2 className="h-4 w-4" />
                <span className="text-xs font-medium">Shared</span>
              </div>
              <p className="mt-1.5 text-2xl font-semibold text-ink">{shared}</p>
            </div>
            <div className="rounded-lg border border-line bg-surface p-4 shadow-sm">
              <div className="flex items-center gap-2 text-ink-muted">
                <Home className="h-4 w-4" />
                <span className="text-xs font-medium">Top type</span>
              </div>
              <p className="mt-1.5 truncate text-sm font-semibold text-ink">{byRoomType[0]?.label || '-'}</p>
            </div>
          </div>
        )}

        <section className="mb-7 sm:mb-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight">Quick start</h2>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            {ROOM_TYPES.slice(0, 4).map((roomType) => {
              const Icon = roomIcons[roomType.value] || Home
              return (
              <button
                key={roomType.value}
                onClick={() => handleConfirmNew(roomType.value)}
                className="glass flex items-center gap-2 rounded-2xl p-3 text-left transition-transform hover:-translate-y-1 sm:gap-3 sm:p-4"
              >
                <Icon className="size-5 shrink-0 text-primary" />
                <span className="mr-auto text-sm font-medium text-ink">{roomType.label}</span>
                <Plus className="h-4 w-4 text-ink-muted" />
              </button>
              )
            })}
          </div>
        </section>

        <h2 className="mb-4 text-xl font-semibold tracking-tight">Recent floorplans</h2>

        {loading ? (
          <GridSkeleton count={8} />
        ) : failed ? (
          <EmptyState icon={FolderOpen} title="Could not load floorplans" action={<Button onClick={reload}>Retry</Button>} />
        ) : floorplans.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No floorplans yet"
            description="Start your first design and it'll show up here."
            action={
              <Button variant="primary" onClick={() => setNewDialogOpen(true)}>
                <Plus className="h-4 w-4" />
                New floorplan
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {floorplans.map((project) => (
              <ProjectCard key={project.id} project={project} onOpen={handleOpen} {...actions} />
            ))}
          </div>
        )}
      </main>

      <NewFloorplanDialog open={newDialogOpen} onOpenChange={setNewDialogOpen} onConfirm={handleConfirmNew} />
    </div>
  )
}
