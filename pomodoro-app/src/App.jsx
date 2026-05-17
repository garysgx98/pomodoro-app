import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import RingTimer from './components/RingTimer'
import Controls from './components/Controls'
import ModeSelector from './components/ModeSelector'
import TitleBar from './components/TitleBar'
import SettingsPanel from './components/SettingsPanel'

const DEFAULT_TIMES = { work: 25, short: 5, long: 15 }
const SESSIONS_BEFORE_LONG = 4

export const MODE_META = {
  work:  { label: '专注工作', gradient: 'from-rose-500/70 to-red-700/70',    accent: '#fb7185' },
  short: { label: '短暂休息', gradient: 'from-teal-400/70 to-emerald-600/70', accent: '#34d399' },
  long:  { label: '放松一下', gradient: 'from-blue-400/70 to-indigo-600/70',  accent: '#60a5fa' },
}

export default function App() {
  const [mode, setMode] = useState('work')
  const [times, setTimes] = useState(DEFAULT_TIMES)
  const [remaining, setRemaining] = useState(DEFAULT_TIMES.work * 60)
  const [running, setRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const [showSettings, setShowSettings] = useState(false)

  const tickRef = useRef(null)
  const modeRef = useRef(mode)
  modeRef.current = mode

  const meta = MODE_META[mode]
  const total = times[mode] * 60

  function stopTimer() {
    clearInterval(tickRef.current)
    setRunning(false)
  }

  const switchMode = useCallback((newMode, newTimes) => {
    stopTimer()
    setMode(newMode)
    setRemaining((newTimes ?? times)[newMode] * 60)
  }, [times])

  useEffect(() => {
    if (!running) return
    tickRef.current = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) {
          clearInterval(tickRef.current)
          // setTimeout 让状态更新不在 setInterval 回调里嵌套
          setTimeout(handleComplete, 0)
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => clearInterval(tickRef.current)
  }, [running, mode, times])

  function handleComplete() {
    setRunning(false)
    playSound()
    setSessions(prev => {
      const newSessions = modeRef.current === 'work' ? prev + 1 : prev
      const nextMode = modeRef.current !== 'work'
        ? 'work'
        : (newSessions % SESSIONS_BEFORE_LONG === 0 ? 'long' : 'short')
      setMode(nextMode)
      setRemaining(times[nextMode] * 60)
      if (Notification.permission === 'granted') {
        new Notification('番茄钟', {
          body: modeRef.current === 'work' ? '专注完成！开始休息吧 ☕' : '休息结束，继续专注！🍅',
          silent: true,
        })
      }
      return newSessions
    })
  }

  function playSound() {
    try {
      const ctx = new AudioContext()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.frequency.setValueAtTime(880, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3)
      gain.gain.setValueAtTime(0.35, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7)
      osc.start()
      osc.stop(ctx.currentTime + 0.7)
    } catch {}
  }

  function handleReset() {
    stopTimer()
    setRemaining(times[mode] * 60)
  }

  function handleToggle() {
    if (remaining === 0) { handleReset(); return }
    setRunning(r => !r)
  }

  function handleSkip() {
    stopTimer()
    handleComplete()
  }

  function handleSaveTimes(newTimes) {
    setTimes(newTimes)
    stopTimer()
    setRemaining(newTimes[mode] * 60)
    setShowSettings(false)
  }

  useEffect(() => {
    Notification.requestPermission()
  }, [])

  return (
    <div className="w-full h-full flex items-center justify-center">
      <motion.div
        className="relative w-full h-full flex flex-col overflow-hidden rounded-[28px]"
        style={{ WebkitAppRegion: 'drag' }}
      >
        {/* 背景渐变（随模式切换淡入淡出） */}
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            className={`absolute inset-0 bg-gradient-to-br ${meta.gradient}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
          />
        </AnimatePresence>

        {/* 毛玻璃叠层 */}
        <div
          className="absolute inset-0 rounded-[28px]"
          style={{
            backdropFilter: 'blur(48px) saturate(200%)',
            WebkitBackdropFilter: 'blur(48px) saturate(200%)',
            backgroundColor: 'rgba(10, 10, 18, 0.52)',
            border: '1px solid rgba(255,255,255,0.10)',
            boxShadow: '0 32px 64px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
          }}
        />

        {/* 内容区（no-drag，允许点击按钮） */}
        <div
          className="relative z-10 flex flex-col h-full"
          style={{ WebkitAppRegion: 'no-drag' }}
        >
          <TitleBar
            onClose={() => window.electronAPI?.closeWindow()}
            onMinimize={() => window.electronAPI?.minimizeWindow()}
            onSettings={() => setShowSettings(s => !s)}
            showSettings={showSettings}
          />

          <ModeSelector mode={mode} onSwitch={switchMode} />

          <div className="flex-1 flex flex-col items-center justify-center">
            <RingTimer
              remaining={remaining}
              total={total}
              accent={meta.accent}
              running={running}
            />
          </div>

          {/* 番茄完成进度点 */}
          <div className="flex justify-center gap-[10px] pb-4">
            {Array.from({ length: SESSIONS_BEFORE_LONG }).map((_, i) => (
              <motion.div
                key={i}
                className="w-[7px] h-[7px] rounded-full"
                animate={{
                  backgroundColor: i < sessions % SESSIONS_BEFORE_LONG
                    ? '#ffffff'
                    : 'rgba(255,255,255,0.22)',
                  scale: i < sessions % SESSIONS_BEFORE_LONG ? 1.3 : 1,
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              />
            ))}
          </div>

          <Controls
            running={running}
            onToggle={handleToggle}
            onReset={handleReset}
            onSkip={handleSkip}
            accent={meta.accent}
          />
        </div>

        {/* 设置面板（从底部滑入覆盖） */}
        <AnimatePresence>
          {showSettings && (
            <SettingsPanel
              times={times}
              onSave={handleSaveTimes}
              onClose={() => setShowSettings(false)}
            />
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
