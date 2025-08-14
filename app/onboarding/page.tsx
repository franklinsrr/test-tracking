'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Building2, 
  Globe, 
  Monitor, 
  Users, 
  BarChart3, 
  Search,
  ChevronLeft,
  ChevronRight,
  Plus,
  ChevronDown,
  Mail,
  Link
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { createOrganization } from '@/lib/organizations/actions'
import { toast } from 'sonner'

interface OnboardingData {
  organizationName: string
  website: string
  trackingMethod: 'desktop' | 'all'
  managers: Array<{ email: string; role: string }>
  teamMembers: Array<{ email: string; role: string }>
  companySize: string
  goal: 'monitor' | 'productivity' | 'exploring' | null
}

const INITIAL_DATA: OnboardingData = {
  organizationName: '',
  website: '',
  trackingMethod: 'desktop',
  managers: [{ email: '', role: 'Manager' }],
  teamMembers: [],
  companySize: '3-6',
  goal: null
}

export default function OnboardingPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [data, setData] = useState<OnboardingData>(INITIAL_DATA)
  const [showTeamInvite, setShowTeamInvite] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Load data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('onboardingData')
    if (savedData) {
      try {
        setData(JSON.parse(savedData))
      } catch (e) {
        console.error('Failed to parse saved onboarding data')
      }
    }
  }, [])

  // Save data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('onboardingData', JSON.stringify(data))
  }, [data])

  const updateData = (updates: Partial<OnboardingData>) => {
    setData(prev => ({ ...prev, ...updates }))
  }

  const addManager = () => {
    updateData({
      managers: [...data.managers, { email: '', role: 'Manager' }]
    })
  }

  const updateManager = (index: number, field: 'email' | 'role', value: string) => {
    const newManagers = [...data.managers]
    newManagers[index][field] = value
    updateData({ managers: newManagers })
  }

  const removeManager = (index: number) => {
    updateData({
      managers: data.managers.filter((_, i) => i !== index)
    })
  }

  const addTeamMember = () => {
    updateData({
      teamMembers: [...data.teamMembers, { email: '', role: 'User' }]
    })
  }

  const updateTeamMember = (index: number, field: 'email' | 'role', value: string) => {
    const newMembers = [...data.teamMembers]
    newMembers[index][field] = value
    updateData({ teamMembers: newMembers })
  }

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return data.organizationName.trim() !== ''
      case 2:
        return data.companySize !== ''
      case 3:
        return data.goal !== null
      default:
        return false
    }
  }

  const handleNext = () => {
    if (canProceed() && currentStep < 3) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleComplete = async () => {
    if (!canProceed()) return

    setIsSubmitting(true)
    try {
      // Create organization
      const result = await createOrganization({
        name: data.organizationName,
        website: data.website || null,
        company_size: data.companySize,
        goals: data.goal!,
      })

      if (result.error) {
        toast.error(result.error)
        return
      }

      // TODO: Send invitations to managers and team members

      // Clear localStorage
      localStorage.removeItem('onboardingData')
      
      // Redirect to dashboard
      toast.success('Organization created successfully!')
      router.push('/dashboard')
    } catch (error) {
      toast.error('Failed to create organization')
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderProgressIndicator = () => (
    <div className="flex items-center justify-center mb-12">
      <div className="flex items-center gap-8">
        {[1, 2, 3].map((step) => (
          <div key={step} className="flex items-center">
            <div
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors",
                currentStep >= step
                  ? "bg-purple-600 text-white"
                  : "bg-gray-200 text-gray-500"
              )}
            >
              {step}
            </div>
            {step < 3 && (
              <div
                className={cn(
                  "w-20 h-0.5 transition-colors",
                  currentStep > step ? "bg-purple-600" : "bg-gray-200"
                )}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )

  const renderStep1 = () => (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <p className="text-purple-600 text-sm font-medium mb-2">ORGANIZATION</p>
        <h1 className="text-3xl font-bold mb-2">Set up your organization</h1>
        <p className="text-gray-600">Let's get your team set up with TimeFlows time tracking</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div>
          <label className="block text-sm font-medium mb-2">
            Organization name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={data.organizationName}
            onChange={(e) => updateData({ organizationName: e.target.value })}
            placeholder="Enter organization name"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Website</label>
          <div className="relative">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={data.website}
              onChange={(e) => updateData({ website: e.target.value })}
              placeholder="www.yourcompany.com"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">How do you want to track time?</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <button
            onClick={() => updateData({ trackingMethod: 'desktop' })}
            className={cn(
              "relative p-6 rounded-lg border-2 text-left transition-all",
              data.trackingMethod === 'desktop'
                ? "border-purple-600 bg-purple-50"
                : "border-gray-200 hover:border-gray-300"
            )}
          >
            {data.trackingMethod === 'desktop' && (
              <div className="absolute -top-3 right-4 bg-purple-600 text-white text-xs px-3 py-1 rounded-full">
                Recommended, most used
              </div>
            )}
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Monitor className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Desktop App</h3>
                <p className="text-sm text-gray-600">
                  You'll get team activity, URL logging, and screenshots out of the box.
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={() => updateData({ trackingMethod: 'all' })}
            className={cn(
              "p-6 rounded-lg border-2 text-left transition-all",
              data.trackingMethod === 'all'
                ? "border-purple-600 bg-purple-50"
                : "border-gray-200 hover:border-gray-300"
            )}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                <Globe className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">All platforms</h3>
                <p className="text-sm text-gray-600">
                  Track time from the browser or desktop application.
                </p>
              </div>
            </div>
          </button>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Invite your first manager</h2>
        <p className="text-sm text-gray-600 mb-4">
          Accelerate your setup by inviting your first manager or team lead. You can always change their permissions later.
        </p>
        
        {data.managers.map((manager, index) => (
          <div key={index} className="flex gap-3 mb-3">
            <input
              type="email"
              value={manager.email}
              onChange={(e) => updateManager(index, 'email', e.target.value)}
              placeholder="john@company.com"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
            />
            <select
              value={manager.role}
              onChange={(e) => updateManager(index, 'role', e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
            >
              <option value="Manager">Manager</option>
              <option value="Admin">Admin</option>
              <option value="User">User</option>
            </select>
            {index > 0 && (
              <button
                onClick={() => removeManager(index)}
                className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                Remove
              </button>
            )}
          </div>
        ))}
        
        <button
          onClick={addManager}
          className="flex items-center gap-2 text-purple-600 hover:text-purple-700 transition-colors mt-2"
        >
          <Plus className="w-4 h-4" />
          Add another manager
        </button>

        <button
          onClick={() => setShowTeamInvite(!showTeamInvite)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-700 transition-colors mt-6"
        >
          <ChevronDown className={cn("w-4 h-4 transition-transform", showTeamInvite && "rotate-180")} />
          Or, invite your team
        </button>

        {showTeamInvite && (
          <div className="mt-6 pt-6 border-t">
            <p className="text-sm text-gray-600 mb-4">
              TimeFlows is best when used with your team. You can invite team members to your organization using the link below or send them an invite via email.
            </p>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium mb-3">Invite members via email</h3>
                <p className="text-sm text-gray-600 mb-3">You can always invite more members later.</p>
                
                {data.teamMembers.map((member, index) => (
                  <div key={index} className="flex gap-3 mb-3">
                    <input
                      type="email"
                      value={member.email}
                      onChange={(e) => updateTeamMember(index, 'email', e.target.value)}
                      placeholder="john@company.com"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    />
                    <select
                      value={member.role}
                      onChange={(e) => updateTeamMember(index, 'role', e.target.value)}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    >
                      <option value="User">User</option>
                      <option value="Manager">Manager</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>
                ))}
                
                <button
                  onClick={addTeamMember}
                  className="flex items-center gap-2 text-purple-600 hover:text-purple-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add another member
                </button>
              </div>

              <div>
                <h3 className="font-medium mb-3">Send an invite link</h3>
                <p className="text-sm text-gray-600 mb-3">Copy the link below to send to your team.</p>
                
                <div className="flex gap-2">
                  <input
                    type="text"
                    value="https://app.timeflows.com/organizations/invite/..."
                    readOnly
                    className="flex-1 px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm"
                  />
                  <button className="px-4 py-2 bg-white border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 transition-colors">
                    COPY
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )

  const renderStep2 = () => (
    <div className="max-w-2xl mx-auto text-center">
      <p className="text-purple-600 text-sm font-medium mb-2">COMPANY SIZE</p>
      <h1 className="text-3xl font-bold mb-2">How big is your company?</h1>
      <p className="text-gray-600 mb-12">
        Let us know how many people you're planning on using TimeFlows with. It helps us tailor things just right for you!
      </p>

      <div className="grid grid-cols-3 md:grid-cols-4 gap-4 mb-8">
        {['1 - 2', '3 - 6', '7 - 10', '11 - 50', '51 - 250', '251 - 500', '500+'].map((size) => (
          <button
            key={size}
            onClick={() => updateData({ companySize: size })}
            className={cn(
              "py-4 px-6 rounded-lg font-medium transition-all",
              data.companySize === size
                ? "bg-purple-600 text-white"
                : "bg-gray-100 hover:bg-gray-200 text-gray-700"
            )}
          >
            {size}
          </button>
        ))}
      </div>
    </div>
  )

  const renderStep3 = () => (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <p className="text-purple-600 text-sm font-medium mb-2">GOALS</p>
        <h1 className="text-3xl font-bold mb-2">What do you want to get done?</h1>
        <p className="text-gray-600">
          Please select the option below that best describes what you're looking for. This will help customize your initial experience using TimeFlows!
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <button
          onClick={() => updateData({ goal: 'monitor' })}
          className={cn(
            "p-6 rounded-lg border-2 text-left transition-all",
            data.goal === 'monitor'
              ? "border-purple-600 bg-purple-50"
              : "border-gray-200 hover:border-purple-600"
          )}
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold mb-2">Monitor our employees</h3>
              <p className="text-sm text-gray-600">
                Track time and what your team is working on, view screenshots, and better understand how you can improve your performance and more.
              </p>
            </div>
          </div>
        </button>

        <button
          onClick={() => updateData({ goal: 'productivity' })}
          className={cn(
            "p-6 rounded-lg border-2 text-left transition-all",
            data.goal === 'productivity'
              ? "border-purple-600 bg-purple-50"
              : "border-gray-200 hover:border-purple-600"
          )}
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold mb-2">Track our productivity</h3>
              <p className="text-sm text-gray-600">
                See where our team can be more productive, decrease the risk of underworking and overworking, improve team efficiency.
              </p>
            </div>
          </div>
        </button>
      </div>

      <button
        onClick={() => updateData({ goal: 'exploring' })}
        className={cn(
          "w-full p-6 rounded-lg border-2 text-left transition-all",
          data.goal === 'exploring'
            ? "border-purple-600 bg-purple-50"
            : "border-gray-200 hover:border-purple-600"
        )}
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
            <Search className="w-6 h-6 text-gray-600" />
          </div>
          <div>
            <h3 className="font-semibold mb-2">Just exploring</h3>
            <p className="text-sm text-gray-600">
              Explore our range of features and discover the tools that will best enhance your team's productivity.
            </p>
          </div>
        </div>
      </button>
    </div>
  )

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return renderStep1()
      case 2:
        return renderStep2()
      case 3:
        return renderStep3()
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {renderProgressIndicator()}
        
        <div className="mb-12">
          {renderStep()}
        </div>

        <div className="flex justify-between items-center">
          {currentStep > 1 ? (
            <button
              onClick={handleBack}
              className="flex items-center gap-2 px-6 py-3 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>
          ) : (
            <div />
          )}

          {currentStep < 3 ? (
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all",
                canProceed()
                  ? "bg-purple-600 text-white hover:bg-purple-700"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              )}
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleComplete}
              disabled={!canProceed() || isSubmitting}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all",
                canProceed() && !isSubmitting
                  ? "bg-purple-600 text-white hover:bg-purple-700"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              )}
            >
              {isSubmitting ? 'Creating...' : 'Complete Setup'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
