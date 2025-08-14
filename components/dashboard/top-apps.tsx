interface App {
  name: string
  icon: string
  time: string
  hours: number
  color: string
}

interface TopAppsProps {
  apps: App[]
}

const appIcons: Record<string, string> = {
  figma: '🎨',
  'vs code': '💻',
  notion: '📝',
  slack: '💬',
  gmail: '📧',
}

const appColors: Record<string, string> = {
  figma: 'bg-purple-500',
  'vs code': 'bg-blue-500',
  notion: 'bg-gray-900',
  slack: 'bg-green-500',
  gmail: 'bg-red-500',
}

export function TopApps({ apps }: TopAppsProps) {
  const maxHours = Math.max(...apps.map(app => app.hours))

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Top Used Websites & Apps</h2>
        <button className="text-gray-400 hover:text-gray-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      </div>

      <div className="space-y-4">
        {apps.map((app, index) => {
          const percentage = (app.hours / maxHours) * 100
          const iconKey = app.name.toLowerCase()
          const colorKey = app.name.toLowerCase()

          return (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded flex items-center justify-center text-lg">
                    {appIcons[iconKey] || '📱'}
                  </div>
                  <span className="font-medium text-gray-900">{app.name}</span>
                </div>
                <span className="text-sm text-gray-600 font-medium">{app.time}</span>
              </div>
              
              <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className={`absolute left-0 top-0 h-full transition-all duration-500 rounded-full ${
                    appColors[colorKey] || 'bg-gray-400'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
