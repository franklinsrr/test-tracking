'use client'

import { useState, useEffect } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import * as Select from '@radix-ui/react-select'
import { X, ChevronDown, Plus } from 'lucide-react'
import { AddCategoryModal } from './add-category-modal'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { createClient } from '@/lib/supabase/client'
import { useOrganization } from '@/lib/supabase/hooks'
import { toast } from 'sonner'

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

/**
 * Default category structure
 */
const DEFAULT_CATEGORIES = {
  Business: {
    categories: [
      { name: 'General', value: 'focus_work' },
      { name: 'Accounting', value: 'focus_work' },
      { name: 'Administration', value: 'focus_work' },
      { name: 'Sales', value: 'focus_work' },
      { name: 'Marketing', value: 'focus_work' },
      { name: 'Customer Relations', value: 'focus_work' },
      { name: 'Intelligence', value: 'focus_work' },
      { name: 'Operations', value: 'focus_work' },
      { name: 'Project Management', value: 'focus_work' }
    ]
  },
  'Communication & Scheduling': {
    categories: [
      { name: 'General', value: 'neutral' },
      { name: 'Calendars', value: 'neutral' },
      { name: 'Email', value: 'other_work' },
      { name: 'Instant Message', value: 'other_work' },
      { name: 'Meetings', value: 'other_work' },
      { name: 'Voice Chat', value: 'other_work' }
    ]
  },
  'Social Networking': {
    categories: [
      { name: 'General', value: 'distracting' },
      { name: 'Professional Networking', value: 'other_work' }
    ]
  },
  'Design & Composition': {
    categories: [
      { name: 'General', value: 'focus_work' },
      { name: '3D Graphic Design', value: 'focus_work' },
      { name: 'Audio Editing', value: 'focus_work' },
      { name: 'Graphic Design', value: 'focus_work' },
      { name: 'Presentation', value: 'focus_work' },
      { name: 'Engineering & Drafting', value: 'focus_work' },
      { name: 'Video Editing', value: 'focus_work' },
      { name: 'Writing', value: 'focus_work' }
    ]
  },
  Entertainment: {
    categories: [
      { name: 'General', value: 'distracting' },
      { name: 'Comedy', value: 'distracting' },
      { name: 'Games', value: 'distracting' },
      { name: 'Music', value: 'distracting' },
      { name: 'Photos', value: 'distracting' },
      { name: 'Video', value: 'distracting' }
    ]
  },
  'News & Opinion': {
    categories: [
      { name: 'General', value: 'distracting' },
      { name: 'Business', value: 'other_work' },
      { name: 'Entertainment', value: 'distracting' },
      { name: 'Society', value: 'distracting' },
      { name: 'Science & Technology', value: 'personal' },
      { name: 'Sports', value: 'personal' },
      { name: 'Regional', value: 'distracting' },
      { name: 'International', value: 'distracting' }
    ]
  },
  'Reference & Learning': {
    categories: [
      { name: 'General', value: 'other_work' },
      { name: 'Business & Finance', value: 'other_work' },
      { name: 'Employment', value: 'focus_work' },
      { name: 'Food', value: 'other_work' },
      { name: 'Health & Medicine', value: 'other_work' },
      { name: 'Home & Garden', value: 'neutral' },
      { name: 'Legal & Gov\'t', value: 'other_work' },
      { name: 'Maps & Regional', value: 'other_work' },
      { name: 'Engineering & Technology', value: 'other_work' },
      { name: 'Search', value: 'neutral' },
      { name: 'Travel & Outdoors', value: 'distracting' }
    ]
  },
  'Software Development': {
    categories: [
      { name: 'General', value: 'focus_work' },
      { name: 'Design & Planning', value: 'focus_work' },
      { name: 'Editing & IDEs', value: 'focus_work' },
      { name: 'Quality Assurance', value: 'focus_work' },
      { name: 'Systems Operations', value: 'focus_work' },
      { name: 'Data Modeling & Analysis', value: 'focus_work' }
    ]
  },
  Shopping: {
    categories: [
      { name: 'General', value: 'distracting' },
      { name: 'Office', value: 'focus_work' },
      { name: 'Electronics', value: 'distracting' },
      { name: 'Clothes & Personal', value: 'distracting' }
    ]
  },
  Utilities: {
    categories: [
      { name: 'General', value: 'other_work' },
      { name: 'Anti-Virus & Spyware', value: 'personal' },
      { name: 'Browsers', value: 'neutral' },
      { name: 'Internet Utilities', value: 'other_work' },
      { name: 'File Sharing', value: 'distracting' },
      { name: 'Virtualization', value: 'neutral' },
      { name: 'Other', value: 'neutral' }
    ]
  },
  Miscellaneous: {
    categories: [
      { name: 'General', value: 'other_work' }
    ]
  }
}

interface ManageCategoriesModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCategoriesUpdated?: () => void
}

interface CategoryItem {
  name: string
  value: string
  isEditing?: boolean
  isNew?: boolean
}

interface CategoryGroup {
  categories: CategoryItem[]
}

/**
 * ManageCategoriesModal Component
 * 
 * Modal for managing app category productivity levels
 */
export function ManageCategoriesModal({ open, onOpenChange, onCategoriesUpdated }: ManageCategoriesModalProps) {
  const [categories, setCategories] = useState<Record<string, CategoryGroup>>(DEFAULT_CATEGORIES)
  const [saving, setSaving] = useState<string | null>(null)
  const [addCategoryModalOpen, setAddCategoryModalOpen] = useState(false)
  const [selectedGroupForAdd, setSelectedGroupForAdd] = useState<string>('')
  
  const { organization } = useOrganization()
  const supabase = createClient()

  /**
   * Load saved category settings
   */
  const loadCategories = async () => {
    if (!organization?.id) return

    try {
      // In a real app, this would load from a settings table
      // For now, we'll use the default categories
      // You could store this in organization.settings JSONB field
      const { data, error } = await supabase
        .from('organizations')
        .select('settings')
        .eq('id', organization.id)
        .single()

      if (error) throw error

      if (data?.settings && typeof data.settings === 'object' && data.settings !== null) {
        const settings = data.settings as Record<string, any>
        if (settings.categories && typeof settings.categories === 'object') {
          setCategories(settings.categories as Record<string, CategoryGroup>)
        }
      }
    } catch (error) {
      console.error('Error loading categories:', error)
    }
  }

  /**
   * Save category settings
   */
  const saveCategories = async () => {
    if (!organization?.id) return

    try {
      setSaving('all')
      
      // Save to organization settings
      const { error } = await supabase
        .from('organizations')
        .update({ 
          settings: {
            categories: JSON.parse(JSON.stringify(categories))
          },
          updated_at: new Date().toISOString()
        })
        .eq('id', organization.id)

      if (error) throw error

      toast.success('Category settings saved')
      onCategoriesUpdated?.()
    } catch (error) {
      console.error('Error saving categories:', error)
      toast.error('Failed to save categories')
    } finally {
      setSaving(null)
    }
  }

  /**
   * Handle category value change
   */
  const handleCategoryChange = (group: string, index: number, value: string) => {
    setCategories(prev => ({
      ...prev,
      [group]: {
        ...prev[group],
        categories: prev[group].categories.map((cat, i) =>
          i === index ? { ...cat, value } : cat
        )
      }
    }))
  }



  /**
   * Handle category added from modal
   */
  const handleCategoryAdded = (newCategory: { topLevelCategory: string; name: string; productivityLevel: string }) => {
    const categoryItem: CategoryItem = {
      name: newCategory.name,
      value: newCategory.productivityLevel,
      isEditing: false,
      isNew: false
    }

    setCategories(prev => ({
      ...prev,
      [newCategory.topLevelCategory]: {
        ...prev[newCategory.topLevelCategory],
        categories: [...(prev[newCategory.topLevelCategory]?.categories || []), categoryItem]
      }
    }))
  }



  // Load categories when modal opens
  useEffect(() => {
    if (open) {
      loadCategories()
    }
  }, [open])

  return (
    <>
      {/* Desktop Modal */}
      <div className="hidden lg:block">
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
          <Dialog.Portal>
            {/* Backdrop */}
            <Dialog.Overlay className="fixed inset-0 bg-gray-900/20 backdrop-blur-[2px] z-40" />
            
            {/* Modal */}
            <Dialog.Content className="fixed left-[50%] top-[50%] z-50 h-[90vh] w-[90vw] max-w-6xl translate-x-[-50%] translate-y-[-50%] bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <Dialog.Title className="text-xl font-semibold text-gray-900">
                  Manage categories
                </Dialog.Title>
                <p className="text-sm text-gray-600 mt-1">
                  Change productivity defaults for categories, or create custom categories.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    setSelectedGroupForAdd('')
                    setAddCategoryModalOpen(true)
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add sub-category
                </button>
                <Dialog.Close asChild>
                  <button
                    className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                    aria-label="Close"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </Dialog.Close>
              </div>
            </div>

            {/* Category Groups */}
            <div className="flex-1 overflow-y-auto p-6">
              <CategoryGroupsList
                categories={categories}
                saving={saving}
                onCategoryChange={handleCategoryChange}
                isMobile={false}
              />
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <Dialog.Close asChild>
                <button
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                  disabled={saving !== null}
                >
                  Cancel
                </button>
              </Dialog.Close>
              <button
                onClick={saveCategories}
                className="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={saving !== null}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
                      </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>

      {/* Mobile Bottom Sheet */}
      <div className="lg:hidden">
        <BottomSheet
          isOpen={open}
          onClose={() => onOpenChange(false)}
          title="Manage categories"
          maxHeight="max-h-[85vh]"
        >
          {/* Description */}
          <div className="px-6 py-4 border-b border-gray-100">
            <p className="text-gray-600 text-sm">
              Change productivity defaults for categories, or create custom categories.
            </p>
            <button
              onClick={() => {
                setSelectedGroupForAdd('')
                setAddCategoryModalOpen(true)
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors mt-2"
            >
              <Plus className="w-4 h-4" />
              Add sub-category
            </button>
          </div>

          {/* Category Groups */}
          <div className="px-6 py-4 overflow-y-auto flex-1">
            <CategoryGroupsList
              categories={categories}
              saving={saving}
              onCategoryChange={handleCategoryChange}
              isMobile={true}
            />
          </div>

          {/* Footer */}
          <div className="flex gap-3 p-6 border-t border-gray-200">
            <button
              onClick={() => onOpenChange(false)}
              className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
              disabled={saving !== null}
            >
              Cancel
            </button>
            <button
              onClick={saveCategories}
              className="flex-1 px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={saving !== null}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </BottomSheet>
      </div>

      {/* Add Category Modal */}
      <AddCategoryModal
        open={addCategoryModalOpen}
        onOpenChange={setAddCategoryModalOpen}
        onCategoryAdded={handleCategoryAdded}
        defaultTopLevelCategory={selectedGroupForAdd}
      />
    </>
  )
}

/**
 * Category Groups List Component (shared between desktop and mobile)
 */
function CategoryGroupsList({
  categories,
  saving,
  onCategoryChange,
  isMobile
}: {
  categories: Record<string, CategoryGroup>
  saving: string | null
  onCategoryChange: (group: string, index: number, value: string) => void
  isMobile: boolean
}) {
  return (
    <div className={`grid gap-8 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
      {Object.entries(categories).map(([groupName, group]) => (
        <div key={groupName} className="space-y-3">
          <h3 className={`font-semibold text-gray-900 ${isMobile ? 'text-base' : ''}`}>
            {groupName}
          </h3>
          
          <div className="space-y-2">
            {group.categories.map((category, index) => (
              <div key={`${groupName}-${index}`} className={`flex items-center gap-3 ${isMobile ? 'flex-col space-y-2' : ''}`}>
                {/* Category Name */}
                <div className={`${isMobile ? 'w-full' : 'flex-1'}`}>
                  <span className={`text-gray-700 ${isMobile ? 'text-sm' : 'text-sm'}`}>
                    {category.name}
                  </span>
                </div>

                {/* Productivity Level Dropdown */}
                <div className={`${isMobile ? 'w-full' : ''}`}>
                  <Select.Root
                    value={category.value}
                    onValueChange={(value) => onCategoryChange(groupName, index, value)}
                    disabled={saving !== null || category.isEditing}
                  >
                    <Select.Trigger
                      className={`inline-flex items-center justify-between px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-50 ${
                        isMobile ? 'w-full' : 'w-40'
                      }`}
                      aria-label="Select productivity level"
                    >
                      <Select.Value />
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
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
