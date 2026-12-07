import { PALETTES, setPalette } from '../theme/theme.js'
import { usePalette } from '../theme/useTheme.js'
import { cn } from '../utils/cn.js'

/** Fixed brand swatches, so each button previews its theme whatever is active. */
const SWATCH = {
  studio: 'linear-gradient(135deg, #0c0c0e 0 50%, #2e4bff 50% 100%)',
  warm: 'linear-gradient(135deg, #222438 0 50%, #f07d52 50% 100%)',
}

/** Visual-theme picker (Studio Blue / Warm Editorial). Appearance is the separate ThemeToggle. */
export default function PaletteSwitch({ className }) {
  const palette = usePalette()
  return (
    <div role="group" aria-label="Visual theme" className={cn('flex items-center gap-0.5 rounded-full border border-line p-1', className)}>
      {PALETTES.map((p) => {
        const on = palette === p.id
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={on}
            aria-label={`${p.label} theme`}
            title={p.label}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              setPalette(p.id, { origin: { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
            }}
            className={cn('grid size-8 place-items-center rounded-full transition-colors duration-300', on ? 'bg-fg/10' : 'hover:bg-fg/5')}
          >
            <span
              className={cn('size-4 rounded-full ring-1 ring-line-strong transition-transform duration-500 ease-out-expo', on ? 'scale-110' : 'scale-90')}
              style={{ background: SWATCH[p.id] }}
              aria-hidden="true"
            />
          </button>
        )
      })}
    </div>
  )
}
