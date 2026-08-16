// Global TypeScript types for ExpenseMate

export type SplitType = 'equal' | 'percentage' | 'exact' | 'shares' | 'item' | 'custom'
export type GroupMode = 'general' | 'trip' | 'hostel' | 'event' | 'project' | 'family'
export type ExpenseCategory =
  | 'food' | 'transport' | 'entertainment' | 'shopping'
  | 'accommodation' | 'health' | 'education' | 'utilities'
  | 'travel' | 'other'
export type SettlementStatus = 'pending' | 'partial' | 'completed' | 'overdue'
export type BadgeType =
  | 'budget_master' | 'early_payer' | 'perfect_settler'
  | 'group_sponsor' | 'debt_free' | 'top_contributor'
export type NotificationType =
  | 'payment_reminder' | 'settlement_due' | 'budget_warning'
  | 'overspending' | 'daily_summary' | 'ai_insight' | 'group_activity'

export interface User {
  id: string
  name: string
  email: string
  avatar: string | null
  phone?: string
  financial_score?: number
  badges?: BadgeType[]
  total_paid?: number
  total_owed?: number
  total_owe?: number
  created_at?: string
}

export interface Group {
  id: string
  name: string
  description?: string
  mode: GroupMode
  currency: string
  members: string[]
  total_expenses: number
  your_share: number
  you_owe: number
  you_are_owed: number
  created_at: string
  is_settled: boolean
  color: string
  admin_id?: string
  avatar?: string | null
  invite_code?: string
}

export interface ExpenseSplit {
  user_id: string
  amount: number
  percentage?: number
  shares?: number
  is_paid?: boolean
}

export interface ExpenseItem {
  id: string
  name: string
  quantity: number
  price: number
  assigned_to?: string[]
}

export interface Expense {
  id: string
  group_id: string
  title: string
  category: ExpenseCategory
  amount: number
  currency: string
  paid_by: string
  split_type: SplitType
  splits?: ExpenseSplit[]
  items?: ExpenseItem[]
  date: string
  notes?: string
  receipt_url?: string | null
  tags?: string[]
  members: string[]
  is_recurring?: boolean
  recurrence?: 'daily' | 'weekly' | 'monthly'
  location?: string
}

export interface Settlement {
  id: string
  group_id: string
  from_user: string
  to_user: string
  amount: number
  status: SettlementStatus
  due_date?: string
  paid_at?: string
  payment_method?: string
  reference?: string
}

export interface Badge {
  id: BadgeType
  label: string
  icon: string
  description: string
  earned: boolean
  rarity: 'bronze' | 'silver' | 'gold' | 'platinum'
}

export interface Notification {
  id: string
  type: NotificationType
  message: string
  time: string
  read: boolean
  icon: string
  data?: Record<string, unknown>
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  isLoading?: boolean
}

export interface AIInsight {
  id: string
  type: 'warning' | 'success' | 'info' | 'danger'
  title: string
  description: string
  action?: string
  icon: string
}

export interface OcrResult {
  merchant: string
  date: string
  time?: string
  total: number
  tax?: number
  gst?: number
  discount?: number
  payment_method?: string
  items: Array<{ name: string; quantity: number; price: number }>
  confidence: number
  raw_text?: string
}

export interface BudgetPrediction {
  category: string
  predicted: number
  current: number
  budget?: number
  trend: 'up' | 'down' | 'stable'
  confidence: number
}

export interface DebtGraph {
  nodes: Array<{ id: string; name: string; balance: number }>
  edges: Array<{ from: string; to: string; amount: number }>
}
