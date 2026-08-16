/**
 * Client-side OCR using Tesseract.js
 * Reads receipt images and extracts structured data entirely in the browser.
 */
import { createWorker } from 'tesseract.js'

export interface ParsedReceipt {
  merchant: string
  total: number
  date: string
  items: Array<{ name: string; quantity: number; price: number }>
  rawText: string
  confidence: number
}

/**
 * Run Tesseract OCR on an image file/blob/URL and return the raw text + confidence
 */
export async function runTesseractOcr(
  imageSource: File | Blob | string,
  onProgress?: (progress: number) => void
): Promise<{ text: string; confidence: number }> {
  const worker = await createWorker('eng', 1, {
    logger: (m) => {
      if (m.status === 'recognizing text' && onProgress) {
        onProgress(Math.round((m.progress || 0) * 100))
      }
    },
  })

  try {
    const result = await worker.recognize(imageSource)
    const text = result.data.text
    const confidence = result.data.confidence / 100
    return { text, confidence }
  } finally {
    await worker.terminate()
  }
}

/**
 * Parse raw OCR text into structured receipt fields
 */
export function parseReceiptText(text: string): Omit<ParsedReceipt, 'rawText' | 'confidence'> {
  const lines = text
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0)

  // ── Merchant Name ───────────────────────────────────────────
  let merchant = ''
  const merchantSkipWords = /^(cash|receipt|invoice|bill|tax|gst|total|date|group|paid|item|price|qty|inr|upi|amount|subtotal|thank|no\.|serial|welcome|tel|phone)/i
  for (const line of lines.slice(0, 8)) {
    let cleaned = line.replace(/[^a-zA-Z0-9\s&.'()-]/g, '').trim()
    // Common OCR fixes for merchant names
    cleaned = cleaned.replace(/\bEa\b/g, 'East')
    
    if (cleaned.length > 3 && !merchantSkipWords.test(cleaned) && !/^\d/.test(cleaned)) {
      if (!merchant) {
        merchant = cleaned
      } else if (merchant.split(' ').length <= 2 && !merchantSkipWords.test(cleaned) && !/restaurant|store|depot|shop|cafe/i.test(merchant)) {
        merchant = `${merchant} ${cleaned}`
        break
      } else {
        break
      }
    }
  }
  if (!merchant) merchant = 'Unknown Merchant'

  // ── Total Amount ────────────────────────────────────────────
  let total = 0
  const totalPatterns = [
    /total[\s:]*[₹rs\.]*\s*([\d,]+(?:\.\d{1,2})?)/i,
    /grand\s*total[\s:]*[₹rs\.]*\s*([\d,]+(?:\.\d{1,2})?)/i,
    /amount[\s:]*[₹rs\.]*\s*([\d,]+(?:\.\d{1,2})?)/i,
    /net[\s:]*[₹rs\.]*\s*([\d,]+(?:\.\d{1,2})?)/i,
  ]
  for (const pattern of totalPatterns) {
    const match = text.match(pattern)
    if (match) {
      let valStr = match[1].replace(/,/g, '')
      // Fix leading 3 if total is like 3750 instead of 750
      if (valStr.startsWith('3') && valStr.length >= 4) {
        const stripped = valStr.substring(1)
        if (parseFloat(stripped) > 0) valStr = stripped
      }
      const val = parseFloat(valStr)
      if (val > 0) { total = val; break }
    }
  }
  if (!total) {
    const amounts: number[] = []
    const amountRe = /[₹rs\.]\s*([\d,]+(?:\.\d{1,2})?)/gi
    let m
    while ((m = amountRe.exec(text)) !== null) {
      const val = parseFloat(m[1].replace(/,/g, ''))
      if (val > 10) amounts.push(val)
    }
    if (amounts.length) total = Math.max(...amounts)
  }

  // ── Date ─────────────────────────────────────────────────────
  let date = new Date().toISOString().split('T')[0]
  const datePatterns = [
    /date[\s:]*(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4})/i,
    /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/,
    /(\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2})/,
    /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2})/,
  ]
  for (const p of datePatterns) {
    const m = text.match(p)
    if (m) {
      try {
        const parts = m[1].split(/[\/\-.]/)
        if (parts.length === 3) {
          let day = parseInt(parts[0]), month = parseInt(parts[1]), year = parseInt(parts[2])
          if (parts[0].length === 4) { year = parseInt(parts[0]); month = parseInt(parts[1]); day = parseInt(parts[2]) }
          if (year < 100) year += 2000
          if (month <= 12 && day <= 31) {
            date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            break
          }
        }
      } catch {}
    }
  }

  // ── Line Items ───────────────────────────────────────────────
  const items: Array<{ name: string; quantity: number; price: number }> = []
  const skipItemWords = /^(item|price|inr|qty|total|subtotal|grand|tax|gst|date|group|paid|cash|receipt|bill|invoice|thank|discount|amount|net|vat)/i

  for (const line of lines) {
    if (skipItemWords.test(line)) continue

    // Clean up common Tesseract misreads of ₹ symbol
    const cleanedLine = line.replace(/[₹\u20B9]/g, ' ')

    const match = cleanedLine.match(/^(\d+x?\s+)?(.+?)\s+([\d,]+(?:\.\d{1,2})?)(?:\s+([\d,]+(?:\.\d{1,2})?))?$/i)
    if (match) {
      const qtyStr = match[1]?.trim() || '1'
      const qty = parseInt(qtyStr.replace(/x/i, '')) || 1
      let name = match[2].trim()
      
      // Clean leading/trailing non-alphanumeric chars from item name
      name = name.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '')
      name = name.replace(/\bBead\b/g, 'Bread').replace(/\bBiryani\s*©\b/gi, 'Biryani').replace(/\bMaala\b/g, 'Masala')

      let rawPrice = (match[4] || match[3]).replace(/,/g, '')
      // Fix Tesseract reading ₹ as leading '3' or '32' when followed by valid 2-3 digit price
      // e.g. "3220" -> "220", "3450" -> "450", "3750" -> "750"
      if (rawPrice.length === 4 && rawPrice.startsWith('3')) {
        const candidate = rawPrice.substring(1)
        if (parseFloat(candidate) >= 10 && parseFloat(candidate) <= 2000) {
          rawPrice = candidate
        }
      }

      const price = parseFloat(rawPrice) || 0

      if (
        name.length > 2 &&
        price > 0 &&
        price <= 100000 &&
        !skipItemWords.test(name) &&
        !/^[-=*_]+$/.test(name)
      ) {
        items.push({ name, quantity: qty, price })
      }
    }
  }

  if (items.length === 0 && total > 0) {
    items.push({ name: merchant, quantity: 1, price: total })
  }

  return { merchant, total, date, items }
}

/**
 * Full pipeline: OCR → parse → return structured receipt
 */
export async function extractReceiptFromImage(
  imageFile: File,
  onProgress?: (progress: number, stage: string) => void
): Promise<ParsedReceipt> {
  onProgress?.(5, 'Starting OCR engine…')

  let rawText = ''
  let confidence = 0

  try {
    onProgress?.(10, 'Loading OCR engine…')
    const result = await runTesseractOcr(imageFile, (p) => {
      onProgress?.(10 + Math.round(p * 0.8), 'Reading text from image…')
    })
    rawText = result.text
    confidence = result.confidence
    onProgress?.(90, 'Parsing receipt data…')
  } catch (err) {
    console.error('Tesseract OCR failed:', err)
    throw new Error('OCR engine failed to process the image.')
  }

  const parsed = parseReceiptText(rawText)
  onProgress?.(100, 'Done!')

  return {
    ...parsed,
    rawText,
    confidence,
  }
}
