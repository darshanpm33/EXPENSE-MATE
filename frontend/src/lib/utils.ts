import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = 'INR'): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(date: string | Date, format: 'short' | 'long' | 'relative' = 'short'): string {
  const d = new Date(date)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor(diff / (1000 * 60))

  if (format === 'relative') {
    if (minutes < 1) return 'just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days < 7) return `${days}d ago`
    if (days < 30) return `${Math.floor(days / 7)}w ago`
    return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
  }

  if (format === 'long') {
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
  }

  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function formatNumber(n: number): string {
  if (n >= 1_00_00_000) return `${(n / 1_00_00_000).toFixed(1)}Cr`
  if (n >= 1_00_000) return `${(n / 1_00_000).toFixed(1)}L`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function getAvatarColor(name: string): string {
  const colors = [
    '#6C63FF', '#F59E0B', '#10B981', '#EF4444',
    '#3B82F6', '#EC4899', '#A855F7', '#F97316',
    '#14B8A6', '#8B5CF6',
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length) + '…'
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 11)
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export const EXPENSE_CATEGORIES = [
  { value: 'food', label: 'Food & Dining', icon: '🍽️', color: '#F97316' },
  { value: 'transport', label: 'Transport', icon: '🚗', color: '#3B82F6' },
  { value: 'entertainment', label: 'Entertainment', icon: '🎬', color: '#A855F7' },
  { value: 'shopping', label: 'Shopping', icon: '🛍️', color: '#EC4899' },
  { value: 'accommodation', label: 'Accommodation', icon: '🏠', color: '#10B981' },
  { value: 'health', label: 'Health & Medical', icon: '💊', color: '#EF4444' },
  { value: 'education', label: 'Education', icon: '📚', color: '#F59E0B' },
  { value: 'utilities', label: 'Utilities', icon: '💡', color: '#6B7280' },
  { value: 'travel', label: 'Travel', icon: '✈️', color: '#06B6D4' },
  { value: 'other', label: 'Other', icon: '💰', color: '#6C63FF' },
] as const

export const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
]

export const GROUP_MODES = [
  { value: 'general', label: 'General', icon: '👥' },
  { value: 'trip', label: 'Trip / Travel', icon: '✈️' },
  { value: 'hostel', label: 'Hostel / Home', icon: '🏠' },
  { value: 'event', label: 'Event', icon: '🎉' },
  { value: 'project', label: 'Project / Work', icon: '💼' },
  { value: 'family', label: 'Family', icon: '👨‍👩‍👧' },
]
