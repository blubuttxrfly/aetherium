export const REALM_TEMPLATES = {
  'free-scroll': {
    label: 'Free Scroll',
    description: 'Open creative writing space for any form of Ki.',
    fields: [] as string[],
  },
  'quantum-projection': {
    label: 'Quantum Projection',
    description: 'Record journeys across realms, beings, and messages.',
    fields: ['realmVisited', 'beingsEncountered', 'messageReceived'],
  },
  reading: {
    label: 'Reading',
    description: 'Document tarot, oracle, astrological, or intuitive readings.',
    fields: ['readingType', 'querent', 'spreadMethod', 'interpretation'],
  },
  'energy-healing': {
    label: 'Energy Healing',
    description: 'Record healing sessions, modalities, and impressions.',
    fields: ['recipient', 'modality', 'notes', 'beforeAfter'],
  },
  channelling: {
    label: 'Channelling',
    description: 'Hold channeled messages, sources, and verification notes.',
    fields: ['source', 'message', 'verificationFeelings'],
  },
} as const

export type RealmTemplateKey = keyof typeof REALM_TEMPLATES

export function realmTemplateLabel(key: RealmTemplateKey): string {
  return REALM_TEMPLATES[key].label
}

export function realmTemplateFields(key: RealmTemplateKey): string[] {
  return [...REALM_TEMPLATES[key].fields]
}
