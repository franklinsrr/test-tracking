'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'

interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  avatar?: string
  className?: string
  animate?: boolean
}

export function StatCard({ title, value, subtitle, avatar, className = '', animate = true }: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(value)
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    if (animate && value !== displayValue) {
      setIsUpdating(true)
      const timer = setTimeout(() => {
        setDisplayValue(value)
        setIsUpdating(false)
      }, 300)
      return () => clearTimeout(timer)
    } else {
      setDisplayValue(value)
    }
  }, [value, displayValue, animate])

  return (
    <motion.div 
      className={`bg-white rounded-lg border border-gray-200 p-6 relative overflow-hidden ${className}`}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <AnimatePresence>
        {isUpdating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-purple-50/50 z-10 pointer-events-none"
          />
        )}
      </AnimatePresence>
      
      <p className="text-sm font-medium text-gray-500 mb-2">{title}</p>
      
      <div className="flex items-center justify-between">
        <div>
          <AnimatePresence mode="wait">
            <motion.h3
              key={displayValue}
              initial={animate ? { opacity: 0, y: 20 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={animate ? { opacity: 0, y: -20 } : false}
              transition={{ duration: 0.3 }}
              className="text-3xl font-semibold text-gray-900"
            >
              {displayValue}
            </motion.h3>
          </AnimatePresence>
          {subtitle && (
            <motion.div 
              className="flex items-center gap-2 mt-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {avatar && (
                <div className="w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-medium">
                  {avatar}
                </div>
              )}
              <p className="text-sm font-medium text-gray-700">{subtitle}</p>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
