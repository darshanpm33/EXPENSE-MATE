// Mock data for demo mode — realistic ExpenseMate data
import { generateId } from './utils'

export const DEMO_USER = {
  id: 'user-1',
  name: 'Arjun Sharma',
  email: 'arjun@example.com',
  avatar: null,
  financial_score: 78,
  badges: ['budget_master', 'early_payer', 'perfect_settler'],
  total_paid: 14850,
  total_owed: 3200,
  total_owe: 1450,
}

export const DEMO_MEMBERS = [
  { id: 'user-1', name: 'Arjun Sharma', email: 'arjun@example.com', avatar: null },
  { id: 'user-2', name: 'Priya Nair', email: 'priya@example.com', avatar: null },
  { id: 'user-3', name: 'Rahul Mehta', email: 'rahul@example.com', avatar: null },
  { id: 'user-4', name: 'Sneha Iyer', email: 'sneha@example.com', avatar: null },
  { id: 'user-5', name: 'Alex Thomas', email: 'alex@example.com', avatar: null },
  { id: 'user-6', name: 'Karan Gupta', email: 'karan@example.com', avatar: null },
]

export const DEMO_GROUPS = [
  {
    id: 'grp-1',
    name: 'Goa Trip 🏖️',
    description: 'Beach vacation — March 2025',
    mode: 'trip',
    currency: 'INR',
    members: ['user-1', 'user-2', 'user-3', 'user-4'],
    total_expenses: 28400,
    your_share: 7100,
    you_owe: 1450,
    you_are_owed: 0,
    created_at: '2025-03-01',
    is_settled: false,
    color: '#6C63FF',
  },
  {
    id: 'grp-2',
    name: 'Hostel Room 4B 🏠',
    description: 'Monthly shared expenses',
    mode: 'hostel',
    currency: 'INR',
    members: ['user-1', 'user-5', 'user-6'],
    total_expenses: 9600,
    your_share: 3200,
    you_owe: 0,
    you_are_owed: 1800,
    created_at: '2025-01-01',
    is_settled: false,
    color: '#10B981',
  },
  {
    id: 'grp-3',
    name: 'Startup Team Lunches 💼',
    description: 'Weekly team lunches and snacks',
    mode: 'project',
    currency: 'INR',
    members: ['user-1', 'user-2', 'user-3', 'user-5', 'user-6'],
    total_expenses: 15600,
    your_share: 3120,
    you_owe: 0,
    you_are_owed: 1400,
    created_at: '2025-02-01',
    is_settled: false,
    color: '#F59E0B',
  },
  {
    id: 'grp-4',
    name: 'Diwali Party 🎉',
    description: 'Annual office Diwali celebration',
    mode: 'event',
    currency: 'INR',
    members: ['user-1', 'user-2', 'user-3', 'user-4', 'user-5', 'user-6'],
    total_expenses: 18000,
    your_share: 3000,
    you_owe: 0,
    you_are_owed: 0,
    created_at: '2024-11-01',
    is_settled: true,
    color: '#EF4444',
  },
]

export const DEMO_EXPENSES = [
  {
    id: 'exp-1',
    group_id: 'grp-1',
    title: 'Hotel Booking — 3 nights',
    category: 'accommodation',
    amount: 9600,
    currency: 'INR',
    paid_by: 'user-1',
    split_type: 'equal',
    date: '2025-03-02',
    notes: 'Booked on MakeMyTrip. Check-in March 3.',
    receipt_url: null,
    tags: ['hotel', 'pre-paid'],
    members: ['user-1', 'user-2', 'user-3', 'user-4'],
  },
  {
    id: 'exp-2',
    group_id: 'grp-1',
    title: 'Beach dinner at Thalassa',
    category: 'food',
    amount: 4200,
    currency: 'INR',
    paid_by: 'user-2',
    split_type: 'equal',
    date: '2025-03-03',
    notes: 'Amazing seafood!',
    receipt_url: null,
    tags: ['dinner', 'restaurant'],
    members: ['user-1', 'user-2', 'user-3', 'user-4'],
  },
  {
    id: 'exp-3',
    group_id: 'grp-1',
    title: 'Bike rentals',
    category: 'transport',
    amount: 2800,
    currency: 'INR',
    paid_by: 'user-3',
    split_type: 'equal',
    date: '2025-03-04',
    notes: '2 bikes × 2 days',
    receipt_url: null,
    tags: ['transport', 'bikes'],
    members: ['user-1', 'user-2', 'user-3', 'user-4'],
  },
  {
    id: 'exp-4',
    group_id: 'grp-2',
    title: 'Monthly groceries',
    category: 'shopping',
    amount: 3200,
    currency: 'INR',
    paid_by: 'user-1',
    split_type: 'equal',
    date: '2025-07-01',
    notes: 'BigBasket order',
    receipt_url: null,
    tags: ['groceries', 'monthly'],
    members: ['user-1', 'user-5', 'user-6'],
  },
  {
    id: 'exp-5',
    group_id: 'grp-2',
    title: 'Internet bill',
    category: 'utilities',
    amount: 1200,
    currency: 'INR',
    paid_by: 'user-1',
    split_type: 'equal',
    date: '2025-07-05',
    notes: 'JioFiber 300 Mbps',
    receipt_url: null,
    tags: ['utilities', 'internet'],
    members: ['user-1', 'user-5', 'user-6'],
  },
  {
    id: 'exp-6',
    group_id: 'grp-3',
    title: 'Team lunch — Barbecue Nation',
    category: 'food',
    amount: 4800,
    currency: 'INR',
    paid_by: 'user-2',
    split_type: 'equal',
    date: '2025-07-18',
    notes: 'Great team lunch!',
    receipt_url: null,
    tags: ['lunch', 'team'],
    members: ['user-1', 'user-2', 'user-3', 'user-5', 'user-6'],
  },
]

export const DEMO_SETTLEMENTS = [
  {
    id: 'set-1',
    group_id: 'grp-1',
    from_user: 'user-1',
    to_user: 'user-2',
    amount: 1450,
    status: 'pending',
    due_date: '2025-08-01',
  },
  {
    id: 'set-2',
    group_id: 'grp-2',
    from_user: 'user-5',
    to_user: 'user-1',
    amount: 1400,
    status: 'pending',
    due_date: '2025-08-05',
  },
  {
    id: 'set-3',
    group_id: 'grp-2',
    from_user: 'user-6',
    to_user: 'user-1',
    amount: 400,
    status: 'pending',
    due_date: '2025-08-05',
  },
]

export const DEMO_MONTHLY_SPENDING = [
  { month: 'Feb', amount: 4200, budget: 6000 },
  { month: 'Mar', amount: 11800, budget: 6000 },
  { month: 'Apr', amount: 3400, budget: 6000 },
  { month: 'May', amount: 5600, budget: 6000 },
  { month: 'Jun', amount: 7200, budget: 6000 },
  { month: 'Jul', amount: 4800, budget: 6000 },
]

export const DEMO_CATEGORY_BREAKDOWN = [
  { name: 'Food', value: 38, amount: 6840, color: '#F97316' },
  { name: 'Accommodation', value: 25, amount: 4500, color: '#10B981' },
  { name: 'Transport', value: 18, amount: 3240, color: '#3B82F6' },
  { name: 'Shopping', value: 10, amount: 1800, color: '#EC4899' },
  { name: 'Utilities', value: 6, amount: 1080, color: '#6B7280' },
  { name: 'Other', value: 3, amount: 540, color: '#6C63FF' },
]

export const DEMO_WEEKLY_TREND = [
  { day: 'Mon', amount: 480 },
  { day: 'Tue', amount: 320 },
  { day: 'Wed', amount: 860 },
  { day: 'Thu', amount: 240 },
  { day: 'Fri', amount: 1200 },
  { day: 'Sat', amount: 2100 },
  { day: 'Sun', amount: 980 },
]

export const DEMO_AI_INSIGHTS = [
  {
    id: 'ins-1',
    type: 'warning',
    title: 'Food spending up 42%',
    description: 'You spent ₹6,840 on food this month — 42% more than last month. Weekend dining is the main driver.',
    action: 'Set a food budget',
    icon: '🍽️',
  },
  {
    id: 'ins-2',
    type: 'success',
    title: 'Potential savings: ₹900',
    description: 'Based on your spending patterns, you can save ₹900 by cutting weekend restaurant visits by 2.',
    action: 'See details',
    icon: '💰',
  },
  {
    id: 'ins-3',
    type: 'info',
    title: 'Next month prediction: ₹5,400',
    description: 'Based on July trends, your August expenses are predicted to be ₹5,400 — 12% less than June.',
    action: 'View forecast',
    icon: '📊',
  },
  {
    id: 'ins-4',
    type: 'info',
    title: 'Settlement reminder',
    description: 'You owe Priya ₹1,450 from the Goa trip. Settlement due in 8 days.',
    action: 'Pay now',
    icon: '⏰',
  },
]

export const DEMO_BADGES = [
  { id: 'budget_master', label: 'Budget Master', icon: '🏆', description: 'Stayed within budget 3 months in a row', earned: true, rarity: 'gold' },
  { id: 'early_payer', label: 'Early Payer', icon: '⚡', description: 'Settled debts within 24 hours 5 times', earned: true, rarity: 'silver' },
  { id: 'perfect_settler', label: 'Perfect Settler', icon: '✅', description: 'Never missed a settlement deadline', earned: true, rarity: 'gold' },
  { id: 'group_sponsor', label: 'Group Sponsor', icon: '💫', description: 'Paid for the group 10+ times', earned: false, rarity: 'platinum' },
  { id: 'debt_free', label: 'Debt Free', icon: '🎯', description: 'Had zero outstanding debts for a full month', earned: false, rarity: 'silver' },
  { id: 'top_contributor', label: 'Top Contributor', icon: '🌟', description: 'Contributed the most in a group', earned: false, rarity: 'bronze' },
]

export const DEMO_LEADERBOARD = [
  { rank: 1, user: DEMO_MEMBERS[1], score: 94, trend: 'up', paid: 18200 },
  { rank: 2, user: DEMO_MEMBERS[0], score: 78, trend: 'up', paid: 14850 },
  { rank: 3, user: DEMO_MEMBERS[2], score: 71, trend: 'down', paid: 12400 },
  { rank: 4, user: DEMO_MEMBERS[4], score: 65, trend: 'stable', paid: 9800 },
  { rank: 5, user: DEMO_MEMBERS[3], score: 58, trend: 'up', paid: 8600 },
]

export const DEMO_HEATMAP_DATA = (() => {
  const data: Record<string, number> = {}
  const now = new Date()
  for (let i = 180; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const key = d.toISOString().split('T')[0]
    // Simulate realistic spending patterns
    const dow = d.getDay()
    const isWeekend = dow === 0 || dow === 6
    const rand = Math.random()
    if (rand < 0.3) data[key] = 0
    else if (rand < 0.55) data[key] = isWeekend ? 3 : 1
    else if (rand < 0.75) data[key] = isWeekend ? 4 : 2
    else if (rand < 0.9) data[key] = isWeekend ? 4 : 3
    else data[key] = 4
  }
  return data
})()

export const DEMO_CHAT_HISTORY = [
  {
    id: 'c1',
    role: 'assistant' as const,
    content: "Hi Arjun! 👋 I'm your AI financial assistant. I can help you analyze spending, predict budgets, explain settlements, and suggest savings. What would you like to know?",
    timestamp: new Date(Date.now() - 60000).toISOString(),
  },
]

export const DEMO_NOTIFICATIONS = [
  { id: 'n1', type: 'payment_reminder', message: 'You owe Priya ₹1,450 from Goa Trip', time: '2h ago', read: false, icon: '💸' },
  { id: 'n2', type: 'budget_warning', message: 'Food spending has exceeded 80% of your budget', time: '5h ago', read: false, icon: '⚠️' },
  { id: 'n3', type: 'settlement', message: 'Alex paid you ₹400 for Hostel expenses', time: '1d ago', read: true, icon: '✅' },
  { id: 'n4', type: 'ai_insight', message: 'New AI insight: You can save ₹900 this month', time: '2d ago', read: true, icon: '🤖' },
  { id: 'n5', type: 'group_activity', message: 'Rahul added "Bike rentals" expense in Goa Trip', time: '3d ago', read: true, icon: '👥' },
]
