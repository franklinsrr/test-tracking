'use client'

import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { 
  ArrowLeft, 
  ChevronRight,
  ExternalLink,
  ChevronDown,
  Heart
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { User } from '@supabase/supabase-js'

interface IntegrationsClientProps {
  user: User
  profile: {
    id: string
    role: string | null
    organization_id: string
  }
  organization: {
    id: string
    name: string
  }
  integrations: Array<{
    id: string
    provider: string
    is_active: boolean | null
    last_sync_at: string | null
    created_at: string | null
  }>
}

interface Integration {
  id: string
  name: string
  description: string
  iconPath: string
  preferred: boolean
  connected: boolean
  lastSync?: string
  learnMoreUrl: string
}

export default function IntegrationsClient({ 
  integrations 
}: IntegrationsClientProps) {
  const router = useRouter()

  // Available integrations data
  const availableIntegrations: Integration[] = [
    {
      id: 'slack',
      name: 'Slack',
      description: 'Secure communication with your team',
      iconPath: '/integrations/slack.png',
      preferred: true,
      connected: integrations.some(i => i.provider === 'slack' && i.is_active),
      lastSync: integrations.find(i => i.provider === 'slack')?.last_sync_at || undefined,
      learnMoreUrl: 'https://slack.com'
    },
    {
      id: 'clickup',
      name: 'ClickUp',
      description: 'Project management and productivity platform',
      iconPath: '/integrations/clickup.png',
      preferred: false,
      connected: integrations.some(i => i.provider === 'clickup' && i.is_active),
      lastSync: integrations.find(i => i.provider === 'clickup')?.last_sync_at || undefined,
      learnMoreUrl: 'https://clickup.com'
    },
    {
      id: 'asana',
      name: 'Asana',
      description: 'Made for complex projects or everyday tasks',
      iconPath: '/integrations/asana.svg',
      preferred: false,
      connected: integrations.some(i => i.provider === 'asana' && i.is_active),
      lastSync: integrations.find(i => i.provider === 'asana')?.last_sync_at || undefined,
      learnMoreUrl: 'https://asana.com'
    }
  ]

  const connectedIntegrations = availableIntegrations.filter(i => i.connected)

  const handleConnect = (integrationId: string) => {
    // Placeholder for connect functionality
    console.log('Connect integration:', integrationId)
    // TODO: Implement actual integration connection
  }

  const handleDisconnect = (integrationId: string) => {
    // Placeholder for disconnect functionality
    console.log('Disconnect integration:', integrationId)
    // TODO: Implement actual integration disconnection
  }

  const handleLearnMore = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const formatLastSync = (lastSync?: string) => {
    if (!lastSync) return 'Never'
    
    const date = new Date(lastSync)
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short'
    })
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <div className="flex items-center text-sm text-gray-500 space-x-2">
        <span>Settings</span>
        <ChevronRight className="w-4 h-4" />
        <span className="text-gray-900">Integrations</span>
      </div>

      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Integrations</h1>
      </div>

      {/* Available Integrations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {availableIntegrations.map((integration) => (
          <div
            key={integration.id}
            className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 flex-shrink-0">
                  <Image
                    src={integration.iconPath}
                    alt={`${integration.name} logo`}
                    width={32}
                    height={32}
                    className="w-full h-full"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{integration.name}</h3>
                    {integration.preferred && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                        <Heart className="w-3 h-3 fill-purple-700" />
                        Preferred
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    {integration.description}
                  </p>
                  <button
                    onClick={() => handleLearnMore(integration.learnMoreUrl)}
                    className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                  >
                    Learn more
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div>
                {integration.connected ? (
                  <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium bg-purple-100 text-purple-700">
                    Connected
                  </span>
                ) : (
                  <Button
                    onClick={() => handleConnect(integration.id)}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-4 py-1.5 text-sm cursor-not-allowed"
                    disabled
                  >
                    Coming soon
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Connected Integrations Section */}
      {connectedIntegrations.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Connected</h2>
          
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">App</th>
                  <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Last Sync</th>
                  <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Status</th>
                  <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {connectedIntegrations.map((integration) => (
                  <tr key={integration.id} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 flex-shrink-0">
                          <Image
                            src={integration.iconPath}
                            alt={`${integration.name} logo`}
                            width={24}
                            height={24}
                            className="w-full h-full"
                          />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">
                            {integration.name}
                            {integration.id === 'slack' && ' (Internet Mariachi)'}
                            {integration.id === 'clickup' && ' Mariachi'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-500">
                      {formatLastSync(integration.lastSync)}
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                        Active
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1"
                          >
                            Actions
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onClick={() => console.log('Sync now')}>
                            Sync now
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => console.log('View settings')}>
                            Settings
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDisconnect(integration.id)}
                            className="text-red-600 focus:text-red-600"
                          >
                            Disconnect
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
