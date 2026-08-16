import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Bot, User, Sparkles, RotateCcw, Mic, MicOff } from 'lucide-react'
import { toast } from 'sonner'
import { useChatStore, useAuthStore, useDataStore } from '../store'
import { aiApi } from '../services/api'
import { getInitials, getAvatarColor, formatDate } from '../lib/utils'
import type { ChatMessage } from '../types'
import { generateId } from '../lib/utils'

const QUICK_PROMPTS = [
  { label: '💰 Who owes me?', prompt: 'Who owes me money and how much?' },
  { label: '📊 Spending summary', prompt: 'Summarize my spending this month.' },
  { label: '💡 Save money', prompt: 'How can I reduce my expenses this month?' },
  { label: '🔮 Next month', prompt: 'Predict my expenses for next month.' },
  { label: '📍 Top spenders', prompt: 'Who spends the most in my groups?' },
  { label: '✈️ Trip budget', prompt: 'Suggest a budget for our next group trip.' },
]

function TypingIndicator() {
  return (
    <div className="flex gap-2 items-end">
      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: 'linear-gradient(135deg, #6C63FF, #9B5DE5)' }}>
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="chat-bubble-ai flex items-center gap-1.5">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full"
            style={{ background: 'var(--text-muted)' }}
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.2 }}
          />
        ))}
      </div>
    </div>
  )
}

export default function AIAssistantPage() {
  const { messages, isTyping, addMessage, setTyping, clearChat } = useChatStore()
  const { user } = useAuthStore()
  const { groups, expenses, settlements } = useDataStore()
  const [input, setInput] = useState('')
  const [isListening, setIsListening] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  async function sendMessage(text: string) {
    if (!text.trim()) return
    setInput('')

    const userMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    }
    addMessage(userMsg)
    setTyping(true)

    // Build rich context from actual store data
    const totalOwed = groups.reduce((s, g) => s + g.you_are_owed, 0)
    const totalOwe = groups.reduce((s, g) => s + g.you_owe, 0)
    const totalSpent = expenses.reduce((s, e) => s + e.amount, 0)
    const pendingSettlements = settlements.filter(s => s.status === 'pending')
    const catMap: Record<string, number> = {}
    expenses.forEach(e => { catMap[e.category] = (catMap[e.category] || 0) + e.amount })
    const topCategory = Object.entries(catMap).sort((a, b) => b[1] - a[1])[0]
    const recentExpenses = [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5)

    const context = {
      user_name: user?.name,
      total_groups: groups.length,
      total_expenses: expenses.length,
      total_owed: totalOwed,
      total_owe: totalOwe,
      total_spent: totalSpent,
      pending_settlements: pendingSettlements.length,
      top_category: topCategory ? `${topCategory[0]} (Rs.${topCategory[1].toLocaleString('en-IN')})` : 'N/A',
      groups: groups.map(g => ({ name: g.name, total: g.total_expenses, you_owe: g.you_owe, you_are_owed: g.you_are_owed, members: g.members.length })),
      recent_expenses: recentExpenses.map(e => ({ title: e.title, amount: e.amount, category: e.category, date: e.date })),
      settlements: pendingSettlements.map(s => ({ amount: s.amount, status: s.status })),
    }

    let response: string
    try {
      const data = await aiApi.chat(text, context)
      response = data.response || data.message
    } catch {
      // Smart context-aware fallback using REAL data
      response = generateLocalResponse(text.toLowerCase(), context)
    }

    setTyping(false)
    addMessage({
      id: generateId(),
      role: 'assistant',
      content: response,
      timestamp: new Date().toISOString(),
    })
  }

  function generateLocalResponse(query: string, ctx: any): string {
    const { user_name, total_groups, total_expenses, total_owed, total_owe, total_spent, pending_settlements, top_category, groups, recent_expenses } = ctx
    const name = user_name?.split(' ')[0] || 'there'

    // Who owes me / settlements
    if (query.includes('owe') || query.includes('owed') || query.includes('settle') || query.includes('debt')) {
      const owedGroups = (groups as any[]).filter((g: any) => g.you_are_owed > 0)
      const oweGroups = (groups as any[]).filter((g: any) => g.you_owe > 0)
      let resp = `Hey ${name}! Here's your balance summary:\n\n`
      if (owedGroups.length > 0) {
        resp += `💚 **People owe you:**\n`
        owedGroups.forEach((g: any) => { resp += `• ${g.name}: **Rs.${g.you_are_owed.toLocaleString('en-IN')}**\n` })
        resp += `\nTotal owed to you: **Rs.${total_owed.toLocaleString('en-IN')}**\n\n`
      }
      if (oweGroups.length > 0) {
        resp += `🔴 **You owe:**\n`
        oweGroups.forEach((g: any) => { resp += `• ${g.name}: **Rs.${g.you_owe.toLocaleString('en-IN')}**\n` })
        resp += `\nYou owe total: **Rs.${total_owe.toLocaleString('en-IN')}**\n\n`
      }
      const net = total_owed - total_owe
      resp += net > 0
        ? `✅ **Net position: +Rs.${net.toLocaleString('en-IN')}** — you're in the green!`
        : net < 0
          ? `⚠️ **Net position: -Rs.${Math.abs(net).toLocaleString('en-IN')}** — you need to settle up.`
          : `⚖️ **Perfectly balanced!** Your net position is zero.`
      if (pending_settlements > 0) resp += `\n\n📋 You have **${pending_settlements} pending settlement${pending_settlements > 1 ? 's' : ''}** waiting to be marked paid.`
      return resp
    }

    // Spending summary
    if (query.includes('spend') || query.includes('expense') || query.includes('summary') || query.includes('how much')) {
      let resp = `📊 Here's your spending overview, ${name}:\n\n`
      resp += `• **Total tracked:** Rs.${total_spent.toLocaleString('en-IN')} across **${total_expenses} expenses**\n`
      resp += `• **Top category:** ${top_category}\n`
      resp += `• **Active groups:** ${total_groups}\n\n`
      if (recent_expenses.length > 0) {
        resp += `**Recent expenses:**\n`
        recent_expenses.slice(0, 4).forEach((e: any) => {
          resp += `• ${e.title} — **Rs.${e.amount.toLocaleString('en-IN')}** (${e.category})\n`
        })
      }
      const avgPerExpense = total_expenses > 0 ? Math.round(total_spent / total_expenses) : 0
      resp += `\nYour average expense is **Rs.${avgPerExpense.toLocaleString('en-IN')}** per transaction.`
      return resp
    }

    // Save money tips
    if (query.includes('save') || query.includes('cut') || query.includes('budget') || query.includes('reduc')) {
      return `💡 Here are personalized tips for you, ${name}:\n\n1. **Review your top category** (${top_category}) — that's where most money goes. Set a monthly cap.\n2. **Split more rides & meals** — you have ${total_groups} groups, use them for shared costs.\n3. **Settle debts quickly** — you have Rs.${total_owe.toLocaleString('en-IN')} pending. Clearing this improves your financial health score.\n4. **Track every small expense** — currently Rs.${total_spent.toLocaleString('en-IN')} tracked. Aim to log everything.\n5. **Set a weekly budget** — divide your monthly limit by 4 and stick to it.\n\nImplementing all tips could save you **15-25% monthly** 🎯`
    }

    // Groups info
    if (query.includes('group') || query.includes('trip') || query.includes('team') || query.includes('friends')) {
      let resp = `👥 You have **${total_groups} active groups**, ${name}:\n\n`
      ;(groups as any[]).forEach((g: any) => {
        const status = g.you_owe > 0 ? `🔴 You owe Rs.${g.you_owe.toLocaleString('en-IN')}` :
          g.you_are_owed > 0 ? `💚 Owed Rs.${g.you_are_owed.toLocaleString('en-IN')}` : `⚖️ Balanced`
        resp += `• **${g.name}** (${g.members} members) — ${status}\n`
      })
      resp += `\n💡 Use the Settlements page to simplify and minimize the number of transactions needed.`
      return resp
    }

    // Prediction/forecast
    if (query.includes('predict') || query.includes('forecast') || query.includes('next month') || query.includes('future')) {
      const monthlyAvg = total_spent > 0 ? Math.round(total_spent / Math.max(total_expenses / 5, 1)) : 5000
      return `🔮 Based on your current data, ${name}:\n\n• **Predicted next month spend:** Rs.${(monthlyAvg * 1.05).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}\n• **Main driver:** ${top_category}\n• **Recommendation:** Budget Rs.${Math.round(monthlyAvg * 1.15).toLocaleString('en-IN')} to have a 15% buffer\n\nYour spending trend shows **${total_expenses} transactions** this period. If you actively track & cap the top category, you could reduce by 10-20%. 📈`
    }

    // Top spenders
    if (query.includes('top') || query.includes('most') || query.includes('spender') || query.includes('leaderboard')) {
      return `🏆 Top spending insights, ${name}:\n\n• **Your biggest category:** ${top_category}\n• **Largest group by expenses:** ${(groups as any[]).sort((a: any, b: any) => b.total - a.total)[0]?.name || 'N/A'}\n• **Total expenses logged:** ${total_expenses} transactions\n• **Average per expense:** Rs.${total_expenses > 0 ? Math.round(total_spent / total_expenses).toLocaleString('en-IN') : 0}\n\nCheck the **Analytics page** for a full visual breakdown with charts and leaderboards! 📊`
    }

    // Help / default
    return `Hi ${name}! 👋 I'm your AI financial assistant. Here's what I can help with:\n\n• 💰 **"Who owes me money?"** — full balance breakdown\n• 📊 **"Summarize my spending"** — expense overview with categories\n• 💡 **"How can I save money?"** — personalized tips\n• 🔮 **"Predict my expenses"** — next month forecast\n• 👥 **"Tell me about my groups"** — group-by-group summary\n• 📈 **"Who spends the most?"** — leaderboard insights\n\nYou currently have **${total_groups} groups** and **Rs.${total_owed.toLocaleString('en-IN')}** owed to you. Ask me anything! 🤖`
  }


  function startVoice() {
    if (!('webkitSpeechRecognition' in window)) {
      toast.error('Voice not supported in this browser')
      return
    }
    setIsListening(true)
    const rec = new (window as any).webkitSpeechRecognition()
    rec.lang = 'en-IN'
    rec.onresult = (e: any) => {
      const text = e.results[0][0].transcript
      setInput(text)
      setIsListening(false)
      sendMessage(text)
    }
    rec.onerror = () => setIsListening(false)
    rec.onend = () => setIsListening(false)
    rec.start()
  }

  // Parse markdown-like bold
  function renderContent(content: string) {
    const parts = content.split(/\*\*(.*?)\*\*/g)
    return parts.map((part, i) =>
      i % 2 === 0 ? part : <strong key={i} style={{ color: '#9B8FFF' }}>{part}</strong>
    )
  }

  return (
    <div className="flex flex-col h-full max-h-[calc(100vh-64px)]">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
        style={{ borderColor: 'var(--glass-border)', background: 'var(--bg-800)' }}>
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 3 }}
            className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #6C63FF, #9B5DE5)' }}
          >
            <Bot className="w-5 h-5 text-white" />
          </motion.div>
          <div>
            <h1 className="font-bold" style={{ color: 'var(--text-primary)' }}>AI Financial Assistant</h1>
            <div className="flex items-center gap-1.5">
              <div className="glow-dot-green" />
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Powered by Amazon Nova · Online</span>
            </div>
          </div>
        </div>
        <button onClick={clearChat} className="btn-icon" title="Clear chat">
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1`}
                style={{
                  background: msg.role === 'user'
                    ? getAvatarColor(user?.name || 'U')
                    : 'linear-gradient(135deg, #6C63FF, #9B5DE5)'
                }}>
                {msg.role === 'user'
                  ? <span className="text-xs font-bold text-white">{getInitials(user?.name || 'U')}</span>
                  : <Bot className="w-4 h-4 text-white" />
                }
              </div>

              {/* Bubble */}
              <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                <p className="leading-relaxed whitespace-pre-line text-sm">
                  {renderContent(msg.content)}
                </p>
                <p className="text-2xs mt-1.5 opacity-60">
                  {formatDate(msg.timestamp, 'relative')}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {isTyping && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <TypingIndicator />
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      <div className="px-6 pb-3 flex gap-2 overflow-x-auto flex-shrink-0 no-scrollbar">
        {QUICK_PROMPTS.map(p => (
          <button
            key={p.label}
            onClick={() => sendMessage(p.prompt)}
            disabled={isTyping}
            className="flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium transition-all hover:-translate-y-0.5 disabled:opacity-50"
            style={{
              background: 'var(--glass-medium)',
              border: '1px solid var(--glass-border)',
              color: 'var(--text-secondary)',
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Input bar */}
      <div className="px-6 pb-6 flex-shrink-0 pb-28 lg:pb-6">
        <div className="flex gap-3 p-3 rounded-2xl"
          style={{ background: 'var(--bg-800)', border: '1px solid var(--glass-border)' }}>
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input) } }}
            placeholder="Ask about your finances..."
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: 'var(--text-primary)' }}
            disabled={isTyping}
          />
          <button
            onClick={startVoice}
            className={`btn-icon flex-shrink-0 ${isListening ? 'text-red-400 animate-pulse' : ''}`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isTyping}
            className="btn-primary px-4 py-2 flex-shrink-0 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
