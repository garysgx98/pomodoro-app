import { motion } from 'framer-motion'

// macOS 风格标题栏：左侧交通灯按钮 + 右侧设置齿轮
export default function TitleBar({ onClose, onMinimize, onSettings, showSettings }) {
  return (
    <div className="flex items-center justify-between px-5 pt-4 pb-2">
      {/* 交通灯按钮组 */}
      <div className="flex gap-[7px] group">
        <TrafficBtn color="#ff5f57" hoverColor="#ff3b30" onClick={onClose} label="×" />
        <TrafficBtn color="#febc2e" hoverColor="#ff9f0a" onClick={onMinimize} label="−" />
        <TrafficBtn color="#28c840" hoverColor="#30d158" onClick={() => {}} label=" " />
      </div>

      {/* 设置按钮 */}
      <motion.button
        onClick={onSettings}
        className="w-7 h-7 flex items-center justify-center rounded-full text-white/50 hover:text-white/90 transition-colors"
        whileTap={{ scale: 0.88 }}
        animate={{ rotate: showSettings ? 45 : 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      >
        <svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
        </svg>
      </motion.button>
    </div>
  )
}

function TrafficBtn({ color, hoverColor, onClick, label }) {
  return (
    <motion.button
      onClick={onClick}
      className="w-3 h-3 rounded-full flex items-center justify-center text-[7px] font-bold text-black/0 group-hover:text-black/50 transition-colors"
      style={{ backgroundColor: color }}
      whileHover={{ backgroundColor: hoverColor, scale: 1.1 }}
      whileTap={{ scale: 0.88 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
    >
      {label}
    </motion.button>
  )
}
