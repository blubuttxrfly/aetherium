import { useLiveQuery } from 'dexie-react-hooks'
import { Plus } from 'lucide-react'
import { db, type Realm, type Scroll } from '../lib/db'
import { realmTemplateLabel } from '../lib/templates'

export function ScrollList({
  realmId,
  selectedId,
  templateType,
  onSelect,
  onCreate,
}: {
  realmId: string
  selectedId: string | null
  templateType: Realm['templateType']
  onSelect: (id: string) => void
  onCreate: (scroll: Scroll) => void
}) {
  const scrolls = useLiveQuery(
    () => db.scrolls.where('realmId').equals(realmId).reverse().sortBy('updatedAt'),
    [realmId]
  )

  async function createScroll() {
    const now = Date.now()
    const scroll: Scroll = {
      id: crypto.randomUUID(),
      realmId,
      title: `New ${realmTemplateLabel(templateType)}`,
      content: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: '' }],
          },
        ],
      },
      tags: [],
      createdAt: now,
      updatedAt: now,
    }

    await db.scrolls.add(scroll)
    onCreate(scroll)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <button
          onClick={createScroll}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg border border-solar text-solar hover:bg-solar/10 transition-colors min-h-[64px]"
        >
          <Plus size={18} />
          <span>New Scroll</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {scrolls && scrolls.length > 0 ? (
          <ul className="space-y-2">
            {scrolls.map((scroll) => (
              <li key={scroll.id}>
                <button
                  onClick={() => onSelect(scroll.id)}
                  className={`w-full text-left rounded-lg px-3 py-3 transition-colors min-h-[64px] ${
                    selectedId === scroll.id
                      ? 'bg-magenta/15 border border-magenta/50'
                      : 'bg-void-soft border border-border hover:border-magenta/30'
                  }`}
                >
                  <p className="font-medium text-aura-soft truncate">{scroll.title}</p>
                  <p className="text-xs text-aura-muted">
                    {new Date(scroll.updatedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center p-4 text-aura-muted text-sm">
            <p>No Scrolls yet in this Realm 🌙</p>
          </div>
        )}
      </div>
    </div>
  )
}
