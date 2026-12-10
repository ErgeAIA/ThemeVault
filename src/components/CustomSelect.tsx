import { useEffect, useRef, useState } from 'react'

export interface SelectOption<T extends string | number> {
  value: T
  label: string
}

/**
 * 工作台统一的自定义下拉。
 * 海选顶栏、海选家族筛选、仿真顶栏共用同一套样式，避免一处原生 select、
 * 一处自定义的割裂（原生 select 的蓝色高亮也不属于主题）。
 */
export default function CustomSelect<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T
  options: SelectOption<T>[]
  onChange: (v: T) => void
  ariaLabel: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('mousedown', onClick)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('mousedown', onClick)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const current = options.find((o) => o.value === value)

  return (
    <div className="sim-select" ref={ref}>
      <button
        type="button"
        className={`sim-select-btn${open ? ' open' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        <span className="sim-select-current">{current ? current.label : '选择'}</span>
      </button>
      {open && (
        <div className="sim-select-list" role="listbox">
          {options.map((o) => {
            const selected = o.value === value
            return (
              <button
                key={String(o.value)}
                type="button"
                role="option"
                aria-selected={selected}
                className={`sim-select-item${selected ? ' current' : ''}`}
                onClick={() => {
                  onChange(o.value)
                  setOpen(false)
                }}
              >
                <span>{o.label}</span>
                {selected && <span className="sim-select-check">✓</span>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
