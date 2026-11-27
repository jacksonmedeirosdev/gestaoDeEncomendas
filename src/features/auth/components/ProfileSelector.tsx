import type { UserRole } from '../../../types'

interface ProfileSelectorProps {
  value: UserRole
  onChange: (profile: UserRole) => void
}

export function ProfileSelector({ value, onChange }: ProfileSelectorProps) {
  const profiles: { value: UserRole; label: string }[] = [
    { value: 'portaria', label: 'Portaria' },
    { value: 'morador', label: 'Morador' },
  ]

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-text">Selecione o perfil</legend>
      <div className="grid grid-cols-2 gap-3">
        {profiles.map((profile) => {
          const active = value === profile.value
          return (
            <button
              key={profile.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(profile.value)}
              className={`min-h-11 rounded-lg border px-3 py-2 font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-accent/40 ${
                active
                  ? 'border-primary bg-primary text-spidey-white'
                  : 'border-spidey-mist bg-surface text-secondary'
              }`}
            >
              {profile.label}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
