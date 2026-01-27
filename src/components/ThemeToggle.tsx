import { Moon, Sun, Monitor } from 'lucide-react'
import { useTheme, type Theme } from '@/contexts/ThemeContext'
import { cn } from '@/lib/utils'

const themes: { id: Theme; icon: typeof Sun; label: string }[] = [
  { id: 'light', icon: Sun, label: 'Light' },
  { id: 'dark', icon: Moon, label: 'Dark' },
  { id: 'system', icon: Monitor, label: 'Auto' },
]

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="flex p-1 bg-muted rounded-lg">
      {themes.map(({ id, icon: Icon }) => (
        <button
          key={id}
          onClick={() => setTheme(id)}
          className={cn(
            'flex items-center justify-center h-8 w-10 rounded-md transition-all',
            theme === id
              ? 'bg-card shadow-sm text-foreground'
              : 'text-muted-foreground/60 hover:text-muted-foreground'
          )}
          aria-label={`Set theme to ${id}`}
        >
          <Icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  )
}
