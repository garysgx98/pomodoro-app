import { useState } from 'react'
import { motion } from 'framer-motion'

export default function SettingsPanel({ times, onSave, onClose }) {
  const [local, setLocal] = useState({ ...times })

  function set(key, val) {
    const n = Math.max(1, Math.min(99, Number(val) || 1))
    setLocal(t => ({ ...t, [key]: n }))
  }

  return (
    <motion.div
      className="absolute inset-0 z-20 flex flex-col rounded-[28px] overflow-hidden"
      style={{
        backdropFilter: 'blur(48px) saturate(200%)',
        WebkitBackdropFilter: 'blur(48px) saturate(200%)',
        backgroundColor: 'rgba(10, 10, 18, 0.82)',
        border: '1px solid rgba(255,255,255,0.10)',
      }}
      initial={{ y: '100%', opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: '100%', opacity: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 38 }}
    >
      <div className="flex items-center justify-between px-6 pt-5 pb-3">
        <h2 className="text-white font-semibold text-base">时间设置</h2>
        <motion.button
          onClick={onClose}
          className="text-white/40 hover:text-white/80 transition-colors"
          whileTap={{ scale: 0.88 }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </motion.button>
      </div>

      <div className="flex-1 flex flex-col justify-center px-7 gap-5">
        {[
          { key: 'work',  label: '专注时长', icon: '🍅', max: 90 },
          { key: 'short', label: '短休息',   icon: '☕', max: 30 },
          { key: 'long',  label: '长休息',   icon: '🌿', max: 60 },
        ].map(({ key, label, icon, max }) => (
          <div key={key} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg">{icon}</span>
              <span className="text-white/80 text-sm font-medium">{label}</span>
            </div>
            <div className="flex items-center gap-3">
              <StepBtn onClick={() => set(key, local[key] - 1)}>−</StepBtn>
              <span className="text-white font-bold text-lg w-8 text-center">
                {local[key]}
              </span>
              <StepBtn onClick={() => set(key, local[key] + 1)}>+</StepBtn>
              <span className="text-white/40 text-sm w-6">分</span>
            </div>
          </div>
        ))}
      </div>

      <div className="px-7 pb-8">
        <motion.button
          onClick={() => onSave(local)}
          className="w-full py-3 rounded-2xl font-semibold text-white text-sm"
          style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}
          whileHover={{ backgroundColor: 'rgba(255,255,255,0.22)' }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        >
          保存并应用
        </motion.button>
      </div>
    </motion.div>
  )
}

function StepBtn({ onClick, children }) {
  return (
    <motion.button
      onClick={onClick}
      className="w-8 h-8 rounded-xl text-white/70 hover:text-white font-semibold text-lg flex items-center justify-center"
      style={{ backgroundColor: 'rgba(255,255,255,0.10)' }}
      whileHover={{ backgroundColor: 'rgba(255,255,255,0.18)', scale: 1.08 }}
      whileTap={{ scale: 0.88 }}
      transition={{ type: 'spring', stiffness: 600, damping: 28 }}
    >
      {children}
    </motion.button>
  )
}
