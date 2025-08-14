'use client'

import Link from 'next/link'
import { Bell } from 'lucide-react'
import Image from 'next/image'
import { UserDropdown } from '@/components/dashboard/user-dropdown'

/**
 * Account Header Component
 * 
 * Simple header for account pages with:
 * - TimeFlows logo on the left (links to dashboard)
 * - Bell notification icon and user dropdown on the right
 */
export function AccountHeader() {
  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-10">
      <div className="flex items-center justify-between h-full px-6">
        {/* Left side - TimeFlows Logo */}
        <div className="flex items-center">
          <Link 
            href="/dashboard" 
            className="flex items-center hover:opacity-80 transition-opacity"
          >
            <Image
              src="/timeflows-logo.png"
              alt="TimeFlows"
              width={0}
              height={0}
              sizes="100vw"
              className="h-6 w-auto"
            />
          </Link>
        </div>

        {/* Right side - Notifications and User Avatar */}
        <div className="flex items-center gap-4">
          {/* Notification Bell */}
          <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <Bell className="w-5 h-5" />
          </button>
          
          {/* User Dropdown */}
          <UserDropdown />
        </div>
      </div>
    </header>
  )
}
