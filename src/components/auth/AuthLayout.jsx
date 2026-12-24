import { Brand } from '../layout/Brand'
import { RoomPreview } from './RoomPreview'
import { ThemeToggle } from '../ui/ThemeToggle'

export function AuthLayout({ title, description, children, footer }) {
  return (
    <div className="studio-bg auth-page">
      <header className="flex items-center justify-between px-[4vw] py-5 sm:py-7">
        <Brand />
        <ThemeToggle className="glass size-11 [&_svg]:size-5" />
      </header>
      <main className="auth-content">
        <RoomPreview />
        <section className="glass auth-card">
          <div className="mb-7 text-center">
            <h1 className="text-[clamp(1.8rem,3vw,2.25rem)] leading-tight font-semibold tracking-[-.045em]">{title}</h1>
            {description && <p className="mt-2 text-[15px] text-ink-muted wrap-anywhere">{description}</p>}
          </div>
          {children}
          {footer && <div className="mt-6 text-center text-sm text-ink-muted">{footer}</div>}
        </section>
      </main>
    </div>
  )
}
