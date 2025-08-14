'use client'

import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import * as Select from '@radix-ui/react-select'
import { X, ChevronDown } from 'lucide-react'
import { toast } from 'sonner'

/**
 * Top-level category options
 */
const TOP_LEVEL_CATEGORIES = [
  'Business',
  'Communication & Scheduling',
  'Social Networking',
  'Design & Composition',
  'Entertainment',
  'News & Opinion',
  'Reference & Learning',
  'Software Development',
  'Shopping',
  'Utilities',
  'Miscellaneous'
]

/**
 * Productivity level options
 */
const PRODUCTIVITY_LEVELS = [
  { value: 'focus_work', label: 'Focus Work', color: 'text-blue-600', bgColor: 'bg-blue-100' },
  { value: 'other_work', label: 'Other Work', color: 'text-cyan-600', bgColor: 'bg-cyan-100' },
  { value: 'neutral', label: 'Neutral', color: 'text-gray-600', bgColor: 'bg-gray-100' },
  { value: 'personal', label: 'Personal', color: 'text-purple-600', bgColor: 'bg-purple-100' },
  { value: 'distracting', label: 'Distracting', color: 'text-orange-600', bgColor: 'bg-orange-100' }
]

interface AddCategoryModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCategoryAdded?: (category: NewCategory) => void
  defaultTopLevelCategory?: string
}

interface NewCategory {
  topLevelCategory: string
  name: string
  productivityLevel: string
}

interface FormErrors {
  topLevelCategory?: string
  name?: string
  productivityLevel?: string
}

/**
 * AddCategoryModal Component
 * 
 * Modal for adding new categories or sub-categories
 */
export function AddCategoryModal({ 
  open, 
  onOpenChange, 
  onCategoryAdded,
  defaultTopLevelCategory 
}: AddCategoryModalProps) {
  const [formData, setFormData] = useState<NewCategory>({
    topLevelCategory: defaultTopLevelCategory || '',
    name: '',
    productivityLevel: 'neutral'
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  /**
   * Validate form data
   */
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.topLevelCategory.trim()) {
      newErrors.topLevelCategory = 'Please select a top-level category'
    }

    if (!formData.name.trim()) {
      newErrors.name = 'Category name is required'
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Category name must be at least 2 characters'
    } else if (formData.name.trim().length > 50) {
      newErrors.name = 'Category name must be less than 50 characters'
    }

    if (!formData.productivityLevel) {
      newErrors.productivityLevel = 'Please select a productivity level'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)

    try {
      // Call the parent callback with the new category data
      onCategoryAdded?.({
        topLevelCategory: formData.topLevelCategory,
        name: formData.name.trim(),
        productivityLevel: formData.productivityLevel
      })

      toast.success('Category added successfully')
      
      // Reset form and close modal
      handleReset()
      onOpenChange(false)
    } catch (error) {
      console.error('Error adding category:', error)
      toast.error('Failed to add category')
    } finally {
      setIsSubmitting(false)
    }
  }

  /**
   * Reset form to initial state
   */
  const handleReset = () => {
    setFormData({
      topLevelCategory: defaultTopLevelCategory || '',
      name: '',
      productivityLevel: 'neutral'
    })
    setErrors({})
  }

  /**
   * Handle modal close
   */
  const handleClose = () => {
    if (!isSubmitting) {
      handleReset()
      onOpenChange(false)
    }
  }

  /**
   * Handle field changes
   */
  const handleFieldChange = (field: keyof NewCategory, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  /**
   * Get productivity level display info
   */
  const getProductivityLevelInfo = (value: string) => {
    return PRODUCTIVITY_LEVELS.find(level => level.value === value)
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleClose}>
      <Dialog.Portal>
        {/* Backdrop */}
        <Dialog.Overlay className="fixed inset-0 bg-gray-900/20 backdrop-blur-[2px] z-40" />
        
        {/* Modal */}
        <Dialog.Content className="fixed left-[50%] top-[50%] z-50 w-[90vw] max-w-md translate-x-[-50%] translate-y-[-50%] bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <Dialog.Title className="text-xl font-semibold text-gray-900">
              Create a new category
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Close"
                disabled={isSubmitting}
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </Dialog.Close>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Top-level Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Top-level Category:
              </label>
              <Select.Root
                value={formData.topLevelCategory}
                onValueChange={(value) => handleFieldChange('topLevelCategory', value)}
                disabled={isSubmitting}
              >
                <Select.Trigger
                  className={`inline-flex items-center justify-between w-full px-4 py-3 text-sm bg-white border rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 ${
                    errors.topLevelCategory ? 'border-red-300' : 'border-gray-300'
                  }`}
                  aria-label="Select top-level category"
                >
                  <Select.Value placeholder="Select a category" />
                  <Select.Icon>
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  </Select.Icon>
                </Select.Trigger>

                <Select.Portal>
                  <Select.Content className="overflow-hidden bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <Select.Viewport className="p-1">
                      {TOP_LEVEL_CATEGORIES.map((category) => (
                        <Select.Item
                          key={category}
                          value={category}
                          className="relative flex items-center px-3 py-2 text-sm rounded-md hover:bg-gray-100 focus:bg-gray-100 outline-none select-none cursor-pointer data-[state=checked]:bg-gray-100"
                        >
                          <Select.ItemText>{category}</Select.ItemText>
                        </Select.Item>
                      ))}
                    </Select.Viewport>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>
              {errors.topLevelCategory && (
                <p className="mt-1 text-sm text-red-600">{errors.topLevelCategory}</p>
              )}
            </div>

            {/* Category Name */}
            <div>
              <label htmlFor="categoryName" className="block text-sm font-medium text-gray-700 mb-2">
                Category Name:
              </label>
              <input
                id="categoryName"
                type="text"
                value={formData.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                className={`w-full px-4 py-3 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-50 ${
                  errors.name ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter category name"
                disabled={isSubmitting}
                maxLength={50}
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name}</p>
              )}
            </div>

            {/* Default Productivity Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Default Productivity Level:
              </label>
              <Select.Root
                value={formData.productivityLevel}
                onValueChange={(value) => handleFieldChange('productivityLevel', value)}
                disabled={isSubmitting}
              >
                <Select.Trigger
                  className={`inline-flex items-center justify-between w-full px-4 py-3 text-sm bg-white border rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 ${
                    errors.productivityLevel ? 'border-red-300' : 'border-gray-300'
                  }`}
                  aria-label="Select productivity level"
                >
                  <div className="flex items-center gap-2">
                    {formData.productivityLevel && (
                      <div className={`w-2 h-2 rounded-full ${getProductivityLevelInfo(formData.productivityLevel)?.bgColor}`} />
                    )}
                    <Select.Value />
                  </div>
                  <Select.Icon>
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  </Select.Icon>
                </Select.Trigger>

                <Select.Portal>
                  <Select.Content className="overflow-hidden bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <Select.Viewport className="p-1">
                      {PRODUCTIVITY_LEVELS.map((level) => (
                        <Select.Item
                          key={level.value}
                          value={level.value}
                          className="relative flex items-center px-3 py-2 text-sm rounded-md hover:bg-gray-100 focus:bg-gray-100 outline-none select-none cursor-pointer data-[state=checked]:bg-gray-100"
                        >
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${level.bgColor}`} />
                            <Select.ItemText>
                              <span className={level.color}>{level.label}</span>
                            </Select.ItemText>
                          </div>
                        </Select.Item>
                      ))}
                    </Select.Viewport>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>
              {errors.productivityLevel && (
                <p className="mt-1 text-sm text-red-600">{errors.productivityLevel}</p>
              )}
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 px-4 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-3 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Creating...' : 'Create category'}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
