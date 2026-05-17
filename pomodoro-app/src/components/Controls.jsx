import { motion } from 'framer-motion'

export default function Controls({ running, onToggle, onReset, onSkip, accent }) {
  return (
    <div className="flex items-center justify-center gap-4 px-8 pb-7 pt-2">
      {/* 重置 */}
      <GhostBtn onClick={onReset} title="重置">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </svg>
        重置
      </GhostBtn>

      {/* 开始 / 暂停（主按钮） */}
      <motion.button
        onClick={onToggle}
        className="flex items-center justify-center gap-2 px-8 py-3 rounded-2xl font-semibold text-base"
        style={{
          background: `linear-gradient(135deg, ${accent}, ${accent}cc)`,
          color: '#fff',
          boxShadow: `0 8px 24px ${accent}55`,
          minWidth: 120,
        }}
        whileHover={{ scale: 1.05, boxShadow: `0 12px 32px ${accent}77` }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 500, damping: 25 }}
      >
        {running ? (
          <>
            <PauseIcon />
            暂停
          </>
        ) : (
          <>
            <PlayIcon />
            开始
          </>
        )}
      </motion.button>

      {/* 跳过 */}
      <GhostBtn onClick={onSkip} title="跳过">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="5 4 15 12 5 20 5 4" />
          <line x1="19" y1="5" x2="19" y2="19" />
        </svg>
        跳过
      </GhostBtn>
    </div>
  )
}

function GhostBtn({ onClick, title, children }) {
  return (
    <motion.button
      onClick={onClick}
      title={title}
      className="flex flex-col items-center gap-1 px-4 py-2.5 rounded-xl text-white/60 hover:text-white text-xs font-medium"
      style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
      whileHover={{ backgroundColor: 'rgba(255,255,255,0.14)', scale: 1.05 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 500, damping: 28 }}
    >
      {children}
    </motion.button>
  )
}

function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  )
}
