'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { HelpCircle } from 'lucide-react'

/**
 * Category data interface for top categories display
 */
interface CategoryData {
  name: string
  percentage: number
  color: string
}

/**
 * Props interface for TopCategories component
 */
interface TopCategoriesProps {
  categories?: CategoryData[]
}

/**
 * Top Categories Card Component
 * 
 * Displays a breakdown of time spent across different work categories
 * with horizontal progress bars showing percentage distribution.
 * 
 * Features:
 * - Compact card layout matching the design
 * - Horizontal progress bars with category colors
 * - Percentage display for each category
 * - Default demo data if no real data provided
 * - Optimized spacing and proportions
 */
export function TopCategories({ categories }: TopCategoriesProps) {
  // Default demo data matching the design
  const defaultCategories: CategoryData[] = [
    { name: 'Business', percentage: 46, color: 'bg-green-500' },
    { name: 'Communication & Scheduling', percentage: 24, color: 'bg-green-400' },
    { name: 'Utilities', percentage: 11, color: 'bg-green-300' },
    { name: 'Reference & Learning', percentage: 6, color: 'bg-green-200' },
    { name: 'Software Development', percentage: 3, color: 'bg-green-100' },
  ]

  const displayCategories = categories || defaultCategories

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-gray-900">
            Top categories
          </CardTitle>
          <HelpCircle className="w-4 h-4 text-gray-400" />
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3 pt-0">
        {displayCategories.map((category, index) => (
          <div key={index} className="space-y-1.5">
            {/* Category Name and Percentage */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                {category.name}
              </span>
              <span className="text-sm font-semibold text-gray-900">
                {category.percentage}%
              </span>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-1.5">
              <div
                className={`h-1.5 rounded-full ${category.color}`}
                style={{ width: `${category.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}