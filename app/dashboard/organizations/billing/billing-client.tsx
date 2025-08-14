'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  CreditCard, 
  ChevronRight
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { User } from '@supabase/supabase-js'
import SubscriptionSettings from './subscription-settings'

interface BillingClientProps {
  user: User
  profile: {
    role: string | null
  }
  organization: {
    id: string
    name: string
    subscription_status: string | null
    subscription_plan: string | null
    subscription_end_date: string | null
  }
}

export default function BillingClient({ user, profile, organization }: BillingClientProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'billing-info' | 'invoices' | 'settings'>('billing-info')

  const tabs = [
    { id: 'billing-info', label: 'BILLING INFORMATION' },
    { id: 'invoices', label: 'SUBSCRIPTION INVOICES' },
    { id: 'settings', label: 'SUBSCRIPTION SETTINGS' }
  ]



  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <div className="flex items-center text-sm text-gray-500 space-x-2">
        <span>Settings</span>
        <ChevronRight className="w-4 h-4" />
        <span>Billing</span>
        <ChevronRight className="w-4 h-4" />
        <span className="text-gray-900">Billing information</span>
      </div>

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-purple-50 rounded-lg">
          <CreditCard className="w-5 h-5 text-purple-600" />
        </div>
        <h1 className="text-2xl font-semibold text-gray-900">Billing</h1>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                if (tab.id === 'invoices') {
                  router.push('/dashboard/organizations/billing/invoices')
                } else {
                  setActiveTab(tab.id as any)
                }
              }}
              className={cn(
                'py-2 px-1 border-b-2 font-medium text-sm',
                activeTab === tab.id
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'billing-info' && (
        <div className="space-y-8">
          {/* Page Title */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Billing information</h2>
          </div>

          {/* Your Plan Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your plan</h3>
            
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm text-gray-600">STATUS</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                  Active
                </span>
              </div>
              
              <div className="flex items-center gap-4">
                <span className="px-3 py-1.5 bg-gray-100 text-gray-900 rounded text-sm font-medium">
                  Team — Monthly
                </span>
                <button 
                  onClick={() => console.log('Change plan clicked')}
                  className="text-sm text-gray-700 hover:text-gray-900 border border-gray-300 px-3 py-1.5 rounded hover:bg-gray-50"
                >
                  Change plan
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1 text-sm text-gray-600">
              <span>🛈</span>
              <span>Seats: 7 paid | 7 occupied | 0 open</span>
            </div>
          </div>

          {/* Referral Discounts Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Referral discounts</h3>
            <div className="text-sm text-gray-600">
              <span className="text-purple-600 underline cursor-pointer hover:text-purple-700">
                Earn a sign-up bonus
              </span>
              <span> and get TimeFlows free.</span>
            </div>
          </div>

          {/* Payment Method Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment method</h3>
            
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-gray-600">STATUS</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                  Active
                </span>
              </div>
              
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => console.log('View payment details clicked')}
                  className="text-sm text-gray-700 hover:text-gray-900 border border-gray-300 px-3 py-1.5 rounded hover:bg-gray-50"
                >
                  View payment details
                </button>
                <button 
                  onClick={() => console.log('Change payment method clicked')}
                  className="text-sm text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded"
                >
                  Change payment method
                </button>
                <button 
                  onClick={() => console.log('Remove payment method clicked')}
                  className="text-sm text-white bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded"
                >
                  Remove payment method
                </button>
              </div>
            </div>
          </div>

          {/* Billing History Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Billing history</h3>
            <button 
              onClick={() => console.log('View billing history clicked')}
              className="text-sm text-gray-700 hover:text-gray-900 border border-gray-300 px-3 py-1.5 rounded hover:bg-gray-50"
            >
              View billing history
            </button>
          </div>


        </div>
      )}

      {activeTab === 'invoices' && (
        <div className="py-12 text-center">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Subscription Invoices</h3>
          <p className="text-gray-600">Invoice history will appear here.</p>
        </div>
      )}

      {activeTab === 'settings' && (
        <SubscriptionSettings organization={organization} />
      )}
    </div>
  )
}
