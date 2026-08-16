import React, { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, Camera, ScanLine, Check, Edit, Loader, X, Sparkles, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { aiApi } from '../services/api'
import { useDataStore } from '../store'
import { generateId, EXPENSE_CATEGORIES } from '../lib/utils'
import type { OcrResult, Expense } from '../types'
import AddExpenseModal from '../components/expenses/AddExpenseModal'

// Demo OCR result for fallback
const DEMO_OCR: OcrResult = {
  merchant: 'Barbecue Nation',
  date: new Date().toISOString().split('T')[0],
  time: '20:35',
  total: 4200,
  tax: 504,
  gst: 504,
  discount: 200,
  payment_method: 'UPI',
  items: [
    { name: 'Starters Platter', quantity: 2, price: 1200 },
    { name: 'Main Course', quantity: 4, price: 2100 },
    { name: 'Dessert', quantity: 2, price: 600 },
  ],
  confidence: 0.91,
}

import { extractReceiptFromImage } from '../lib/ocr'

type Stage = 'upload' | 'scanning' | 'result' | 'done'

export default function ReceiptScannerPage() {
  const [stage, setStage] = useState<Stage>('upload')
  const [ocrResult, setOcrResult] = useState<OcrResult | null>(null)
  const [editedResult, setEditedResult] = useState<OcrResult | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [ocrStatus, setOcrStatus] = useState<string>('')
  const [showAddExpense, setShowAddExpense] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const { addExpense } = useDataStore()

  // Stage 1: User selects file — just preview it, do NOT auto-scan
  function selectFile(file: File) {
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WEBP)')
      return
    }
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    setSelectedFile(file)
    setOcrResult(null)
    setEditedResult(null)
    toast.info('File ready! Click "Run OCR Scan" to extract details.')
  }

  // Stage 2: User clicks button → run OCR
  async function runOcr() {
    if (!selectedFile) {
      toast.error('Please upload a receipt image first.')
      return
    }
    setStage('scanning')

    try {
      const parsed = await extractReceiptFromImage(selectedFile, (progress, stageText) => {
        setOcrStatus(`${stageText} (${progress}%)`)
      })

      const result: OcrResult = {
        merchant: parsed.merchant,
        date: parsed.date || new Date().toISOString().split('T')[0],
        time: '12:00',
        total: parsed.total,
        tax: 0,
        gst: 0,
        discount: 0,
        payment_method: 'CASH',
        items: parsed.items,
        confidence: parsed.confidence,
      }

      setOcrResult(result)
      setEditedResult(result)
      setStage('result')
      toast.success('OCR complete! Review the extracted details below.')
    } catch (err) {
      console.error(err)
      toast.error('OCR processing failed. Please enter receipt details manually.')
      setStage('upload')
    }
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) selectFile(file)
  }, [])

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) selectFile(file)
  }

  function updateItem(index: number, field: 'name' | 'quantity' | 'price', value: string | number) {
    if (!editedResult) return
    const items = [...editedResult.items]
    items[index] = { ...items[index], [field]: value }
    setEditedResult({ ...editedResult, items })
  }

  function saveAsExpense() {
    if (!editedResult) return
    const expense: Expense = {
      id: `exp-${generateId()}`,
      group_id: 'grp-1',
      title: editedResult.merchant,
      category: 'food',
      amount: editedResult.total,
      currency: 'INR',
      paid_by: 'user-1',
      split_type: 'equal',
      members: ['user-1', 'user-2', 'user-3', 'user-4'],
      date: editedResult.date,
      notes: `Scanned receipt — ${editedResult.merchant}. Tax: ₹${editedResult.tax}, GST: ₹${editedResult.gst}`,
      tags: ['receipt-scan', 'auto-detected'],
    }
    addExpense(expense)
    toast.success('Expense saved from receipt! 🎉')
    setStage('done')
  }

  function reset() {
    setStage('upload')
    setOcrResult(null)
    setEditedResult(null)
    setPreviewUrl(null)
    setSelectedFile(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  const confidenceColor = (c: number) => c > 0.85 ? '#10B981' : c > 0.7 ? '#F59E0B' : '#EF4444'

  return (
    <div className="p-6 pb-28 lg:pb-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>AI Receipt Scanner</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Upload a receipt — AI extracts all details automatically
          </p>
        </div>
        {stage !== 'upload' && (
          <button onClick={reset} className="btn-secondary gap-2">
            <X className="w-4 h-4" /> Reset
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {/* UPLOAD STAGE */}
        {stage === 'upload' && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/* Drop zone */}
            <div
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
              onClick={() => !selectedFile && fileRef.current?.click()}
              className="glass-card p-8 flex flex-col items-center justify-center gap-4 border-2 border-dashed transition-all"
              style={{
                borderColor: selectedFile ? '#6C63FF' : 'var(--glass-border)',
                cursor: selectedFile ? 'default' : 'pointer',
                background: selectedFile ? 'rgba(108,99,255,0.05)' : undefined,
              }}
            >
              {selectedFile && previewUrl ? (
                // Preview of selected file
                <div className="w-full space-y-3">
                  <img src={previewUrl} alt="Receipt preview" className="w-full max-h-56 object-cover rounded-xl" />
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>📎 {selectedFile.name}</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{(selectedFile.size / 1024).toFixed(0)} KB · Ready to scan</p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setSelectedFile(null); setPreviewUrl(null); if (fileRef.current) fileRef.current.value = '' }}
                      className="btn-icon w-8 h-8"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
                    className="w-20 h-20 rounded-3xl flex items-center justify-center"
                    style={{ background: 'rgba(108,99,255,0.15)', border: '1px solid rgba(108,99,255,0.3)' }}
                  >
                    <ScanLine className="w-10 h-10 text-primary-400" />
                  </motion.div>
                  <div className="text-center">
                    <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                      Drop your receipt here
                    </p>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                      or click to browse · PNG, JPG, WEBP supported
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium"
                      style={{ background: 'var(--glass)', color: 'var(--text-muted)' }}>
                      <Upload className="w-3.5 h-3.5" /> Upload file
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium"
                      style={{ background: 'var(--glass)', color: 'var(--text-muted)' }}>
                      <Camera className="w-3.5 h-3.5" /> Take photo
                    </div>
                  </div>
                </>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            {/* Run OCR button — only appears after file is selected */}
            {selectedFile && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={runOcr}
                className="btn-primary w-full gap-3 py-4 text-base"
              >
                <ScanLine className="w-5 h-5" />
                Run OCR Scan — Extract Receipt Details
                <Sparkles className="w-4 h-4" />
              </motion.button>
            )}

            {!selectedFile && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="btn-secondary w-full gap-2"
              >
                <Upload className="w-4 h-4" /> Choose Receipt Image
              </button>
            )}

            {/* AI Features list */}
            <div className="glass-card p-5">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-primary-400" />
                <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>What AI extracts automatically</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  ['🏪', 'Merchant Name'],
                  ['📅', 'Date & Time'],
                  ['💰', 'Total Amount'],
                  ['🧾', 'Line Items'],
                  ['📊', 'Tax & GST'],
                  ['💳', 'Payment Method'],
                  ['🎁', 'Discounts'],
                  ['📦', 'Quantities'],
                  ['✅', 'Confidence Score'],
                ].map(([icon, label]) => (
                  <div key={label} className="flex items-center gap-2 p-2 rounded-xl"
                    style={{ background: 'var(--glass)' }}>
                    <span className="text-lg">{icon}</span>
                    <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* SCANNING STAGE */}
        {stage === 'scanning' && (
          <motion.div
            key="scanning"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center gap-6 py-16"
          >
            {previewUrl && (
              <div className="relative w-48 h-64 rounded-2xl overflow-hidden"
                style={{ border: '1px solid var(--glass-border)' }}>
                <img src={previewUrl} alt="Receipt" className="w-full h-full object-cover" />
                {/* Scanning line */}
                <motion.div
                  className="absolute left-0 right-0 h-0.5"
                  style={{ background: 'linear-gradient(90deg, transparent, #6C63FF, transparent)' }}
                  animate={{ top: ['0%', '100%', '0%'] }}
                  transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/30" />
              </div>
            )}
            <div className="flex flex-col items-center gap-3">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                className="w-12 h-12 rounded-full border-4 border-transparent border-t-primary-500"
              />
              <div className="text-center">
                <p className="font-bold" style={{ color: 'var(--text-primary)' }}>Analyzing receipt with OCR...</p>
                <p className="text-sm mt-1 text-purple-300 font-mono">
                  {ocrStatus || 'Reading image text...'}
                </p>
              </div>
              <div className="flex gap-2">
                {['Reading text', 'Detecting items', 'Calculating totals'].map((step, i) => (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0.3 }}
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.5 }}
                    className="badge-primary badge text-2xs"
                  >
                    {step}
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* RESULT STAGE */}
        {stage === 'result' && editedResult && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {/* Confidence banner */}
            <div className="flex items-center justify-between p-4 rounded-2xl"
              style={{
                background: `${confidenceColor(editedResult.confidence)}15`,
                border: `1px solid ${confidenceColor(editedResult.confidence)}30`,
              }}>
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5" style={{ color: confidenceColor(editedResult.confidence) }} />
                <div>
                  <p className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                    Receipt scanned successfully
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    AI confidence: {Math.round(editedResult.confidence * 100)}% — review before saving
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-16 progress-bar">
                  <div className="progress-fill" style={{
                    width: `${editedResult.confidence * 100}%`,
                    background: `linear-gradient(90deg, ${confidenceColor(editedResult.confidence)}, ${confidenceColor(editedResult.confidence)}99)`
                  }} />
                </div>
                <span className="text-sm font-bold" style={{ color: confidenceColor(editedResult.confidence) }}>
                  {Math.round(editedResult.confidence * 100)}%
                </span>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-4">
              {/* Preview */}
              {previewUrl && (
                <div className="glass-card overflow-hidden rounded-2xl">
                  <img src={previewUrl} alt="Receipt" className="w-full h-64 object-cover" />
                </div>
              )}

              {/* Extracted fields */}
              <div className="glass-card p-5 space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Edit className="w-4 h-4 text-primary-400" />
                  <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>Extracted Details</h3>
                  <span className="text-2xs" style={{ color: 'var(--text-muted)' }}>(editable)</span>
                </div>

                {[
                  { label: 'Merchant', field: 'merchant', type: 'text' },
                  { label: 'Date', field: 'date', type: 'date' },
                  { label: 'Total (₹)', field: 'total', type: 'number' },
                  { label: 'Tax (₹)', field: 'tax', type: 'number' },
                  { label: 'GST (₹)', field: 'gst', type: 'number' },
                  { label: 'Discount (₹)', field: 'discount', type: 'number' },
                  { label: 'Payment Method', field: 'payment_method', type: 'text' },
                ].map(({ label, field, type }) => (
                  <div key={field}>
                    <label className="text-2xs font-semibold block mb-1" style={{ color: 'var(--text-muted)' }}>
                      {label.toUpperCase()}
                    </label>
                    <input
                      type={type}
                      value={(editedResult as any)[field] ?? ''}
                      onChange={e => setEditedResult(prev => prev ? ({
                        ...prev,
                        [field]: type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value
                      }) : null)}
                      className="input-field py-2 text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Items table */}
            <div className="glass-card p-5">
              <h3 className="font-bold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>
                Line Items ({editedResult.items.length})
              </h3>
              <div className="space-y-2">
                {editedResult.items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center p-2 rounded-xl"
                    style={{ background: 'var(--glass)' }}>
                    <input
                      value={item.name}
                      onChange={e => updateItem(idx, 'name', e.target.value)}
                      className="col-span-6 input-field py-1.5 text-xs"
                      placeholder="Item name"
                    />
                    <div className="col-span-2 flex items-center gap-1">
                      <span className="text-2xs" style={{ color: 'var(--text-muted)' }}>Qty</span>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={e => updateItem(idx, 'quantity', parseInt(e.target.value) || 1)}
                        className="input-field py-1.5 text-xs w-full"
                      />
                    </div>
                    <div className="col-span-3 flex items-center gap-1">
                      <span className="text-2xs" style={{ color: 'var(--text-muted)' }}>₹</span>
                      <input
                        type="number"
                        value={item.price}
                        onChange={e => updateItem(idx, 'price', parseFloat(e.target.value) || 0)}
                        className="input-field py-1.5 text-xs w-full"
                      />
                    </div>
                    <div className="col-span-1 text-right">
                      <button onClick={() => setEditedResult(prev => prev ? ({
                        ...prev,
                        items: prev.items.filter((_, i) => i !== idx)
                      }) : null)} className="text-red-400 hover:text-red-300 transition-colors">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="mt-4 pt-4 border-t space-y-1" style={{ borderColor: 'var(--glass-border)' }}>
                {editedResult.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span style={{ color: 'var(--text-muted)' }}>Discount</span>
                    <span className="text-green-400">-₹{editedResult.discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--text-muted)' }}>Tax / GST</span>
                  <span style={{ color: 'var(--text-secondary)' }}>₹{editedResult.gst || editedResult.tax || 0}</span>
                </div>
                <div className="flex justify-between font-bold text-base pt-1">
                  <span style={{ color: 'var(--text-primary)' }}>Total</span>
                  <span style={{ color: '#6C63FF' }}>₹{editedResult.total.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3">
              <button onClick={reset} className="btn-secondary flex-1">Cancel</button>
              <button onClick={saveAsExpense} className="btn-primary flex-1">
                <Check className="w-4 h-4" /> Save as Expense
              </button>
            </div>
          </motion.div>
        )}

        {/* DONE STAGE */}
        {stage === 'done' && (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20 gap-6"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', bounce: 0.5 }}
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #10B981, #059669)', boxShadow: '0 0 40px rgba(16,185,129,0.4)' }}
            >
              <Check className="w-10 h-10 text-white" />
            </motion.div>
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Expense Saved! 🎉</h2>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                The receipt has been scanned and saved as an expense
              </p>
            </div>
            <button onClick={reset} className="btn-primary">
              <ScanLine className="w-4 h-4" /> Scan Another Receipt
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
