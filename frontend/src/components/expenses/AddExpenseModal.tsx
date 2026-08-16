import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus, Mic, MicOff, Tag, Camera, ScanLine, Sparkles, CheckCircle2, Upload, StopCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { useDataStore, useAuthStore } from '../../store'
import { EXPENSE_CATEGORIES, CURRENCIES, generateId } from '../../lib/utils'
import { extractReceiptFromImage } from '../../lib/ocr'
import type { Expense, SplitType } from '../../types'

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  amount: z.coerce.number().positive('Amount must be positive'),
  category: z.string().min(1),
  currency: z.string().default('INR'),
  date: z.string().min(1),
  paid_by: z.string().min(1),
  group_id: z.string().min(1, 'Please select a group'),
  notes: z.string().optional(),
})

type FormData = z.infer<typeof schema>

const SPLIT_TYPES: { value: SplitType; label: string; desc: string }[] = [
  { value: 'equal', label: 'Equal', desc: 'Split evenly' },
  { value: 'percentage', label: '%', desc: 'By percentage' },
  { value: 'exact', label: 'Exact', desc: 'Custom amounts' },
  { value: 'shares', label: 'Shares', desc: 'By weight' },
]

type InputMode = 'manual' | 'scan' | 'voice'

// Demo OCR result for scan fallback
const DEMO_OCR = {
  merchant: 'Barbecue Nation',
  total: 4200,
  items: ['Starters Platter ×2 — ₹1,200', 'Main Course ×4 — ₹2,100', 'Dessert ×2 — ₹600', 'GST — ₹300'],
}

interface Props { open: boolean; onClose: () => void; groupId?: string }

export default function AddExpenseModal({ open, onClose, groupId }: Props) {
  const { groups, members, addExpense } = useDataStore()
  const { user } = useAuthStore()
  const [inputMode, setInputMode] = useState<InputMode>('manual')
  const [splitType, setSplitType] = useState<SplitType>('equal')
  const [selectedMembers, setSelectedMembers] = useState<string[]>([user?.id || 'user-1'])
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [showSplit, setShowSplit] = useState(false)

  // Voice states
  const [isListening, setIsListening] = useState(false)
  const [voiceTranscript, setVoiceTranscript] = useState('')
  const [voiceParsed, setVoiceParsed] = useState(false)
  const recRef = useRef<any>(null)

  // Scan states
  const [scanFile, setScanFile] = useState<File | null>(null)
  const [scanPreview, setScanPreview] = useState<string | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [scanProgress, setScanProgress] = useState<string>('')
  const [scanResult, setScanResult] = useState<typeof DEMO_OCR | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<any>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      currency: 'INR',
      date: new Date().toISOString().split('T')[0],
      paid_by: user?.id || 'user-1',
      group_id: groupId || groups[0]?.id || '',
      category: 'food',
    }
  })

  // Update group_id default when groups load
  useEffect(() => {
    if (!watch('group_id') && groups.length > 0) {
      setValue('group_id', groupId || groups[0].id)
    }
  }, [groups, groupId])

  // Reset scan state when mode changes
  useEffect(() => {
    if (inputMode !== 'scan') {
      setScanFile(null)
      setScanPreview(null)
      setScanResult(null)
      setIsScanning(false)
    }
    if (inputMode !== 'voice') {
      stopVoice()
      setVoiceTranscript('')
      setVoiceParsed(false)
    }
  }, [inputMode])

  // Cleanup on close
  useEffect(() => {
    if (!open) {
      stopVoice()
      setScanFile(null)
      setScanPreview(null)
      setScanResult(null)
      setIsScanning(false)
      setVoiceTranscript('')
      setVoiceParsed(false)
      setShowSplit(false)
      setInputMode('manual')
    }
  }, [open])

  const watchedGroupId = watch('group_id')
  const watchedAmount = watch('amount')
  const selectedGroup = groups.find(g => g.id === watchedGroupId)
  const groupMembers = members.filter(m => selectedGroup?.members.includes(m.id))

  function toggleMember(id: string) {
    setSelectedMembers(prev =>
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    )
  }

  function addTag() {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags(prev => [...prev, tagInput.trim()])
      setTagInput('')
    }
  }

  function onSubmit(data: FormData) {
    if (selectedMembers.length === 0) {
      toast.error('Please select at least one member to split with')
      return
    }
    const expense: Expense = {
      id: `exp-${generateId()}`,
      ...data,
      category: data.category as Expense['category'],
      split_type: splitType,
      members: selectedMembers,
      tags,
    }
    addExpense(expense)
    toast.success('Expense added! 🎉', { description: `₹${data.amount.toLocaleString('en-IN')} — ${data.title}` })
    reset({
      currency: 'INR',
      date: new Date().toISOString().split('T')[0],
      paid_by: user?.id || 'user-1',
      group_id: groupId || groups[0]?.id || '',
      category: 'food',
    })
    setTags([])
    setSelectedMembers([user?.id || 'user-1'])
    setShowSplit(false)
    setScanResult(null)
    setScanFile(null)
    setScanPreview(null)
    setVoiceTranscript('')
    setVoiceParsed(false)
    setInputMode('manual')
    onClose()
  }

  // ─── VOICE LOGIC ────────────────────────────────────────────
  function startVoice() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      toast.error('Voice input not supported in this browser. Try Chrome.')
      return
    }
    setIsListening(true)
    setVoiceTranscript('')
    setVoiceParsed(false)

    const rec = new SpeechRecognition()
    rec.lang = 'en-IN'
    rec.continuous = false
    rec.interimResults = true
    recRef.current = rec

    rec.onresult = (e: any) => {
      const transcript = Array.from(e.results)
        .map((r: any) => r[0].transcript)
        .join('')
      setVoiceTranscript(transcript)
    }

    rec.onend = () => {
      setIsListening(false)
      if (recRef.current) {
        // Auto-parse the transcript into form fields
        const transcript = voiceTranscriptRef.current
        if (transcript) parseVoiceInput(transcript)
      }
    }

    rec.onerror = (e: any) => {
      setIsListening(false)
      toast.error(`Voice error: ${e.error}`)
    }

    rec.start()
  }

  // We need a ref to access current voiceTranscript in onend callback
  const voiceTranscriptRef = useRef('')
  useEffect(() => { voiceTranscriptRef.current = voiceTranscript }, [voiceTranscript])

  function stopVoice() {
    if (recRef.current) {
      try { recRef.current.stop() } catch {}
      recRef.current = null
    }
    setIsListening(false)
  }

  function parseVoiceInput(transcript: string) {
    // Simple NLP parsing for common expense patterns
    const lower = transcript.toLowerCase()

    // Extract amount: "rupees 500", "500 rupees", "₹500", "500"
    const amountMatch = lower.match(/(?:rupees?|rs\.?|₹)\s*(\d+(?:\.\d{1,2})?)|(\d+(?:\.\d{1,2})?)\s*(?:rupees?|rs\.?|₹)/i)
      || lower.match(/\b(\d{3,6}(?:\.\d{1,2})?)\b/)
    if (amountMatch) {
      const amount = parseFloat(amountMatch[1] || amountMatch[2] || amountMatch[0])
      if (!isNaN(amount)) setValue('amount', amount)
    }

    // Extract category from keywords
    const catMap: Record<string, string> = {
      food: 'food', lunch: 'food', dinner: 'food', breakfast: 'food', restaurant: 'food', cafe: 'food', coffee: 'food',
      uber: 'transport', ola: 'transport', taxi: 'transport', auto: 'transport', bus: 'transport', petrol: 'transport', fuel: 'transport',
      hotel: 'accommodation', hostel: 'accommodation', rent: 'accommodation', room: 'accommodation',
      movie: 'entertainment', cinema: 'entertainment', netflix: 'entertainment', concert: 'entertainment',
      grocery: 'groceries', vegetables: 'groceries', supermarket: 'groceries', dmart: 'groceries',
      electricity: 'utilities', wifi: 'utilities', internet: 'utilities', bill: 'utilities',
      shopping: 'shopping', amazon: 'shopping', flipkart: 'shopping', clothes: 'shopping',
    }
    for (const [kw, cat] of Object.entries(catMap)) {
      if (lower.includes(kw)) { setValue('category', cat); break }
    }

    // Use full transcript as title (cleaned up)
    const cleanTitle = transcript.trim().replace(/^(spent?|paid?|i paid)\s*/i, '').replace(/\s+/g, ' ')
    if (cleanTitle.length > 2) setValue('title', cleanTitle)

    setVoiceParsed(true)
    toast.success('Voice captured! Review and save below.', { duration: 3000 })
  }

  function useVoiceForExpense() {
    if (voiceTranscript) parseVoiceInput(voiceTranscript)
  }

  // ─── SCAN LOGIC ─────────────────────────────────────────────
  function handleScanFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WEBP)')
      return
    }
    setScanFile(file)
    setScanResult(null)
    const url = URL.createObjectURL(file)
    setScanPreview(url)
    // Don't auto-scan — wait for user to click "Run OCR"
    toast.info('File ready! Click "Run OCR Scan" to extract details.')
  }

  async function runOcrScan() {
    if (!scanFile) { toast.error('Please upload a receipt image first.'); return }
    setIsScanning(true)
    setScanResult(null)

    try {
      const parsed = await extractReceiptFromImage(scanFile, (progress, stage) => {
        setScanProgress(`${stage} (${progress}%)`)
      })

      const formattedResult = {
        merchant: parsed.merchant,
        total: parsed.total,
        items: parsed.items.map(i => `${i.quantity}x ${i.name} — ₹${i.price}`),
      }

      setScanResult(formattedResult)
      setIsScanning(false)

      // Auto-fill form fields from OCR
      setValue('title', parsed.merchant)
      setValue('amount', parsed.total)
      if (parsed.date) setValue('date', parsed.date)
      setValue('category', 'food')
      setValue('notes', `Scanned receipt from ${parsed.merchant}\nItems:\n` + parsed.items.map(i => `• ${i.quantity}x ${i.name}: ₹${i.price}`).join('\n'))
      toast.success('OCR Complete! Receipt data extracted.')
    } catch (err) {
      console.error(err)
      setIsScanning(false)
      toast.error('Failed to parse receipt image. Please enter details manually.')
    }
  }

  if (!open) return null

  const tabs: { key: InputMode; label: string; icon: string }[] = [
    { key: 'manual', label: 'Manual', icon: '✏️' },
    { key: 'scan', label: 'Scan Receipt', icon: '📷' },
    { key: 'voice', label: 'Voice', icon: '🎤' },
  ]

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)' }}
        onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      >
        <motion.div
          initial={{ y: 40, opacity: 0, scale: 0.97 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 40, opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          className="w-full max-w-lg rounded-3xl overflow-hidden"
          style={{ background: 'var(--bg-800)', border: '1px solid var(--glass-border)', maxHeight: '92vh', overflowY: 'auto' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b sticky top-0 z-10" style={{ borderColor: 'var(--glass-border)', background: 'var(--bg-800)' }}>
            <div>
              <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Add Expense</h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {showSplit ? 'Step 2 — Split Settings' : 'Step 1 — Expense Details'}
              </p>
            </div>
            <button onClick={onClose} className="btn-icon"><X className="w-4 h-4" /></button>
          </div>

          {/* Input Mode Tabs */}
          {!showSplit && (
            <div className="px-6 pt-4">
              <div className="flex gap-1 p-1 rounded-2xl" style={{ background: 'var(--glass)' }}>
                {tabs.map(t => (
                  <button
                    key={t.key}
                    onClick={() => setInputMode(t.key)}
                    className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5"
                    style={{
                      background: inputMode === t.key ? 'linear-gradient(135deg, #6C63FF, #9B5DE5)' : 'transparent',
                      color: inputMode === t.key ? 'white' : 'var(--text-muted)',
                    }}
                  >
                    <span>{t.icon}</span>
                    <span className="hidden sm:inline">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
            {/* ─── SCAN MODE ─── */}
            {inputMode === 'scan' && !showSplit && (
              <div className="space-y-4">
                {/* Upload zone */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="relative border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all"
                  style={{
                    borderColor: scanFile ? '#6C63FF' : 'var(--glass-border)',
                    background: scanFile ? 'rgba(108,99,255,0.05)' : 'var(--glass)',
                  }}
                >
                  {scanPreview ? (
                    <div className="relative w-full">
                      <img src={scanPreview} alt="Receipt preview" className="w-full max-h-48 object-cover rounded-xl" />
                      {isScanning && (
                        <div className="absolute inset-0 rounded-xl overflow-hidden flex items-center justify-center" style={{ background: 'rgba(108,99,255,0.2)' }}>
                          <motion.div
                            className="absolute left-0 right-0 h-0.5"
                            style={{ background: 'linear-gradient(90deg, transparent, #6C63FF, transparent)' }}
                            animate={{ top: ['0%', '100%', '0%'] }}
                            transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                          />
                          <div className="bg-black/80 rounded-xl px-4 py-2 text-white text-xs font-semibold flex items-center gap-2">
                            <ScanLine className="w-4 h-4 animate-pulse text-purple-400" />
                            <span>{scanProgress || 'Analyzing image...'}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(108,99,255,0.15)' }}>
                        <Camera className="w-7 h-7 text-purple-400" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Upload Receipt Image</p>
                        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>PNG, JPG, WEBP · Click or drag & drop</p>
                      </div>
                      <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <Upload className="w-3.5 h-3.5" /> Browse files
                      </div>
                    </>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleScanFileSelect}
                  />
                </div>

                {/* OCR Run Button — only shows after file is selected */}
                {scanFile && !isScanning && !scanResult && (
                  <button
                    type="button"
                    onClick={runOcrScan}
                    className="btn-primary w-full gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    Run OCR Scan — Extract Details
                  </button>
                )}

                {isScanning && (
                  <div className="p-4 rounded-2xl flex items-center gap-3 animate-pulse" style={{ background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.2)' }}>
                    <ScanLine className="w-5 h-5 text-purple-400 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Analyzing receipt with OCR…</p>
                      <p className="text-xs text-purple-300">{scanProgress || 'Processing text...'}</p>
                    </div>
                  </div>
                )}

                {/* OCR Result Preview */}
                {scanResult && (
                  <div className="p-4 rounded-2xl space-y-3" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)' }}>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>OCR Complete — Form auto-filled ✓</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-2 rounded-xl" style={{ background: 'var(--glass)' }}>
                        <p className="text-2xs font-semibold mb-0.5" style={{ color: 'var(--text-muted)' }}>MERCHANT</p>
                        <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{scanResult.merchant}</p>
                      </div>
                      <div className="p-2 rounded-xl" style={{ background: 'var(--glass)' }}>
                        <p className="text-2xs font-semibold mb-0.5" style={{ color: 'var(--text-muted)' }}>TOTAL</p>
                        <p className="text-sm font-bold text-emerald-400">₹{scanResult.total.toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      {scanResult.items.slice(0, 3).map((item, i) => (
                        <p key={i} className="text-xs" style={{ color: 'var(--text-secondary)' }}>• {item}</p>
                      ))}
                    </div>
                    <p className="text-xs text-emerald-400 font-medium">✓ Fields pre-filled below. Review and click Save.</p>
                  </div>
                )}

                {/* Show form fields after scan result */}
                {scanResult && (
                  <div className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--glass-border)' }}>
                    <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>REVIEW & EDIT IF NEEDED</p>
                    <div>
                      <label className="text-xs font-semibold mb-1 block" style={{ color: 'var(--text-muted)' }}>TITLE</label>
                      <input {...register('title')} className="input-field" />
                      {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title.message}</p>}
                    </div>
                    <div className="flex gap-3">
                      <div className="flex-1">
                        <label className="text-xs font-semibold mb-1 block" style={{ color: 'var(--text-muted)' }}>AMOUNT (₹)</label>
                        <input type="number" step="0.01" {...register('amount', { valueAsNumber: true })} className="input-field" />
                        {errors.amount && <p className="text-xs text-red-400 mt-1">{errors.amount.message}</p>}
                      </div>
                      <div className="flex-1">
                        <label className="text-xs font-semibold mb-1 block" style={{ color: 'var(--text-muted)' }}>GROUP</label>
                        <select {...register('group_id')} className="input-field">
                          {groups.map(g => <option key={g.id} value={g.id} style={{ background: '#12122A' }}>{g.name}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ─── VOICE MODE ─── */}
            {inputMode === 'voice' && !showSplit && (
              <div className="space-y-4">
                <div className="p-6 rounded-2xl flex flex-col items-center gap-4" style={{ background: 'var(--glass)' }}>
                  {/* Big mic button */}
                  <motion.button
                    type="button"
                    onClick={isListening ? stopVoice : startVoice}
                    animate={isListening ? { scale: [1, 1.05, 1] } : { scale: 1 }}
                    transition={{ repeat: isListening ? Infinity : 0, duration: 1 }}
                    className="w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-lg relative"
                    style={{
                      background: isListening
                        ? 'linear-gradient(135deg, #EF4444, #DC2626)'
                        : 'linear-gradient(135deg, #6C63FF, #9B5DE5)',
                      boxShadow: isListening
                        ? '0 0 0 0 rgba(239,68,68,0.5), 0 0 30px rgba(239,68,68,0.3)'
                        : '0 0 30px rgba(108,99,255,0.3)',
                    }}
                  >
                    {isListening ? (
                      <>
                        <motion.div
                          className="absolute inset-0 rounded-full border-4 border-red-400"
                          animate={{ scale: [1, 1.4, 1], opacity: [0.8, 0, 0.8] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                        />
                        <StopCircle className="w-10 h-10 text-white" />
                      </>
                    ) : (
                      <Mic className="w-10 h-10 text-white" />
                    )}
                  </motion.button>

                  <div className="text-center">
                    {isListening ? (
                      <>
                        <p className="font-bold text-red-400">🔴 Listening… tap to stop</p>
                        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                          Say: "Spent 500 on dinner at Barbecue Nation"
                        </p>
                      </>
                    ) : voiceTranscript ? (
                      <p className="font-semibold text-emerald-400">✓ Voice captured — tap mic to re-record</p>
                    ) : (
                      <>
                        <p className="font-bold" style={{ color: 'var(--text-primary)' }}>Tap the mic to start</p>
                        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                          Describe your expense naturally
                        </p>
                      </>
                    )}
                  </div>

                  {/* Transcript display */}
                  {voiceTranscript && (
                    <div className="w-full p-3 rounded-xl" style={{ background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.2)' }}>
                      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>YOU SAID:</p>
                      <p className="text-sm font-medium italic" style={{ color: 'var(--text-primary)' }}>"{voiceTranscript}"</p>
                    </div>
                  )}

                  {/* Example prompts */}
                  <div className="w-full space-y-1.5">
                    <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>TRY SAYING:</p>
                    {[
                      '"Spent 500 rupees on lunch today"',
                      '"Paid 1200 for uber to airport"',
                      '"Restaurant dinner 4800 rupees"',
                    ].map((ex, i) => (
                      <div key={i} className="px-3 py-1.5 rounded-lg text-xs" style={{ background: 'var(--glass)', color: 'var(--text-secondary)' }}>
                        {ex}
                      </div>
                    ))}
                  </div>
                </div>

                {/* After voice — show fill button + editable form */}
                {voiceTranscript && !voiceParsed && (
                  <button
                    type="button"
                    onClick={useVoiceForExpense}
                    className="btn-primary w-full gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    Parse & Fill Form from Voice
                  </button>
                )}

                {voiceParsed && (
                  <div className="space-y-3">
                    <div className="p-3 rounded-xl flex items-center gap-2" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <p className="text-xs font-medium text-emerald-400">Form filled from voice! Review and save.</p>
                    </div>
                    <div>
                      <label className="text-xs font-semibold mb-1 block" style={{ color: 'var(--text-muted)' }}>TITLE</label>
                      <input {...register('title')} className="input-field" />
                      {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title.message}</p>}
                    </div>
                    <div className="flex gap-3">
                      <div className="flex-1">
                        <label className="text-xs font-semibold mb-1 block" style={{ color: 'var(--text-muted)' }}>AMOUNT (₹)</label>
                        <input type="number" step="0.01" {...register('amount', { valueAsNumber: true })} className="input-field" />
                        {errors.amount && <p className="text-xs text-red-400 mt-1">{errors.amount.message}</p>}
                      </div>
                      <div className="flex-1">
                        <label className="text-xs font-semibold mb-1 block" style={{ color: 'var(--text-muted)' }}>GROUP</label>
                        <select {...register('group_id')} className="input-field">
                          {groups.map(g => <option key={g.id} value={g.id} style={{ background: '#12122A' }}>{g.name}</option>)}
                        </select>
                        {errors.group_id && <p className="text-xs text-red-400 mt-1">{errors.group_id.message}</p>}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ─── MANUAL MODE DETAILS ─── */}
            {inputMode === 'manual' && !showSplit && (
              <>
                {/* Group */}
                <div>
                  <label className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-muted)' }}>GROUP</label>
                  <select {...register('group_id')} className="input-field">
                    {groups.length === 0 && <option value="">No groups — create one first</option>}
                    {groups.map(g => <option key={g.id} value={g.id} style={{ background: '#12122A' }}>{g.name}</option>)}
                  </select>
                  {errors.group_id && <p className="text-xs text-red-400 mt-1">{errors.group_id.message}</p>}
                </div>

                {/* Title */}
                <div>
                  <label className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-muted)' }}>DESCRIPTION</label>
                  <input {...register('title')} placeholder="What's this expense for?" className="input-field" />
                  {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title.message}</p>}
                </div>

                {/* Amount + Currency */}
                <div className="flex gap-3">
                  <div className="w-28">
                    <label className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-muted)' }}>CURRENCY</label>
                    <select {...register('currency')} className="input-field">
                      {CURRENCIES.map(c => <option key={c.code} value={c.code} style={{ background: '#12122A' }}>{c.symbol} {c.code}</option>)}
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-muted)' }}>AMOUNT</label>
                    <input type="number" step="0.01" placeholder="0.00" className="input-field"
                      {...register('amount', { valueAsNumber: true })} />
                    {errors.amount && <p className="text-xs text-red-400 mt-1">{errors.amount.message}</p>}
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-muted)' }}>CATEGORY</label>
                  <div className="grid grid-cols-5 gap-2">
                    {EXPENSE_CATEGORIES.map(cat => (
                      <button key={cat.value} type="button" onClick={() => setValue('category', cat.value)}
                        className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all text-xs font-medium ${watch('category') === cat.value ? 'ring-2 ring-primary-500' : ''}`}
                        style={{
                          background: watch('category') === cat.value ? `${cat.color}25` : 'var(--glass)',
                          border: `1px solid ${watch('category') === cat.value ? cat.color + '60' : 'var(--glass-border)'}`,
                        }}>
                        <span className="text-base">{cat.icon}</span>
                        <span className="text-2xs leading-tight text-center" style={{ color: 'var(--text-muted)' }}>
                          {cat.label.split(' ')[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date + Paid By */}
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-muted)' }}>DATE</label>
                    <input type="date" {...register('date')} className="input-field" />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-muted)' }}>PAID BY</label>
                    <select {...register('paid_by')} className="input-field">
                      {groupMembers.length > 0
                        ? groupMembers.map(m => <option key={m.id} value={m.id} style={{ background: '#12122A' }}>{m.name}</option>)
                        : <option value={user?.id || 'user-1'}>{user?.name || 'You'}</option>
                      }
                    </select>
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-muted)' }}>TAGS (OPTIONAL)</label>
                  <div className="flex gap-2 flex-wrap mb-2">
                    {tags.map(t => (
                      <span key={t} className="badge-primary badge cursor-pointer" onClick={() => setTags(p => p.filter(x => x !== t))}>
                        {t} <X className="w-3 h-3" />
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input placeholder="Add tag..." value={tagInput}
                      onChange={e => setTagInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                      className="input-field flex-1 py-2 text-xs" />
                    <button type="button" onClick={addTag} className="btn-secondary px-3"><Tag className="w-4 h-4" /></button>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-muted)' }}>NOTES</label>
                  <textarea {...register('notes')} placeholder="Optional notes..." rows={2} className="input-field resize-none text-sm" />
                </div>
              </>
            )}

            {/* ─── SPLIT SETTINGS (shared across all modes) ─── */}
            {showSplit && (
              <>
                {/* Split type */}
                <div>
                  <label className="text-xs font-semibold mb-2 block" style={{ color: 'var(--text-muted)' }}>SPLIT METHOD</label>
                  <div className="grid grid-cols-4 gap-2">
                    {SPLIT_TYPES.map(s => (
                      <button key={s.value} type="button" onClick={() => setSplitType(s.value)}
                        className="flex flex-col items-center gap-1 p-3 rounded-xl transition-all"
                        style={{
                          background: splitType === s.value ? 'rgba(108,99,255,0.15)' : 'var(--glass)',
                          border: `1px solid ${splitType === s.value ? 'rgba(108,99,255,0.4)' : 'var(--glass-border)'}`,
                        }}>
                        <span className="text-xs font-bold" style={{ color: splitType === s.value ? '#6C63FF' : 'var(--text-primary)' }}>{s.label}</span>
                        <span className="text-2xs" style={{ color: 'var(--text-muted)' }}>{s.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Member selection */}
                <div>
                  <label className="text-xs font-semibold mb-2 block" style={{ color: 'var(--text-muted)' }}>
                    SPLIT BETWEEN ({selectedMembers.length} selected)
                  </label>
                  <div className="space-y-2">
                    {groupMembers.length > 0 ? groupMembers.map(m => {
                      const isSelected = selectedMembers.includes(m.id)
                      const perShare = selectedMembers.length > 0 && watchedAmount
                        ? (watchedAmount / selectedMembers.length).toFixed(2) : '0'
                      return (
                        <div key={m.id} onClick={() => toggleMember(m.id)}
                          className="flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all"
                          style={{
                            background: isSelected ? 'rgba(108,99,255,0.1)' : 'var(--glass)',
                            border: `1px solid ${isSelected ? 'rgba(108,99,255,0.3)' : 'var(--glass-border)'}`,
                          }}>
                          <div className="flex items-center gap-2">
                            <div className={`w-5 h-5 rounded flex items-center justify-center border-2 transition-all ${isSelected ? 'bg-primary-500 border-primary-500' : 'border-gray-600'}`}>
                              {isSelected && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                            </div>
                            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{m.name}</span>
                          </div>
                          {isSelected && splitType === 'equal' && (
                            <span className="text-xs font-semibold" style={{ color: '#6C63FF' }}>₹{perShare}</span>
                          )}
                        </div>
                      )
                    }) : (
                      <p className="text-xs text-center py-4" style={{ color: 'var(--text-muted)' }}>
                        No members found for this group. Select a group first.
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* ─── ACTION BUTTONS ─── */}
            <div className="flex gap-3 pt-2">
              {showSplit ? (
                <>
                  <button type="button" onClick={() => setShowSplit(false)} className="btn-secondary flex-1">← Back</button>
                  <button type="submit" className="btn-primary flex-1">
                    <Plus className="w-4 h-4" /> Save Expense
                  </button>
                </>
              ) : (
                <>
                  {/* For Manual mode: show "Continue to Split" OR allow direct save */}
                  {inputMode === 'manual' && (
                    <>
                      <button type="button" onClick={() => setShowSplit(true)} className="btn-secondary flex-1">
                        Split Settings →
                      </button>
                      <button type="submit" className="btn-primary flex-1">
                        <Plus className="w-4 h-4" /> Save Expense
                      </button>
                    </>
                  )}

                  {/* For Scan — only show save if OCR is done */}
                  {inputMode === 'scan' && (
                    <>
                      {scanResult && (
                        <>
                          <button type="button" onClick={() => setShowSplit(true)} className="btn-secondary flex-1">
                            Split Settings
                          </button>
                          <button type="submit" className="btn-primary flex-1">
                            <CheckCircle2 className="w-4 h-4" /> Save Expense
                          </button>
                        </>
                      )}
                      {!scanResult && (
                        <button type="button" onClick={onClose} className="btn-secondary w-full">Cancel</button>
                      )}
                    </>
                  )}

                  {/* For Voice — only show save if voice is parsed */}
                  {inputMode === 'voice' && (
                    <>
                      {voiceParsed && (
                        <>
                          <button type="button" onClick={() => setShowSplit(true)} className="btn-secondary flex-1">
                            Split Settings
                          </button>
                          <button type="submit" className="btn-primary flex-1">
                            <CheckCircle2 className="w-4 h-4" /> Save Expense
                          </button>
                        </>
                      )}
                      {!voiceParsed && (
                        <button type="button" onClick={onClose} className="btn-secondary w-full">Cancel</button>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
