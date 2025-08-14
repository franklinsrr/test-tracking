'use client'

import { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react'

interface TimerContextType {
  isModalOpen: boolean
  isMinimized: boolean
  isRunning: boolean
  seconds: number
  selectedProject: string
  selectedTask: string
  startTime: Date | null
  openModal: () => void
  closeModal: () => void
  minimizeModal: () => void
  maximizeModal: () => void
  startTimer: (projectId: string, taskId?: string) => void
  stopTimer: () => void
  setTimerData: (data: { projectId: string; taskId?: string }) => void
}

const TimerContext = createContext<TimerContextType | undefined>(undefined)

export function TimerProvider({ children }: { children: ReactNode }) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [selectedProject, setSelectedProject] = useState('')
  const [selectedTask, setSelectedTask] = useState('')
  const [startTime, setStartTime] = useState<Date | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds(s => s + 1)
      }, 1000)
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning])

  const openModal = () => {
    setIsModalOpen(true)
    setIsMinimized(false)
  }

  const closeModal = () => {
    if (isRunning) {
      if (!confirm('Timer is running. Are you sure you want to close without saving?')) {
        return
      }
      setIsRunning(false)
      setSeconds(0)
      setStartTime(null)
    }
    setIsModalOpen(false)
    setIsMinimized(false)
  }

  const minimizeModal = () => {
    setIsMinimized(true)
  }

  const maximizeModal = () => {
    setIsMinimized(false)
    setIsModalOpen(true)
  }

  const startTimer = (projectId: string, taskId?: string) => {
    setSelectedProject(projectId)
    setSelectedTask(taskId || '')
    setStartTime(new Date())
    setIsRunning(true)
  }

  const stopTimer = () => {
    setIsRunning(false)
    setSeconds(0)
    setStartTime(null)
  }

  const setTimerData = ({ projectId, taskId }: { projectId: string; taskId?: string }) => {
    setSelectedProject(projectId)
    setSelectedTask(taskId || '')
  }

  return (
    <TimerContext.Provider
      value={{
        isModalOpen,
        isMinimized,
        isRunning,
        seconds,
        selectedProject,
        selectedTask,
        startTime,
        openModal,
        closeModal,
        minimizeModal,
        maximizeModal,
        startTimer,
        stopTimer,
        setTimerData
      }}
    >
      {children}
    </TimerContext.Provider>
  )
}

export function useTimer() {
  const context = useContext(TimerContext)
  if (context === undefined) {
    throw new Error('useTimer must be used within a TimerProvider')
  }
  return context
}
