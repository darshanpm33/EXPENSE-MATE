import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Filter, SortDesc, Trash2, Edit, ChevronDown } from 'lucide-react'
import { useDataStore, useAuthStore } from '../store'
import { EXPENSE_CATEGORIES, getAvatarColor, getInitials, formatDate } from '../lib/utils'
import AddExpenseModal from '../components/expenses/AddExpenseModal'
import { toast } from 'sonner'

type SortKey = 'date' | 'amount' | 'title'

export default function ExpensesPage() {
  const { expenses, groups, members, deleteExpense } = useDataStore()
  const { user } = useAuthStore()
  const [showAdd, setShowAdd] = useState(false)
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState<string>('all')
  const [groupFilter, setGroupFilter] = useState<string>('all')
  const [sortKey, setSortKey] = useState<SortKey>('date')
  const [sortDesc, setSortDesc] = useState(true)
  const [showFilters, setShowFilters] = useState(false)

  const filtered = expenses
    .filter(e => {
      if (catFilter !== 'all' && e.category !== catFilter) return false
      if (groupFilter !== 'all' && e.group_id !== groupFilter) return false
      if (search && !e.title.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
    .sort((a, b) => {
      let cmp = 0
      if (sortKey === 'date') cmp = new Date(b.date).getTime() - new Date(a.date).getTime()
      if (sortKey === 'amount') cmp = b.amount - a.amount
      if (sortKey === 'title') cmp = a.title.localeCompare(b.title)
      return sortDesc ? cmp : -cmp
    })

  const totalFiltered = filtered.reduce((s, e) => s + e.amount, 0)

  function handleDelete(id: string, title: string) {
    deleteExpense(id)
    toast.success(`Deleted "${title}"`)
  }

  return (
    <div className="p-6 pb-28 lg:pb-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Expenses</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {filtered.length} expenses · Total: ₹{totalFiltered.toLocaleString('en-IN')}
          </p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Expense
        </button>
      </div>

      {/* Search + Filter bar */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search expenses..."
            className="input-field pl-9"
          />
        </div>
        <button
          onClick={() => setShowFilters(p => !p)}
          className={`btn-secondary gap-2 ${showFilters ? 'ring-2 ring-primary-500' : ''}`}
        >
          <Filter className="w-4 h-4" /> Filters
        </button>
        <button
          onClick={() => setSortDesc(p => !p)}
          className="btn-icon"
          title="Toggle sort"
        >
          <SortDesc className={`w-4 h-4 transition-transform ${sortDesc ? '' : 'rotate-180'}`} />
        </button>
      </div>

      {/* Filter panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-4"
          >
            <div className="glass-card p-4 space-y-4">
              {/* Category filter */}
              <div>
                <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>CATEGORY</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setCatFilter('all')}
                    className={`badge ${catFilter === 'all' ? 'badge-primary' : 'badge-muted'} cursor-pointer`}
                  >
                    All
                  </button>
                  {EXPENSE_CATEGORIES.map(cat => (
                    <button
                      key={cat.value}
                      onClick={() => setCatFilter(catFilter === cat.value ? 'all' : cat.value)}
                      className={`badge cursor-pointer ${catFilter === cat.value ? 'badge-primary' : 'badge-muted'}`}
                    >
                      {cat.icon} {cat.label.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Group filter */}
              <div>
                <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>GROUP</p>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setGroupFilter('all')}
                    className={`badge cursor-pointer ${groupFilter === 'all' ? 'badge-primary' : 'badge-muted'}`}>
                    All Groups
                  </button>
                  {groups.map(g => (
                    <button key={g.id} onClick={() => setGroupFilter(groupFilter === g.id ? 'all' : g.id)}
                      className={`badge cursor-pointer ${groupFilter === g.id ? 'badge-primary' : 'badge-muted'}`}>
                      {g.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div>
                <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>SORT BY</p>
                <div className="flex gap-2">
                  {(['date', 'amount', 'title'] as SortKey[]).map(key => (
                    <button key={key} onClick={() => setSortKey(key)}
                      className={`badge capitalize cursor-pointer ${sortKey === key ? 'badge-primary' : 'badge-muted'}`}>
                      {key}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expense list */}
      {filtered.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center py-20 text-center">
          <p className="text-4xl mb-3">💸</p>
          <p className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
            {search || catFilter !== 'all' ? 'No matching expenses' : 'No expenses yet'}
          </p>
          <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
            {search || catFilter !== 'all' ? 'Try clearing filters' : 'Add your first expense'}
          </p>
          {!search && catFilter === 'all' && (
            <button onClick={() => setShowAdd(true)} className="btn-primary">Add Expense</button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence>
            {filtered.map((exp, i) => {
              const cat = EXPENSE_CATEGORIES.find(c => c.value === exp.category)
              const payer = members.find(m => m.id === exp.paid_by)
              const group = groups.find(g => g.id === exp.group_id)
              const isMyExpense = exp.paid_by === user?.id
              const perPerson = (exp.amount / (exp.members?.length || 1)).toFixed(0)

              return (
                <motion.div
                  key={exp.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: i * 0.03 }}
                  className="glass-card p-4 hover:scale-[1.005] transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    {/* Category icon */}
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
                      style={{ background: `${cat?.color}20`, border: `1px solid ${cat?.color}30` }}>
                      {cat?.icon || '💰'}
                    </div>

                    {/* Main info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>{exp.title}</p>
                        {isMyExpense && <span className="badge-primary badge flex-shrink-0">You paid</span>}
                        {exp.is_recurring && <span className="badge-accent badge flex-shrink-0">🔄 Recurring</span>}
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {payer?.name} · {group?.name} · {formatDate(exp.date, 'relative')}
                        </span>
                        <span className="text-xs capitalize badge-muted badge">{exp.category}</span>
                        {exp.tags?.map((t, idx) => (
                          <span key={`${exp.id}-tag-${t}-${idx}`} className="text-2xs badge-muted badge">{t}</span>
                        ))}
                      </div>
                    </div>

                    {/* Amount */}
                    <div className="text-right flex-shrink-0">
                      <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                        ₹{exp.amount.toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        ₹{perPerson}/person · {exp.split_type}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(exp.id, exp.title) }}
                        className="btn-icon w-8 h-8"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                      </button>
                    </div>
                  </div>

                  {exp.notes && (
                    <div className="mt-3 pl-16">
                      <p className="text-xs italic" style={{ color: 'var(--text-muted)' }}>"{exp.notes}"</p>
                    </div>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}

      <button onClick={() => setShowAdd(true)} className="fab lg:hidden">
        <Plus className="w-6 h-6 text-white" />
      </button>

      <AddExpenseModal open={showAdd} onClose={() => setShowAdd(false)} />
    </div>
  )
}
