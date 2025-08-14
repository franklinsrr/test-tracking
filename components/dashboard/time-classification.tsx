interface TimeClassificationProps {
  coreWork: number
  nonCoreWork: number
  unproductive: number
}

export function TimeClassification({ coreWork, nonCoreWork, unproductive }: TimeClassificationProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Work Time Classification</h2>
        <button className="text-gray-400 hover:text-gray-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      </div>

      <div className="space-y-6">
        {/* Main percentage */}
        <div>
          <div className="flex items-baseline gap-1 mb-1">
            <span className="text-5xl font-semibold text-gray-900">{coreWork}%</span>
          </div>
          <p className="text-sm text-gray-600">Core work</p>
        </div>

        {/* Progress bar */}
        <div className="relative">
          <div className="h-8 bg-gray-100 rounded-full overflow-hidden flex">
            <div 
              className="bg-blue-500 transition-all duration-300"
              style={{ width: `${coreWork}%` }}
            />
            <div 
              className="bg-gray-400 transition-all duration-300"
              style={{ width: `${nonCoreWork}%` }}
            />
            <div 
              className="bg-red-500 transition-all duration-300"
              style={{ width: `${unproductive}%` }}
            />
          </div>
          
          {/* Percentage markers */}
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-sm text-gray-600">{coreWork}% Core work</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gray-400"></div>
              <span className="text-sm text-gray-600">{nonCoreWork}% Non-core work</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-sm text-gray-600">{unproductive}% Unproductive</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
