'use client'

import { useState } from 'react'
import { CategoryColumn } from './category-column'

/**
 * Demo component showing CategoryColumn usage with multiple columns
 * 
 * This demonstrates the complete categorization interface with smooth animations
 * when moving cards between categories.
 */
export function CategoryColumnDemo() {
  // Sample data structure for demonstration
  const [categories, setCategories] = useState({
    focus: {
      name: 'Focus Work',
      color: 'blue' as const,
      cards: [
        {
          id: 'figma-1',
          appName: 'figma.com',
          duration: 4380, // 1h 13m
          category: 'focus' as const
        },
        {
          id: 'vscode-1', 
          appName: 'vscode',
          duration: 2712, // 45m 12s
          category: 'focus' as const
        },
        {
          id: 'cursor-1',
          appName: 'Cursor',
          duration: 1810, // 30m 10s
          category: 'focus' as const
        },
        {
          id: 'sheets-1',
          appName: 'Google Spreadsheets',
          duration: 1644, // 27m 24s
          category: 'focus' as const
        },
        {
          id: 'slack-1',
          appName: 'slack.com',
          duration: 912, // 15m 12s
          category: 'focus' as const
        },
        {
          id: 'miro-1',
          appName: 'miro.com',
          duration: 644, // 10m 44s
          category: 'focus' as const
        }
      ]
    },
    other: {
      name: 'Other Work',
      color: 'cyan' as const,
      cards: [
        {
          id: 'gmail-1',
          appName: 'Gmail',
          duration: 2220, // 37m
          category: 'other' as const
        },
        {
          id: 'zoom-1',
          appName: 'zoom.us',
          duration: 2553, // 42m 33s
          category: 'other' as const
        },
        {
          id: 'docs-1',
          appName: 'docs.google.com',
          duration: 1322, // 22m 2s
          category: 'other' as const
        },
        {
          id: 'claude-1',
          appName: 'claude.ai',
          duration: 1850, // 30m 50s
          category: 'other' as const
        },
        {
          id: 'teams-1',
          appName: 'teams.microsoft.com',
          duration: 1037, // 17m 17s
          category: 'other' as const
        }
      ]
    },
    neutral: {
      name: 'Neutral',
      color: 'gray' as const,
      cards: [
        {
          id: 'timetracker-1',
          appName: 'timetracker',
          duration: 720, // 12m
          category: 'neutral' as const
        },
        {
          id: 'reddit-1',
          appName: 'reddit.com',
          duration: 733, // 12m 13s
          category: 'neutral' as const
        },
        {
          id: 'wiki-1',
          appName: 'wikipedia.org',
          duration: 567, // 9m 27s
          category: 'neutral' as const
        },
        {
          id: 'news-1',
          appName: 'news.ycombinator.com',
          duration: 422, // 7m 2s
          category: 'neutral' as const
        }
      ]
    },
    distracting: {
      name: 'Personal or Distracting',
      color: 'pink' as const,
      cards: [
        {
          id: 'netflix-1',
          appName: 'netflix.com',
          duration: 2712, // 45m 12s
          category: 'distracting' as const
        },
        {
          id: 'youtube-1',
          appName: 'youtube.com',
          duration: 453, // 7m 33s
          category: 'distracting' as const
        },
        {
          id: 'gaming-1',
          appName: 'gaming apps',
          duration: 1855, // 30m 55s
          category: 'distracting' as const
        },
        {
          id: 'spotify-1',
          appName: 'spotify.com',
          duration: 1533, // 25m 33s
          category: 'distracting' as const
        },
        {
          id: 'discord-1',
          appName: 'discord.com',
          duration: 1344, // 22m 24s
          category: 'distracting' as const
        },
        {
          id: 'twitch-1',
          appName: 'twitch.tv',
          duration: 1127, // 18m 47s
          category: 'distracting' as const
        }
      ]
    }
  })

  /**
   * Calculate total time for a category
   */
  const calculateTotalTime = (cards: any[]) => {
    return cards.reduce((total, card) => total + card.duration, 0)
  }

  /**
   * Handle moving cards between categories
   */
  const handleCardMove = (cardId: string, direction: 'left' | 'right') => {
    const categoryOrder = ['focus', 'other', 'neutral', 'distracting']
    
    // Find which category the card is currently in
    let currentCategoryKey = ''
    let cardToMove = null
    
    for (const [key, category] of Object.entries(categories)) {
      const card = category.cards.find(c => c.id === cardId)
      if (card) {
        currentCategoryKey = key
        cardToMove = card
        break
      }
    }
    
    if (!cardToMove || !currentCategoryKey) return
    
    // Calculate target category
    const currentIndex = categoryOrder.indexOf(currentCategoryKey)
    let targetIndex = direction === 'left' ? currentIndex - 1 : currentIndex + 1
    
    // Wrap around if needed
    if (targetIndex < 0) targetIndex = categoryOrder.length - 1
    if (targetIndex >= categoryOrder.length) targetIndex = 0
    
    const targetCategoryKey = categoryOrder[targetIndex]
    
    // Update state to move the card
    setCategories(prev => {
      const newCategories = { ...prev }
      
      // Remove from current category
      newCategories[currentCategoryKey] = {
        ...newCategories[currentCategoryKey],
        cards: newCategories[currentCategoryKey].cards.filter(c => c.id !== cardId)
      }
      
      // Add to target category with updated category property
      const updatedCard = {
        ...cardToMove,
        category: targetCategoryKey === 'distracting' ? 'distracting' : targetCategoryKey
      }
      
      newCategories[targetCategoryKey] = {
        ...newCategories[targetCategoryKey],
        cards: [...newCategories[targetCategoryKey].cards, updatedCard]
      }
      
      return newCategories
    })
    
    console.log(`Moved ${cardToMove.appName} from ${currentCategoryKey} to ${targetCategoryKey}`)
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Categorize Apps & URLs</h1>
          <p className="text-gray-600 mb-4">
            Change categories for activities by hovering and clicking "More Details".
          </p>
          <p className="text-gray-600 mb-6">
            Adjust your activities' productivity score by using the arrows on the left and right of the activity's card.
          </p>
          
          <div className="flex gap-4 mb-6">
            <button className="px-4 py-2 bg-gray-800 text-white rounded-lg font-medium">
              Sort uncategorized
            </button>
            <button className="px-4 py-2 bg-gray-800 text-white rounded-lg font-medium">
              Manage categories
            </button>
          </div>
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[600px]">
          <CategoryColumn
            category={categories.focus.name}
            totalTime={calculateTotalTime(categories.focus.cards)}
            cards={categories.focus.cards}
            color={categories.focus.color}
            onCardMove={handleCardMove}
          />
          
          <CategoryColumn
            category={categories.other.name}
            totalTime={calculateTotalTime(categories.other.cards)}
            cards={categories.other.cards}
            color={categories.other.color}
            onCardMove={handleCardMove}
          />
          
          <CategoryColumn
            category={categories.neutral.name}
            totalTime={calculateTotalTime(categories.neutral.cards)}
            cards={categories.neutral.cards}
            color={categories.neutral.color}
            onCardMove={handleCardMove}
          />
          
          <CategoryColumn
            category={categories.distracting.name}
            totalTime={calculateTotalTime(categories.distracting.cards)}
            cards={categories.distracting.cards}
            color={categories.distracting.color}
            onCardMove={handleCardMove}
          />
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-white rounded-lg p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">How to Use</h3>
          <ul className="space-y-2 text-gray-600">
            <li>• Hover over any app card to see the movement arrows</li>
            <li>• Click the left arrow to move the app to the previous category</li>
            <li>• Click the right arrow to move the app to the next category</li>
            <li>• Cards are automatically sorted by duration (highest first)</li>
            <li>• Watch the smooth animations as cards move between categories!</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
