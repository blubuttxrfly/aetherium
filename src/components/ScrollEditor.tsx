import { useEffect, useRef, useState, useCallback } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Image from '@tiptap/extension-image'
import { Bold, Italic, List, Heading1, Heading2 } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Scroll, type Realm } from '../lib/db'
import { realmTemplateFields } from '../lib/templates'

function useDebounce<T extends (...args: Parameters<T>) => ReturnType<T>>(
  fn: T,
  delay: number
) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  return useCallback(
    (...args: Parameters<T>) => {
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => fn(...args), delay)
    },
    [fn, delay]
  )
}

export function ScrollEditor({ scrollId, realm }: { scrollId: string; realm: Realm }) {
  const scroll = useLiveQuery(() => db.scrolls.get(scrollId), [scrollId])
  const [title, setTitle] = useState('')
  const [templateFields, setTemplateFields] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<number | null>(null)
  const pendingUpdates = useRef<Partial<Scroll>>({})

  const flushSave = useDebounce(async () => {
    if (!scroll || Object.keys(pendingUpdates.current).length === 0) return
    setSaving(true)
    await db.scrolls.update(scrollId, {
      ...pendingUpdates.current,
      updatedAt: Date.now(),
    })
    await db.realms.update(realm.id, { updatedAt: Date.now() })
    pendingUpdates.current = {}
    setLastSaved(Date.now())
    setSaving(false)
  }, 600)

  const queueUpdate = useCallback(
    (updates: Partial<Scroll>) => {
      pendingUpdates.current = { ...pendingUpdates.current, ...updates }
      flushSave()
    },
    [flushSave]
  )

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Placeholder.configure({
        placeholder: 'Begin weaving your Ki here...',
      }),
    ],
    content: { type: 'doc', content: [{ type: 'paragraph' }] },
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none p-6 min-h-[300px] focus:outline-none',
      },
    },
    autofocus: 'end',
  })

  // Load scroll into editor when it changes
  useEffect(() => {
    if (scroll && editor) {
      setTitle(scroll.title)
      setTemplateFields(scroll.templateFields ?? {})
      if (editor.isEmpty || JSON.stringify(editor.getJSON()) !== JSON.stringify(scroll.content)) {
        editor.commands.setContent(scroll.content)
      }
    }
  }, [scroll, editor])

  // Auto-save on title change
  useEffect(() => {
    if (scroll && title !== scroll.title) {
      queueUpdate({ title })
    }
  }, [title, scroll, queueUpdate])

  // Auto-save on template fields change
  useEffect(() => {
    if (scroll) {
      queueUpdate({ templateFields })
    }
  }, [templateFields, scroll, queueUpdate])

  // Auto-save on editor content change
  useEffect(() => {
    if (!editor) return

    const handler = () => {
      queueUpdate({ content: editor.getJSON() })
    }

    editor.on('update', handler)
    return () => {
      editor.off('update', handler)
    }
  }, [editor, queueUpdate])

  const fieldNames = realmTemplateFields(realm.templateType)

  if (!scroll || !editor) {
    return (
      <div className="h-full flex items-center justify-center text-aura-muted">
        Opening the Scroll... ✨
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="h-12 border-b border-border bg-void-panel flex items-center px-4 gap-2">
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 rounded ${editor.isActive('bold') ? 'bg-solar/20 text-solar' : 'text-aura-muted hover:text-aura'}`}
          title="Bold"
        >
          <Bold size={18} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 rounded ${editor.isActive('italic') ? 'bg-solar/20 text-solar' : 'text-aura-muted hover:text-aura'}`}
          title="Italic"
        >
          <Italic size={18} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-2 rounded ${editor.isActive('bulletList') ? 'bg-solar/20 text-solar' : 'text-aura-muted hover:text-aura'}`}
          title="Bullet list"
        >
          <List size={18} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={`p-2 rounded ${editor.isActive('heading', { level: 1 }) ? 'bg-solar/20 text-solar' : 'text-aura-muted hover:text-aura'}`}
          title="Heading 1"
        >
          <Heading1 size={18} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`p-2 rounded ${editor.isActive('heading', { level: 2 }) ? 'bg-solar/20 text-solar' : 'text-aura-muted hover:text-aura'}`}
          title="Heading 2"
        >
          <Heading2 size={18} />
        </button>
        <div className="flex-1" />
        <span className="text-xs text-aura-muted">
          {saving ? 'Weaving...' : lastSaved ? `Saved at ${new Date(lastSaved).toLocaleTimeString()}` : 'Ready to receive Ki'}
        </span>
      </div>

      {/* Title */}
      <div className="px-8 pt-8 pb-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Scroll Title"
          className="w-full bg-transparent text-3xl font-semibold text-solar placeholder:text-aura-muted focus:outline-none"
        />
      </div>

      {/* Template fields */}
      {fieldNames.length > 0 && (
        <div className="px-8 py-4 grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-border/50">
          {fieldNames.map((field) => {
            const fieldId = `field-${field}`
            const labelText = field.replace(/([A-Z])/g, ' $1').trim()
            return (
              <div key={field}>
                <label
                  htmlFor={fieldId}
                  className="block text-sm font-medium text-aura-soft mb-1 capitalize"
                >
                  {labelText}
                </label>
                <input
                  id={fieldId}
                  type="text"
                  value={templateFields[field] ?? ''}
                  onChange={(e) =>
                    setTemplateFields((prev) => ({ ...prev, [field]: e.target.value }))
                  }
                  className="w-full rounded-lg border border-border bg-void-panel px-3 py-2 text-aura placeholder:text-aura-muted focus:border-solar focus:outline-none"
                />
              </div>
            )
          })}
        </div>
      )}

      {/* Editor */}
      <div className="flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
