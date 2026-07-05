import { type Realm } from '../lib/db'

export function RealmList({
  realms,
  selectedId,
  onSelect,
}: {
  realms: Realm[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  if (realms.length === 0) {
    return (
      <div className="text-center p-4 text-aura-muted text-sm">
        <p>No Realms yet 🌙</p>
        <p className="mt-1">Create one to begin your sanctuary. ✨</p>
      </div>
    )
  }

  return (
    <ul className="space-y-2">
      {realms.map((realm) => (
        <li key={realm.id}>
          <button
            onClick={() => onSelect(realm.id)}
            className={`w-full text-left rounded-lg px-4 py-3 transition-colors min-h-[64px] ${
              selectedId === realm.id
                ? 'bg-solar/15 border border-solar/50'
                : 'bg-void-soft border border-border hover:border-solar/30'
            }`}
          >
            <p className="font-medium text-aura-soft truncate">{realm.name}</p>
            <p className="text-xs text-aura-muted truncate">{realm.description || 'No description'}</p>
          </button>
        </li>
      ))}
    </ul>
  )
}
