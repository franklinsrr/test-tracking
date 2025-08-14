'use client'

import { useState } from 'react'
import { TrendingUp, Star, Trophy, Award } from 'lucide-react'

interface TeamMember {
  id: string
  rank: number
  name: string
  initials: string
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

export function TeamLeaderboard({ members = defaultMembers }: TeamLeaderboardProps) {
  const [showTrendData, setShowTrendData] = useState(false)
  const [sortBy, setSortBy] = useState<'time' | 'activity' | 'coreWork'>('time')
  const [sortedMembers, setSortedMembers] = useState(members)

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
        return <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
      case 'trophy':
        return <Trophy className="w-4 h-4 fill-gray-400 text-gray-400" />
      case 'award':
        return <Award className="w-4 h-4 fill-green-500 text-green-500" />
      default:
        return null
    }
  }

  const getActivityColor = (activity: number) => {
    if (activity >= 70) return 'bg-green-500'
    if (activity >= 50) return 'bg-orange-500'
    return 'bg-red-500'
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Team Leaderboard</h2>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              checked={showTrendData}
              onChange={(e) => setShowTrendData(e.target.checked)}
              className="w-4 h-4 text-purple-600 rounded border-gray-300 focus:ring-purple-500"
            />
            Trend data
          </label>
          <button className="text-gray-400 hover:text-gray-600 ml-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left border-b border-gray-200">
              <th className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
                
              </th>
              <th className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th 
                className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                onClick={() => handleSort('time')}
              >
                Time {sortBy === 'time' && '↓'}
              </th>
              <th 
                className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                onClick={() => handleSort('activity')}
              >
                Activity {sortBy === 'activity' && '↓'}
              </th>
              <th 
                className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                onClick={() => handleSort('coreWork')}
              >
                Core Work {sortBy === 'coreWork' && '↓'}
              </th>
              <th className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Achievements
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sortedMembers.map((member) => (
              <tr key={member.id} className="group hover:bg-gray-50 transition-colors">
                <td className="py-4 text-sm text-gray-500">
                  {member.rank}
                </td>
                <td className="py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-sm font-medium text-gray-700">
                      {member.initials}
                    </div>
                    <span className="font-medium text-gray-900">{member.name}</span>
                  </div>
                </td>
                <td className="py-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-900">{member.time}</span>
                    {showTrendData && member.trend && (
                      <span className={`text-xs font-medium ${
                        member.trend === 'up' ? 'text-green-600' : 
                        member.trend === 'down' ? 'text-red-600' : 
                        'text-gray-500'
                      }`}>
                        {member.trend === 'up' && '+'}
                        {member.trendValue}%
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-white ${getActivityColor(member.activity)}`}>
                    {member.activity}%
                  </span>
                </td>
                <td className="py-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-2 border-blue-500 text-blue-600 font-semibold text-sm">
                    {member.coreWork}
                  </div>
                </td>
                <td className="py-4">
                  <div className="flex items-center gap-1">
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
