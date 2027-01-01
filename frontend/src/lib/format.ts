export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ')
}

export function formatNumber(value: number) {
  if (!Number.isFinite(value)) return '0'
  const fractionDigits = Math.abs(value - Math.round(value)) < 0.005 ? 0 : 2
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatNPR(value: number) {
  return `NPR ${formatNumber(value)}`
}

export function parseAmount(value: string | number) {
  const parsed = typeof value === 'number' ? value : parseFloat(value)
  return Number.isFinite(parsed) ? parsed : 0
}

const AVATAR_TONES = [
  'bg-mint text-[#0F5B47]',
  'bg-peach text-[#8A4A1E]',
  'bg-sky text-[#31527D]',
  'bg-lilac text-[#6D3F7D]',
] as const

export function avatarTone(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  return AVATAR_TONES[hash % AVATAR_TONES.length]
}

export function avatarLetter(name: string) {
  return (name.trim()[0] || '?').toUpperCase()
}

export function roomAbbr(name: string) {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => w && !['to', 'the', 'and', 'of', 'for'].includes(w.toLowerCase()))
  const source = words.length ? words : [name]
  return source
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || 'R'
}
