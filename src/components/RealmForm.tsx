import { useState } from 'react'
import { db, type Realm } from '../lib/db'
import { REALM_TEMPLATES, type RealmTemplateKey } from '../lib/templates'

const TEMPLATE_OPTIONS = Object.entries(REALM_TEMPLATES).map(([key, meta]) => ({
  key: key as RealmTemplateKey,
  ...meta,
}))

export function RealmForm({
  onCreated,
  onCancel,
}: {
  onCreated: (realm: Realm) => void
  onCancel: () => void
}) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [template, setTemplate] = useState<RealmTemplateKey>('free-scroll')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || isSubmitting) return

    setIsSubmitting(true)
    const now = Date.now()
    const realm: Realm = {
      id: crypto.randomUUID(),
      name: name.trim(),
      description: description.trim(),
      templateType: template,
      createdAt: now,
      updatedAt: now,
    }

    await db.realms.add(realm)
    onCreated(realm)
    setIsSubmitting(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="realm-name" className="block text-sm font-medium text-aura-soft mb-1">
          Realm Name
        </label>
        <input
          id="realm-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Quantum Journeys"
          className="w-full rounded-lg border border-border bg-void-soft px-3 py-2 text-aura placeholder:text-aura-muted focus:border-solar focus:outline-none"
          autoFocus
        />
      </div>

      <div>
        <label htmlFor="realm-desc" className="block text-sm font-medium text-aura-soft mb-1">
          Description
        </label>
        <textarea
          id="realm-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What Ki will this Realm hold?"
          rows={3}
          className="w-full rounded-lg border border-border bg-void-soft px-3 py-2 text-aura placeholder:text-aura-muted focus:border-solar focus:outline-none resize-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-aura-soft mb-2">Template</label>
        <div className="space-y-2">
          {TEMPLATE_OPTIONS.map((option) => {
            const radioId = `template-${option.key}`
            return (
              <label
                key={option.key}
                htmlFor={radioId}
                className={`flex items-start gap-3 cursor-pointer rounded-lg border p-3 transition-colors ${
                  template === option.key
                    ? 'border-solar bg-solar/10'
                    : 'border-border bg-void-soft hover:border-solar/50'
                }`}
              >
                <input
                  id={radioId}
                  type="radio"
                  name="realm-template"
                  value={option.key}
                  checked={template === option.key}
                  onChange={() => setTemplate(option.key)}
                  className="mt-1 h-4 w-4 accent-solar flex-shrink-0 cursor-pointer"
                />
                <div>
                  <p className="font-medium text-aura-soft">{option.label}</p>
                  <p className="text-xs text-aura-muted">{option.description}</p>
                </div>
              </label>
            )
          })}
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={!name.trim() || isSubmitting}
          className="flex-1 py-2 px-4 rounded-lg bg-solar text-void font-semibold hover:bg-solar-soft disabled:opacity-50 disabled:cursor-not-allowed min-h-[64px]"
        >
          Create Realm
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2 px-4 rounded-lg border border-border text-aura-soft hover:bg-void-soft min-h-[64px]"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
