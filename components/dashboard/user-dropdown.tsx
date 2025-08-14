'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { User, Settings, HelpCircle, LogOut } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth, useProfile } from '@/lib/supabase/hooks'
import { createClient } from '@/lib/supabase/client'

/**
 * UserDropdown Component
 * 
 * A dropdown menu component that displays user avatar and menu options.
 * Features:
 * - Purple avatar with user initials
 * - Dropdown menu with account options
 * - Sign out functionality with redirect
 * - Hover states for better UX
 */
export function UserDropdown() {
  const { user } = useAuth()
  const { profile } = useProfile()
  const router = useRouter()
  const [isSigningOut, setIsSigningOut] = useState(false)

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
   * Handle sign out with loading state and redirect
   */
  const handleSignOut = async () => {
    try {
      setIsSigningOut(true)
      const supabase = createClient()
      await supabase.auth.signOut()
      router.push('/auth/login')
    } catch (error) {
      console.error('Error signing out:', error)
      setIsSigningOut(false)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 rounded-full">
          <Avatar className="w-8 h-8 cursor-pointer hover:opacity-80 transition-opacity">
            <AvatarFallback 
              className="bg-purple-600 text-white font-medium text-sm"
              style={{ backgroundColor: '#8B5CF6' }}
            >
              {getInitials()}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        align="end" 
        className="w-56 mt-2"
        sideOffset={8}
      >
        <DropdownMenuItem 
          className="cursor-pointer hover:bg-gray-50 focus:bg-gray-50"
          onClick={() => router.push('/account')}
        >
          <User className="mr-2 h-4 w-4" />
          <span>My account</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem className="cursor-pointer hover:bg-gray-50 focus:bg-gray-50">
          <Settings className="mr-2 h-4 w-4" />
          <span>User settings & billing</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem className="cursor-pointer hover:bg-gray-50 focus:bg-gray-50">
          <HelpCircle className="mr-2 h-4 w-4" />
          <span>Support</span>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem 
          className="cursor-pointer hover:bg-gray-50 focus:bg-gray-50"
          onClick={handleSignOut}
          disabled={isSigningOut}
          style={{ color: '#b04cff' }}
        >
          <LogOut className="mr-2 h-4 w-4" style={{ color: '#b04cff' }} />
          <span>{isSigningOut ? 'Signing out...' : 'Sign out'}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
