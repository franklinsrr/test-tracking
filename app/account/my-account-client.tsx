'use client'

import { useRouter } from 'next/navigation'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { User } from '@supabase/supabase-js'

interface MyAccountClientProps {
  user: User
  profile: {
    full_name: string | null
  } | null
}

/**
 * My Account Client Component
 * 
 * Features:
 * - Displays user information (name, email, avatar)
 * - Two-section layout for Account and Personal info
 * - Navigation to account management pages
 * - Responsive design with centered layout
 */
export function MyAccountClient({ user, profile }: MyAccountClientProps) {
  const router = useRouter()

  /**
   * Generate user initials from full name or email
   */
  const getInitials = () => {
    if (profile?.full_name) {
      return profile.full_name
        .split(' ')
        .map(name => name[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    }
    
    if (user?.email) {
      return user.email.charAt(0).toUpperCase()
    }
    
    return 'U'
  }

  /**
   * Navigation handlers for account management pages
   */
  const handleNavigation = (path: string) => {
    router.push(path)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* User Profile Section */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <Avatar className="w-24 h-24">
              <AvatarFallback 
                className="text-white font-semibold text-2xl"
                style={{ backgroundColor: '#8B5CF6' }}
              >
                {getInitials()}
              </AvatarFallback>
            </Avatar>
          </div>
          
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">
            Welcome, {profile?.full_name || 'User'}
          </h1>
          
          <p className="text-gray-600 mb-4">
            {user.email}
          </p>
          
          <p className="text-gray-500 text-lg">
            Manage your TimeFlows account, billing, and apps
          </p>
        </div>

        {/* Account Management Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-3xl mx-auto">
          {/* Account Section */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Account
            </h2>
            <p className="text-gray-600 mb-6">
              Sign in and security
            </p>
            
            <div className="space-y-4">
              <button
                onClick={() => handleNavigation('/account/change-password')}
                className="block text-blue-600 hover:text-blue-800 transition-colors"
              >
                Change password
              </button>
              
              <button
                onClick={() => handleNavigation('/account/delete')}
                className="block text-red-600 hover:text-red-800 transition-colors"
              >
                Delete account
              </button>
            </div>
          </div>

          {/* Personal Info Section */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Personal info
            </h2>
            
            <div className="space-y-4">
              <button
                onClick={() => handleNavigation('/account/picture')}
                className="block text-blue-600 hover:text-blue-800 transition-colors"
              >
                Change account picture
              </button>
              
              <button
                onClick={() => handleNavigation('/account/edit')}
                className="block text-blue-600 hover:text-blue-800 transition-colors"
              >
                Edit account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
