import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, Group, Expense, Settlement, Notification, ChatMessage } from '../types'
import {
  DEMO_USER, DEMO_GROUPS, DEMO_EXPENSES, DEMO_SETTLEMENTS,
  DEMO_NOTIFICATIONS, DEMO_CHAT_HISTORY, DEMO_MEMBERS
} from '../lib/mockData'

interface ThemeState {
  theme: 'dark' | 'light'
  toggleTheme: () => void
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (user: User) => void
  logout: () => void
  updateUser: (updates: Partial<User>) => void
}

interface DataState {
  groups: Group[]
  expenses: Expense[]
  settlements: Settlement[]
  members: User[]
  notifications: Notification[]
  unreadCount: number
  setGroups: (groups: Group[]) => void
  addGroup: (group: Group) => void
  updateGroup: (id: string, updates: Partial<Group>) => void
  deleteGroup: (id: string) => void
  setExpenses: (expenses: Expense[]) => void
  addExpense: (expense: Expense) => void
  updateExpense: (id: string, updates: Partial<Expense>) => void
  deleteExpense: (id: string) => void
  addSettlement: (s: Settlement) => void
  updateSettlement: (id: string, updates: Partial<Settlement>) => void
  markNotificationRead: (id: string) => void
  markAllRead: () => void
}

interface UIState {
  sidebarOpen: boolean
  activeGroup: string | null
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setActiveGroup: (id: string | null) => void
}

interface ChatState {
  messages: ChatMessage[]
  isTyping: boolean
  addMessage: (msg: ChatMessage) => void
  setTyping: (typing: boolean) => void
  clearChat: () => void
}

// ----- Theme Store -----
export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'dark',
      toggleTheme: () =>
        set((s) => {
          const next = s.theme === 'dark' ? 'light' : 'dark'
          document.documentElement.classList.toggle('light', next === 'light')
          return { theme: next }
        }),
    }),
    { name: 'expensemate-theme' }
  )
)

// ----- Auth Store -----
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      login: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
      updateUser: (updates) =>
        set((s) => ({ user: s.user ? { ...s.user, ...updates } : s.user })),
    }),
    { name: 'expensemate-auth' }
  )
)

// ----- Data Store -----
export const useDataStore = create<DataState>()((set) => ({
  groups: DEMO_GROUPS as Group[],
  expenses: DEMO_EXPENSES as Expense[],
  settlements: DEMO_SETTLEMENTS as Settlement[],
  members: DEMO_MEMBERS as User[],
  notifications: DEMO_NOTIFICATIONS as Notification[],
  unreadCount: DEMO_NOTIFICATIONS.filter(n => !n.read).length,

  setGroups: (groups) => set({ groups }),
  addGroup: (group) => set((s) => ({ groups: [group, ...s.groups] })),
  updateGroup: (id, updates) =>
    set((s) => ({ groups: s.groups.map(g => g.id === id ? { ...g, ...updates } : g) })),
  deleteGroup: (id) => set((s) => ({ groups: s.groups.filter(g => g.id !== id) })),

  setExpenses: (expenses) => set({ expenses }),
  addExpense: (expense) => set((s) => ({ expenses: [expense, ...s.expenses] })),
  updateExpense: (id, updates) =>
    set((s) => ({ expenses: s.expenses.map(e => e.id === id ? { ...e, ...updates } : e) })),
  deleteExpense: (id) =>
    set((s) => ({ expenses: s.expenses.filter(e => e.id !== id) })),

  addSettlement: (s) => set((state) => ({ settlements: [...state.settlements, s] })),
  updateSettlement: (id, updates) =>
    set((s) => ({ settlements: s.settlements.map(x => x.id === id ? { ...x, ...updates } : x) })),

  markNotificationRead: (id) =>
    set((s) => {
      const notifications = s.notifications.map(n => n.id === id ? { ...n, read: true } : n)
      return { notifications, unreadCount: notifications.filter(n => !n.read).length }
    }),
  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map(n => ({ ...n, read: true })),
      unreadCount: 0,
    })),
}))

// ----- UI Store -----
export const useUIStore = create<UIState>()((set) => ({
  sidebarOpen: true,
  activeGroup: null,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setActiveGroup: (id) => set({ activeGroup: id }),
}))

// ----- Chat Store -----
export const useChatStore = create<ChatState>()((set) => ({
  messages: DEMO_CHAT_HISTORY,
  isTyping: false,
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  setTyping: (typing) => set({ isTyping: typing }),
  clearChat: () => set({ messages: DEMO_CHAT_HISTORY }),
}))
