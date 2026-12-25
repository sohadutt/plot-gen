import { X } from 'lucide-react'
import { cn } from '../../lib/utils'
import { ItemsList } from './ItemsList'

export function ItemsDrawer({ isOpen, onClose, onItemSelect, onAddGenerated }) {
  return (
    <>
      {isOpen && <div className="fixed inset-0 z-40 bg-slate-950/25 backdrop-blur-[2px] animate-fade-in" onClick={onClose} />}

      <div
        inert={!isOpen}
        className={cn(
          'glass fixed bottom-0 right-0 top-0 z-50 w-full md:inset-y-3 md:right-3 md:w-[390px] md:rounded-3xl',
          'transition-transform duration-300 ease-in-out',
          isOpen ? 'translate-x-0' : 'translate-x-[calc(100%+4rem)]'
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-4 py-3 md:p-4">
            <h2 className="text-base font-semibold text-ink">Add items</h2>
            <button
              onClick={onClose}
              aria-label="Close"
              className="flex h-8 w-8 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-ink/5 hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-hidden pb-[env(safe-area-inset-bottom)]">
            {isOpen && <ItemsList onItemSelect={onItemSelect} onAddGenerated={onAddGenerated} />}
          </div>
        </div>
      </div>
    </>
  )
}
