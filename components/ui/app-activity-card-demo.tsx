'use client'

import { AppActivityCard } from './app-activity-card'

/**
 * Demo component showing AppActivityCard usage examples
 * 
 * This demonstrates the component with various apps and durations,
 * showing how it would look in the actual categorization interface.
 */
export function AppActivityCardDemo() {
  const handleMoveLeft = (appName: string) => {
    console.log(`Moving ${appName} to previous category`)
  }

  const handleMoveRight = (appName: string) => {
    console.log(`Moving ${appName} to next category`)
  }

  const sampleApps = [
    {
      name: 'figma.com',
      duration: 4380, // 1h 13m
      category: 'focus' as const,
    },
    {
      name: 'vscode',
      duration: 2712, // 45m 12s  
      category: 'focus' as const,
    },
    {
      name: 'Gmail',
      duration: 2220, // 37m
      category: 'other' as const,
    },
    {
      name: 'zoom.us',
      duration: 2553, // 42m 33s
      category: 'other' as const,
    },
    {
      name: 'timetracker',
      duration: 720, // 12m
      category: 'neutral' as const,
    },
    {
      name: 'reddit.com',
      duration: 733, // 12m 13s
      category: 'neutral' as const,
    },
    {
      name: 'netflix.com',
      duration: 2712, // 45m 12s
      category: 'distracting' as const,
    },
    {
      name: 'youtube.com',
      duration: 453, // 7m 33s
      category: 'distracting' as const,
    }
  ]

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">AppActivityCard Demo</h1>
        
        {/* Grid layout similar to the categorization page */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Focus Work Column */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Focus Work</h2>
            <div className="space-y-3">
              {sampleApps
                .filter(app => app.category === 'focus')
                .map((app) => (
                  <AppActivityCard
                    key={app.name}
                    appName={app.name}
                    duration={app.duration}
                    category={app.category}
                    onMoveLeft={() => handleMoveLeft(app.name)}
                    onMoveRight={() => handleMoveRight(app.name)}
                  />
                ))}
            </div>
          </div>

          {/* Other Work Column */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Other Work</h2>
            <div className="space-y-3">
              {sampleApps
                .filter(app => app.category === 'other')
                .map((app) => (
                  <AppActivityCard
                    key={app.name}
                    appName={app.name}
                    duration={app.duration}
                    category={app.category}
                    onMoveLeft={() => handleMoveLeft(app.name)}
                    onMoveRight={() => handleMoveRight(app.name)}
                  />
                ))}
            </div>
          </div>

          {/* Neutral Column */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Neutral</h2>
            <div className="space-y-3">
              {sampleApps
                .filter(app => app.category === 'neutral')
                .map((app) => (
                  <AppActivityCard
                    key={app.name}
                    appName={app.name}
                    duration={app.duration}
                    category={app.category}
                    onMoveLeft={() => handleMoveLeft(app.name)}
                    onMoveRight={() => handleMoveRight(app.name)}
                  />
                ))}
            </div>
          </div>

          {/* Personal or Distracting Column */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Personal or Distracting</h2>
            <div className="space-y-3">
              {sampleApps
                .filter(app => app.category === 'distracting')
                .map((app) => (
                  <AppActivityCard
                    key={app.name}
                    appName={app.name}
                    duration={app.duration}
                    category={app.category}
                    onMoveLeft={() => handleMoveLeft(app.name)}
                    onMoveRight={() => handleMoveRight(app.name)}
                  />
                ))}
            </div>
          </div>
        </div>

        {/* Usage Examples */}
        <div className="mt-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Usage Examples</h2>
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Different Time Formats</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <AppActivityCard
                appName="Long Session"
                duration={7893} // 2h 11m 33s -> shows as "2h 11m"
                onMoveLeft={() => {}}
                onMoveRight={() => {}}
              />
              <AppActivityCard
                appName="Medium Session"
                duration={1532} // 25m 32s
                onMoveLeft={() => {}}
                onMoveRight={() => {}}
              />
              <AppActivityCard
                appName="Short Session"
                duration={45} // 45s
                onMoveLeft={() => {}}
                onMoveRight={() => {}}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
