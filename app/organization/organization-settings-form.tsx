'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Info, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { toast } from 'sonner'
import { updateOrganizationSettings, uploadOrganizationLogo } from './actions'
import { timezones } from '@/lib/utils/timezones'

interface Organization {
  id: string
  name: string
  industry: string | null
  address: string | null
  logo_url: string | null
  start_week_on: string | null
  timezone: string | null
}

interface OrganizationSettingsFormProps {
  organization: Organization
}

export default function OrganizationSettingsForm({ organization }: OrganizationSettingsFormProps) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [savedFields, setSavedFields] = useState<Set<string>>(new Set())
  const [formData, setFormData] = useState({
    name: organization.name,
    industry: organization.industry || 'Other',
    address: organization.address || '',
    start_week_on: organization.start_week_on || 'Monday',
    timezone: organization.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone
  })
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [logoUrl, setLogoUrl] = useState(organization.logo_url)

  // Auto-save on field blur
  const handleFieldBlur = async (fieldName: keyof typeof formData) => {
    if (formData[fieldName] === organization[fieldName]) return

    try {
      const result = await updateOrganizationSettings({
        [fieldName]: formData[fieldName]
      })

      if ('error' in result) {
        toast.error(result.error)
      } else {
        setSavedFields(prev => new Set([...prev, fieldName]))
        // Remove checkmark after 3 seconds
        setTimeout(() => {
          setSavedFields(prev => {
            const newSet = new Set(prev)
            newSet.delete(fieldName)
            return newSet
          })
        }, 3000)
      }
    } catch (error) {
      toast.error('Failed to save changes')
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Check file size (1MB limit)
    if (file.size > 1024 * 1024) {
      toast.error('File size must be less than 1MB')
      return
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file')
      return
    }

    setSelectedFile(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      // Upload logo if selected
      if (selectedFile) {
        const logoResult = await uploadOrganizationLogo(selectedFile)
        if ('error' in logoResult) {
          toast.error(logoResult.error)
          setIsSaving(false)
          return
        }
        setLogoUrl(logoResult.url)
      }

      // Update all organization settings
      const result = await updateOrganizationSettings(formData)
      if ('error' in result) {
        toast.error(result.error)
      } else {
        toast.success('Organization settings saved')
        router.refresh()
      }
    } catch (error) {
      toast.error('Failed to save organization settings')
    } finally {
      setIsSaving(false)
    }
  }

  const industries = [
    'Technology',
    'Healthcare',
    'Finance',
    'Education',
    'Retail',
    'Manufacturing',
    'Construction',
    'Real Estate',
    'Transportation',
    'Other'
  ]

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Company Information */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-sm font-medium text-purple-600 uppercase tracking-wider mb-6">
          COMPANY INFORMATION
        </h2>
        
        <div className="space-y-6">
          <div>
            <Label htmlFor="name" className="text-gray-600 text-sm font-normal uppercase">
              NAME*
            </Label>
            <div className="relative mt-2">
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                onBlur={() => handleFieldBlur('name')}
                required
                className="pr-10"
              />
              {savedFields.has('name') && (
                <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="industry" className="text-gray-600 text-sm font-normal uppercase">
              INDUSTRY*
            </Label>
            <select
              id="industry"
              value={formData.industry}
              onChange={(e) => {
                setFormData({ ...formData, industry: e.target.value })
                handleFieldBlur('industry')
              }}
              className="mt-2 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              {industries.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
            <p className="text-sm text-gray-500 mt-1">
              Select a more common industry to see better averages and comparisons
            </p>
          </div>

          <div>
            <Label htmlFor="address" className="text-gray-600 text-sm font-normal uppercase">
              ADDRESS
            </Label>
            <div className="relative mt-2">
              <Input
                id="address"
                type="text"
                placeholder="Enter company address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                onBlur={() => handleFieldBlur('address')}
                className="pr-10"
              />
              {savedFields.has('address') && (
                <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Logo */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-sm font-medium text-gray-600 uppercase mb-4">
          LOGO
        </h2>
        
        <div className="flex items-center gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Choose File
          </Button>
          <span className="text-sm text-gray-600">
            {selectedFile ? selectedFile.name : 'No file chosen'}
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
        <p className="text-sm text-gray-500 mt-2">
          File size limit: 1 MB
        </p>
      </div>

      {/* Preferences */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="space-y-6">
          <div>
            <Label htmlFor="start_week_on" className="text-gray-600 text-sm font-normal uppercase">
              START WEEK ON*
            </Label>
            <select
              id="start_week_on"
              value={formData.start_week_on}
              onChange={(e) => {
                setFormData({ ...formData, start_week_on: e.target.value })
                handleFieldBlur('start_week_on')
              }}
              className="mt-2 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="Monday">Monday</option>
              <option value="Sunday">Sunday</option>
            </select>
          </div>

          <div>
            <Label htmlFor="timezone" className="text-gray-600 text-sm font-normal uppercase">
              TIME ZONE*
            </Label>
            <select
              id="timezone"
              value={formData.timezone}
              onChange={(e) => {
                setFormData({ ...formData, timezone: e.target.value })
                handleFieldBlur('timezone')
              }}
              className="mt-2 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">Select time zone</option>
              {timezones.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
            <div className="flex items-start gap-2 mt-2">
              <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-blue-600">
                Please read the support article about the{' '}
                <a href="#" className="underline hover:no-underline">
                  effects of changing time zones
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Save Button Section */}
      <div className="flex justify-end gap-3 pt-6">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/organization')}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSaving}
          className="bg-purple-600 hover:bg-purple-700"
        >
          {isSaving ? 'Saving...' : 'Save'}
        </Button>
      </div>
    </form>
  )
}
