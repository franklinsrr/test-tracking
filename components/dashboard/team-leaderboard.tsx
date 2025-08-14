'use client'

import { useState, useEffect } from 'react'
import { Star, Trophy, Award, TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface TeamMember {
  id: string
  rank: number
  name: string
  initials: string
  avatar?: string
  time: string
  totalSeconds: number
  activity: number
  coreWork: number
  achievements: string[]
  trend?: 'up' | 'down' | 'same'
  trendValue?: number
}

interface TeamLeaderboardProps {
  members?: TeamMember[]
  className?: string
}

const defaultMembers: TeamMember[] = [
  {
    id: '1',
    rank: 1,
    name: 'Alex Johnson',
    initials: 'AJ',
    time: '5h 32m',
    totalSeconds: 19920,
    activity: 56,
    coreWork: 92,
    achievements: ['star', 'trophy'],
    trend: 'up',
    trendValue: 12
  },
  {
    id: '2',
    rank: 2,
    name: 'Maria Garcia',
    initials: 'MG',
    time: '6h 11m',
    totalSeconds: 22260,
    activity: 48,
    coreWork: 75,
    achievements: ['star'],
    trend: 'same',
    trendValue: 0
  },
  {
    id: '3',
    rank: 3,
    name: 'Ben Carter',
    initials: 'BC',
    time: '4h 05m',
    totalSeconds: 14700,
    activity: 74,
    coreWork: 72,
    achievements: [],
    trend: 'down',
    trendValue: -5
  },
  {
    id: '4',
    rank: 4,
    name: 'Chloe Wang',
    initials: 'CW',
    time: '3h 45m',
    totalSeconds: 13500,
    activity: 38,
    coreWork: 67,
    achievements: [],
    trend: 'up',
    trendValue: 8
  },
  {
    id: '5',
    rank: 5,
    name: 'David Lee',
    initials: 'DL',
    time: '5h 50m',
    totalSeconds: 21000,
    activity: 56,
    coreWork: 56,
    achievements: [],
    trend: 'down',
    trendValue: -3
  },
  {
    id: '6',
    rank: 6,
    name: 'Olivia Chen',
    initials: 'OC',
    time: '7h 02m',
    totalSeconds: 25320,
    activity: 68,
    coreWork: 85,
    achievements: ['star', 'trophy', 'award'],
    trend: 'up',
    trendValue: 15
  }
]

export function TeamLeaderboard({ members = defaultMembers, className = '' }: TeamLeaderboardProps) {
  const [showTrendData, setShowTrendData] = useState(false)
  const [sortBy, setSortBy] = useState<'time' | 'activity' | 'coreWork'>('time')
  const [sortedMembers, setSortedMembers] = useState(members)

  useEffect(() => {
    setSortedMembers(members)
  }, [members])

  const handleSort = (column: 'time' | 'activity' | 'coreWork') => {
    setSortBy(column)
    const sorted = [...sortedMembers].sort((a, b) => {
      switch (column) {
        case 'time':
          return b.totalSeconds - a.totalSeconds
        case 'activity':
          return b.activity - a.activity
        case 'coreWork':
          return b.coreWork - a.coreWork
        default:
          return 0
      }
    })
    // Update ranks based on new sort
    sorted.forEach((member, index) => {
      member.rank = index + 1
    })
    setSortedMembers(sorted)
  }

  const getAchievementIcon = (achievement: string) => {
    switch (achievement) {
      case 'star':
        return <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
      case 'trophy':
        return <Trophy className="w-5 h-5 fill-gray-400 text-gray-400" />
      case 'award':
        return <Award className="w-5 h-5 fill-green-500 text-green-500" />
      default:
        return null
    }
  }

  const getActivityColor = (activity: number) => {
    if (activity >= 70) return 'bg-green-500'
    if (activity >= 50) return 'bg-orange-500'
    return 'bg-orange-500' // Default to orange as shown in design
  }

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Team Leaderboard</h2>
        <div className="flex items-center gap-3">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={showTrendData}
              onChange={(e) => setShowTrendData(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
            <span className="ml-2 text-sm text-gray-600">Trend data</span>
          </label>
          <button className="text-gray-400 hover:text-gray-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto -mx-6 px-6">
        <table className="w-full">
          <thead>
            <tr className="text-left border-b border-gray-200">
              <th className="pb-3 pr-8 text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                
              </th>
              <th className="pb-3 pr-8 text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[200px]">
                Name
              </th>
              <th 
                className="pb-3 pr-8 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700 transition-colors"
                onClick={() => handleSort('time')}
              >
                <div className="flex items-center gap-1">
                  Time
                  {sortBy === 'time' && <span className="text-purple-600">↓</span>}
                </div>
              </th>
              <th 
                className="pb-3 pr-8 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700 transition-colors"
                onClick={() => handleSort('activity')}
              >
                <div className="flex items-center gap-1">
                  Activity
                  {sortBy === 'activity' && <span className="text-purple-600">↓</span>}
                </div>
              </th>
              <th 
                className="pb-3 pr-8 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700 transition-colors"
                onClick={() => handleSort('coreWork')}
              >
                <div className="flex items-center gap-1">
                  Core Work
                  {sortBy === 'coreWork' && <span className="text-purple-600">↓</span>}
                </div>
              </th>
              <th className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Achievements
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedMembers.map((member) => (
              <tr key={member.id} className="border-b border-gray-100 last:border-0">
                <td className="py-4 pr-8 text-sm text-gray-500 font-medium">
                  {member.rank}
                </td>
                <td className="py-4 pr-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-sm font-medium text-gray-700">
                      {member.avatar ? (
                        <img src={member.avatar} alt={member.name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        member.initials
                      )}
                    </div>
                    <span className="font-medium text-gray-900">{member.name}</span>
                  </div>
                </td>
                <td className="py-4 pr-8">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-900">{member.time}</span>
                    {showTrendData && member.trend && (
                      <div className="flex items-center gap-1">
                        {member.trend === 'up' && <TrendingUp className="w-4 h-4 text-green-600" />}
                        {member.trend === 'down' && <TrendingDown className="w-4 h-4 text-red-600" />}
                        {member.trend === 'same' && <Minus className="w-4 h-4 text-gray-400" />}
                        <span className={`text-xs font-medium ${
                          member.trend === 'up' ? 'text-green-600' : 
                          member.trend === 'down' ? 'text-red-600' : 
                          'text-gray-500'
                        }`}>
                          {member.trend === 'up' && '+'}
                          {member.trendValue !== 0 && `${member.trendValue}%`}
                        </span>
                      </div>
                    )}
                  </div>
                </td>
                <td className="py-4 pr-8">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold text-white ${getActivityColor(member.activity)}`}>
                    {member.activity}%
                  </span>
                </td>
                <td className="py-4 pr-8">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-2 border-blue-500 text-blue-600 font-semibold text-sm">
                    {member.coreWork}
                  </div>
                </td>
                <td className="py-4">
                  <div className="flex items-center gap-2">
                    {member.achievements.map((achievement, index) => (
                      <span key={index}>{getAchievementIcon(achievement)}</span>
                    ))}
                    {member.achievements.length === 0 && (
                      <span className="text-gray-400 text-sm">-</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
