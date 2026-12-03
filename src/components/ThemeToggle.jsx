import { Moon, Sun } from 'lucide-react'
import { setTheme } from '../theme/theme.js'
import { useTheme } from '../theme/useTheme.js'
import { cn } from '../utils/cn.js'

/** Sun/moon toggle. The icon shows the theme you will switch to; the label says it in words. */
export default function ThemeToggle({ className }) {
  const theme = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'

  const onClick = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    setTheme(next, { origin: { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
  }

  const icon = 'absolute transition-[transform,opacity] duration-500 ease-out-expo'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Switch to ${next} theme`}
      className={cn(
        'relative grid size-11 place-items-center overflow-hidden rounded-full border border-line text-muted transition-colors duration-300 hover:border-line-strong hover:text-fg',
        className,
      )}
    >
      <Sun
        size={17}
        aria-hidden="true"
        className={cn(icon, next === 'light' ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-50 opacity-0')}
      />
      <Moon
        size={17}
        aria-hidden="true"
        className={cn(icon, next === 'dark' ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0')}
      />
    </button>
  )
}
