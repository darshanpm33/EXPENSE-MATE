import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Plus, Users, ChevronRight, Check, Settings, Link, QrCode, Trash2, Star } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { useDataStore, useAuthStore } from '../store'
import { GROUP_MODES, generateId, getAvatarColor, getInitials } from '../lib/utils'
import type { Group } from '../types'

const schema = z.object({
  name: z.string().min(1, 'Group name is required').max(50),
  description: z.string().optional(),
  mode: z.string().default('general'),
  currency: z.string().default('INR'),
})
type FormData = z.infer<typeof schema>

function GroupCard({ group, onClick }: { group: Group; onClick: () => void; key?: string }) {
  const { members } = useDataStore()
  const settledRatio = group.total_expenses > 0 ? 1 : 0

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -3 }}
      onClick={onClick}
      className="glass-card p-5 cursor-pointer overflow-hidden relative"
    >
      {/* Top accent */}
      <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl" style={{ background: group.color }} />

      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl font-bold"
            style={{ background: `${group.color}20`, border: `1px solid ${group.color}40` }}>
            {GROUP_MODES.find(m => m.value === group.mode)?.icon || '👥'}
          </div>
          <div>
            <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{group.name}</h3>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {GROUP_MODES.find(m => m.value === group.mode)?.label} · {group.members.length} members
            </p>
          </div>
        </div>
        {group.is_settled
          ? <span className="badge-success badge"><Check className="w-3 h-3" /> Settled</span>
          : <span className="badge-primary badge">Active</span>
        }
      </div>

      {group.description && (
        <p className="text-xs mb-4 truncate-2" style={{ color: 'var(--text-secondary)' }}>{group.description}</p>
      )}

      {/* Balance */}
      <div className="flex justify-between mb-4 p-3 rounded-xl" style={{ background: 'var(--glass)' }}>
        <div>
          <p className="text-2xs font-semibold" style={{ color: 'var(--text-muted)' }}>TOTAL</p>
          <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>₹{group.total_expenses.toLocaleString('en-IN')}</p>
        </div>
        {group.you_owe > 0 && (
          <div className="text-right">
            <p className="text-2xs font-semibold" style={{ color: 'var(--text-muted)' }}>YOU OWE</p>
            <p className="text-sm font-bold text-red-400">₹{group.you_owe.toLocaleString('en-IN')}</p>
          </div>
        )}
        {group.you_are_owed > 0 && (
          <div className="text-right">
            <p className="text-2xs font-semibold" style={{ color: 'var(--text-muted)' }}>OWED TO YOU</p>
            <p className="text-sm font-bold text-green-400">₹{group.you_are_owed.toLocaleString('en-IN')}</p>
          </div>
        )}
        {group.you_owe === 0 && group.you_are_owed === 0 && !group.is_settled && (
          <div className="text-right">
            <p className="text-2xs" style={{ color: 'var(--text-muted)' }}>Balanced</p>
          </div>
        )}
      </div>

      {/* Member avatars */}
      <div className="flex items-center justify-between">
        <div className="flex -space-x-2">
          {group.members.slice(0, 5).map((uid, i) => {
            const memberObj = members?.find(m => m.id === uid)
            const name = memberObj ? memberObj.name : uid
            return (
              <div key={uid} className="w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold text-white"
                style={{ background: getAvatarColor(name), borderColor: 'var(--bg-800)', zIndex: 5 - i }}>
                {getInitials(name)}
              </div>
            )
          })}
          {group.members.length > 5 && (
            <div className="w-7 h-7 rounded-full border-2 flex items-center justify-center text-2xs font-bold"
              style={{ background: 'var(--glass)', borderColor: 'var(--bg-800)', color: 'var(--text-muted)' }}>
              +{group.members.length - 5}
            </div>
          )}
        </div>
        <ChevronRight className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
      </div>
    </motion.div>
  )
}

function CreateGroupModal({ onClose }: { onClose: () => void }) {
  const { addGroup } = useDataStore()
  const { user } = useAuthStore()
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<any>({
    resolver: zodResolver(schema) as any,
    defaultValues: { mode: 'general', currency: 'INR' }
  })

  const onSubmit = (data: FormData) => {
    const group: Group = {
      id: `grp-${generateId()}`,
      name: data.name,
      description: data.description || '',
      mode: data.mode as Group['mode'],
      currency: data.currency,
      members: [user?.id || 'user-1'],
      total_expenses: 0,
      your_share: 0,
      you_owe: 0,
      you_are_owed: 0,
      created_at: new Date().toISOString(),
      is_settled: false,
      color: '#6C63FF',
      admin_id: user?.id,
      invite_code: generateId(),
    }
    addGroup(group)
    toast.success(`Group "${data.name}" created! 🎉`)
    onClose()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-md rounded-3xl p-6"
        style={{ background: 'var(--bg-800)', border: '1px solid var(--glass-border)' }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Create Group</h2>
          <button onClick={onClose} className="btn-icon"><Plus className="w-4 h-4 rotate-45" /></button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-muted)' }}>GROUP NAME *</label>
            <input {...register('name')} placeholder="e.g. Goa Trip 🏖️" className="input-field" autoFocus />
            {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-muted)' }}>DESCRIPTION</label>
            <textarea {...register('description')} placeholder="What's this group for?" rows={2} className="input-field resize-none" />
          </div>

          <div>
            <label className="text-xs font-semibold mb-2 block" style={{ color: 'var(--text-muted)' }}>GROUP TYPE</label>
            <div className="grid grid-cols-3 gap-2">
              {GROUP_MODES.map(mode => (
                <button
                  key={mode.value}
                  type="button"
                  onClick={() => setValue('mode', mode.value)}
                  className="flex flex-col items-center gap-1 p-3 rounded-xl transition-all text-xs"
                  style={{
                    background: watch('mode') === mode.value ? 'rgba(108,99,255,0.15)' : 'var(--glass)',
                    border: `1px solid ${watch('mode') === mode.value ? 'rgba(108,99,255,0.4)' : 'var(--glass-border)'}`,
                  }}
                >
                  <span className="text-xl">{mode.icon}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{mode.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
              <Plus className="w-4 h-4" /> {isSubmitting ? 'Creating…' : 'Create Group'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

export default function GroupsPage() {
  const { groups, members } = useDataStore()
  const navigate = useNavigate()
  const [showCreate, setShowCreate] = useState(false)
  const [filter, setFilter] = useState<'all' | 'active' | 'settled'>('all')

  const filtered = groups.filter(g => {
    if (filter === 'active') return !g.is_settled
    if (filter === 'settled') return g.is_settled
    return true
  })

  const totalOwed = groups.reduce((s, g) => s + g.you_are_owed, 0)
  const totalOwe = groups.reduce((s, g) => s + g.you_owe, 0)

  return (
    <div className="p-6 pb-28 lg:pb-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Groups</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {groups.length} groups · Net: {totalOwed > totalOwe
              ? <span className="text-green-400">+₹{(totalOwed - totalOwe).toLocaleString('en-IN')}</span>
              : <span className="text-red-400">-₹{(totalOwe - totalOwed).toLocaleString('en-IN')}</span>
            }
          </p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> New Group
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {(['all', 'active', 'settled'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-xl text-sm font-medium capitalize transition-all
              ${filter === f ? 'bg-primary-500 text-white' : 'btn-secondary'}`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Groups Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-4"
            style={{ background: 'var(--glass)' }}>👥</div>
          <p className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>No groups yet</p>
          <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>Create your first group to start splitting expenses</p>
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Create Group
          </button>
        </div>
      ) : (
        <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map(group => (
              <GroupCard
                key={group.id}
                group={group}
                onClick={() => navigate(`/groups/${group.id}`)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* FAB */}
      <button onClick={() => setShowCreate(true)} className="fab lg:hidden">
        <Plus className="w-6 h-6 text-white" />
      </button>

      <AnimatePresence>
        {showCreate && <CreateGroupModal onClose={() => setShowCreate(false)} />}
      </AnimatePresence>
    </div>
  )
}
