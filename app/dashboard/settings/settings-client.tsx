'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Building2, 
  Users, 
  Zap, 
  Lightbulb, 
  CreditCard,
  ChevronRight
} from 'lucide-react'
import { User } from '@supabase/supabase-js'

interface SettingsClientProps {
  user: User
  profile: {
    id: string
    role: string | null
    organization_id: string
  }
  organization: {
    id: string
    name: string
    website: string | null
    industry: string | null
    size: string | null
  }
}

interface SettingsCard {
  id: string
  title: string
  icon: React.ComponentType<{ className?: string }>
  items: {
    label: string
    href?: string
    onClick?: () => void
  }[]
  badge?: string
}

export default function SettingsClient({ user, profile, organization }: SettingsClientProps) {
  const router = useRouter()
  const [activeSection, setActiveSection] = useState<string | null>(null)

  const settingsCards: SettingsCard[] = [
    {
      id: 'organization',
      title: 'Organization',
      icon: Building2,
      items: [
        {
          label: 'Company information',
          href: '/organization/edit'
        }
      ]
    },
    {
      id: 'members',
      title: 'Members',
      icon: Users,
      items: [
        {
          label: 'Custom fields',
          onClick: () => setActiveSection('custom-fields')
        },
        {
          label: 'Work time limits',
          onClick: () => setActiveSection('work-time-limits')
        },
        {
          label: 'Achievements',
          onClick: () => setActiveSection('achievements')
        }
      ]
    },
    {
      id: 'integrations',
      title: 'Integrations',
      icon: Zap,
      items: [
        {
          label: 'Slack',
          onClick: () => setActiveSection('slack-integration')
        },
        {
          label: 'Asana',
          onClick: () => setActiveSection('asana-integration')
        },
        {
          label: 'ClickUp',
          onClick: () => setActiveSection('clickup-integration')
        }
      ]
    },
    {
      id: 'insights',
      title: 'Insights',
      icon: Lightbulb,
      badge: 'Add-on',
      items: [
        {
          label: 'Apps/URLs classifications',
          href: '/dashboard/apps'
        }
      ]
    },
    {
      id: 'billing',
      title: 'Billing',
      icon: CreditCard,
      items: [
        {
          label: 'Billing information',
          href: '/dashboard/organizations/billing'
        },
        {
          label: 'Subscription invoices',
          onClick: () => setActiveSection('subscription-invoices')
        },
        {
          label: 'Subscription settings',
          onClick: () => setActiveSection('subscription-settings')
        }
      ]
    }
  ]

  const handleItemClick = (item: { label: string; href?: string; onClick?: () => void }) => {
    if (item.href) {
      router.push(item.href)
    } else if (item.onClick) {
      item.onClick()
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
        </div>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {settingsCards.map((card) => {
          const Icon = card.icon
          
          return (
            <div
              key={card.id}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              {/* Card Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-50 rounded-lg">
                  <Icon className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900">{card.title}</h3>
                  {card.badge && (
                    <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-700 rounded-full">
                      {card.badge}
                    </span>
                  )}
                </div>
              </div>

              {/* Card Items */}
              <div className="space-y-2">
                {card.items.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => handleItemClick(item)}
                    className="w-full flex items-center justify-between p-2 text-left text-sm text-purple-600 hover:bg-purple-50 rounded-md transition-colors group"
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Active Section Modal/Overlay (placeholder for future implementation) */}
      {activeSection && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-lg font-semibold mb-4">
              {activeSection.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </h2>
            <p className="text-gray-600 mb-4">
              This feature is coming soon!
            </p>
            <button
              onClick={() => setActiveSection(null)}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
