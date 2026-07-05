import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { RealmList } from './RealmList'
import { RealmForm } from './RealmForm'
import { ScrollEditor } from './ScrollEditor'
import { ScrollList } from './ScrollList'

export function Layout() {
  const realms = useLiveQuery(() => db.realms.orderBy('updatedAt').reverse().toArray(), [])
  const [selectedRealmId, setSelectedRealmId] = useState<string | null>(null)
  const [selectedScrollId, setSelectedScrollId] = useState<string | null>(null)
  const [showNewRealm, setShowNewRealm] = useState(false)

  const selectedRealm = realms?.find((r) => r.id === selectedRealmId) ?? null

  useEffect(() => {
    if (realms && realms.length > 0 && !selectedRealmId) {
      setSelectedRealmId(realms[0].id)
    }
  }, [realms, selectedRealmId])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-void text-aura">
      <aside className="w-72 flex-shrink-0 border-r border-border bg-void-panel flex flex-col">
        <div className="p-6 border-b border-border">
          <h1 className="text-2xl font-semibold text-solar tracking-tight">
            The Aetherium 🜂
          </h1>
          <p className="text-sm text-aura-muted mt-1">Where Ki becomes living lore ✨</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <button
            onClick={() => {
              setShowNewRealm(true)
              setSelectedScrollId(null)
            }}
            className="w-full py-3 px-4 mb-4 rounded-lg bg-solar text-void font-semibold hover:bg-solar-soft transition-colors min-h-[64px]"
          >
            + New Realm
          </button>

          {showNewRealm ? (
            <RealmForm
              onCreated={(realm) => {
                setSelectedRealmId(realm.id)
                setShowNewRealm(false)
              }}
              onCancel={() => setShowNewRealm(false)}
            />
          ) : (
            <RealmList
              realms={realms ?? []}
              selectedId={selectedRealmId}
              onSelect={(id) => {
                setSelectedRealmId(id)
                setSelectedScrollId(null)
              }}
            />
          )}
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 bg-void-soft">
        {selectedRealm ? (
          <>
            <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-void-panel">
              <div>
                <h2 className="text-lg font-medium text-solar-soft">{selectedRealm.name}</h2>
                <p className="text-xs text-aura-muted">{selectedRealm.description}</p>
              </div>
            </header>

            <div className="flex-1 flex overflow-hidden">
              <div className="w-72 border-r border-border bg-void-panel flex flex-col">
                <ScrollList
                  realmId={selectedRealm.id}
                  selectedId={selectedScrollId}
                  templateType={selectedRealm.templateType}
                  onSelect={setSelectedScrollId}
                  onCreate={(scroll) => setSelectedScrollId(scroll.id)}
                />
              </div>

              <div className="flex-1 overflow-y-auto">
                {selectedScrollId ? (
                  <ScrollEditor scrollId={selectedScrollId} realm={selectedRealm} />
                ) : (
                  <div className="h-full flex items-center justify-center text-aura-muted">
                    <p>Select a Scroll to begin weaving, or create a new one 💫</p>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-aura-muted">
            <p className="text-xl mb-2">Welcome to The Aetherium 🜂</p>
            <p>Create your first Realm to begin receiving Ki 🌙</p>
          </div>
        )}
      </main>
    </div>
  )
}
