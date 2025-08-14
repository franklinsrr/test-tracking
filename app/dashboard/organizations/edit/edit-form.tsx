'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { updateOrganization } from '../actions'

interface Organization {
  id: string
  name: string
  website: string | null
  industry: string | null
  company_size: string | null
}

interface EditOrganizationFormProps {
  organization: Organization
}

export default function EditOrganizationForm({ organization }: EditOrganizationFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: organization.name,
    website: organization.website || '',
    industry: organization.industry || '',
    company_size: organization.company_size || ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const result = await updateOrganization(formData)
      if ('error' in result) {
        toast.error(result.error)
      } else {
        toast.success('Organization updated successfully')
        router.push('/dashboard/organizations')
      }
    } catch (error) {
      toast.error('Failed to update organization')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg border">
      <div>
        <Label htmlFor="name">Organization Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          className="mt-1"
        />
      </div>

      <div>
        <Label htmlFor="website">Website</Label>
        <Input
          id="website"
          type="url"
          placeholder="https://example.com"
          value={formData.website}
          onChange={(e) => setFormData({ ...formData, website: e.target.value })}
          className="mt-1"
        />
      </div>

      <div>
        <Label htmlFor="industry">Industry</Label>
        <Input
          id="industry"
          placeholder="e.g., Technology, Healthcare, Finance"
          value={formData.industry}
          onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
          className="mt-1"
        />
      </div>

      <div>
        <Label htmlFor="company_size">Company Size</Label>
        <select
          id="company_size"
          value={formData.company_size}
          onChange={(e) => setFormData({ ...formData, company_size: e.target.value })}
          className="mt-1 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="">Select company size</option>
          <option value="1-2">1-2 employees</option>
          <option value="3-6">3-6 employees</option>
          <option value="7-10">7-10 employees</option>
          <option value="11-50">11-50 employees</option>
          <option value="51-250">51-250 employees</option>
          <option value="251-500">251-500 employees</option>
          <option value="500+">500+ employees</option>
        </select>
      </div>

      <div className="flex gap-3 justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/dashboard/organizations')}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="bg-purple-600 hover:bg-purple-700"
        >
          {isSubmitting ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </form>
  )
}
