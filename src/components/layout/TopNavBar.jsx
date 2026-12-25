import {
  ArrowLeft, Box, ChevronDown, FilePlus, FolderOpen, ImageDown, LayoutList, Loader2,
  Maximize2, Moon, Plus, Redo2, Scan, Settings, Sun, Undo2
} from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'
import { Button } from '../ui/Button'
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator
} from '../ui/DropdownMenu'
import { AccountMenu } from './AccountMenu'

export function TopNavBar({
  activeTab, onTabChange, viewMode, onViewModeChange, onSettingsClick, onRoomsClick,
  onExportClick, onUndo, onRedo, canUndo, canRedo, onSave, onNew, saving, projectName, onCenter
}) {
  const { resolvedTheme, toggleTheme } = useTheme()
  const projects = activeTab === 'projects'
  const title = projectName || 'Untitled floorplan'
  if (activeTab === 'items') return null

  return (
    <>
      <header className="glass pointer-events-auto mx-2 mt-2 grid grid-cols-[1fr_auto_1fr] items-center rounded-3xl p-1.5 sm:mx-4 sm:mt-4 sm:px-3 sm:py-2">
        <div className="flex min-w-0 items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button aria-label="Floorplan menu" className="flex min-w-0 items-center gap-1 rounded-full px-1.5 py-1 hover:bg-accent sm:gap-2">
                <img alt="" src="/mark.svg" className="size-7" />
                <span className="hidden max-w-44 truncate text-sm font-semibold md:block">{title}</span>
                <ChevronDown className="size-4 shrink-0 text-ink-muted" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 rounded-2xl p-2 [&_[role=menuitem]]:py-2.5 [&_svg]:size-4">
              <DropdownMenuLabel className="truncate">{title}</DropdownMenuLabel>
              <DropdownMenuItem onSelect={onNew}><FilePlus />New floorplan</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onTabChange(projects ? 'design' : 'projects')}>
                <FolderOpen />{projects ? 'Back to design' : 'My floorplans'}
              </DropdownMenuItem>
              {!projects && (
                <>
                  <DropdownMenuItem onSelect={onExportClick}><ImageDown />Export image</DropdownMenuItem>
                  <DropdownMenuItem onSelect={onRoomsClick}><LayoutList />Rooms</DropdownMenuItem>
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={onSettingsClick}><Settings />Settings</DropdownMenuItem>
              <DropdownMenuItem onSelect={toggleTheme}>
                {resolvedTheme === 'dark' ? <Sun /> : <Moon />}
                {resolvedTheme === 'dark' ? 'Light mode' : 'Dark mode'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {!projects && (
            <Button className="hidden lg:inline-flex" variant="ghost" onClick={() => onTabChange('projects')}>
              <FolderOpen />Projects
            </Button>
          )}
        </div>

        {projects ? (
          <Button variant="ghost" onClick={() => onTabChange('design')}><ArrowLeft />Design</Button>
        ) : (
          <div role="group" aria-label="View" className="flex rounded-full bg-ink/5 p-1">
            {['2d', '3d'].map((mode) => (
              <button key={mode} aria-pressed={viewMode === mode}
                onClick={() => viewMode !== mode && onViewModeChange(mode)}
                className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-ink-muted transition-colors aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:shadow-sm sm:px-5">
                {mode === '2d' ? <Scan className="hidden size-4 sm:block" /> : <Box className="hidden size-4 sm:block" />}
                {mode.toUpperCase()}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-end gap-1.5 sm:gap-2">
          {!projects && (
            <>
              <div className="flex rounded-full max-sm:absolute max-sm:top-[4.5rem] max-sm:left-1 max-sm:bg-surface/90 max-sm:p-1 max-sm:shadow-sm">
                <Button onClick={onUndo} variant="ghost" size="icon" aria-label="Undo" title="Undo" disabled={!canUndo}><Undo2 /></Button>
                <Button onClick={onRedo} variant="ghost" size="icon" aria-label="Redo" title="Redo" disabled={!canRedo}><Redo2 /></Button>
              </div>
              <Button onClick={onExportClick} className="hidden md:inline-flex" variant="ghost" size="icon" aria-label="Export image" title="Export image"><ImageDown /></Button>
            </>
          )}
          <Button variant="primary" className="px-3 sm:px-5" onClick={projects ? onNew : onSave} disabled={saving}>
            {saving ? <Loader2 className="animate-spin" aria-label="Saving" /> : projects ? 'New' : 'Save'}
          </Button>
          <AccountMenu compact />
        </div>
      </header>
      {!projects && viewMode === '3d' && (
        <div className="glass planner-dock" role="group" aria-label="Design tools">
          <Button variant="primary" onClick={() => onTabChange('items')}><Plus />Add items</Button>
          <Button variant="ghost" onClick={onRoomsClick}><LayoutList />Rooms</Button>
          <Button variant="ghost" size="icon" aria-label="Reset camera" title="Reset camera" onClick={onCenter}><Maximize2 /></Button>
        </div>
      )}
    </>
  )
}
