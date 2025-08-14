'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import { useSidebar } from '@/contexts/sidebar-context'
import { 
  Clock, 
  BarChart3, 
  FolderOpen, 
  Users, 
  Zap, 
  CreditCard, 
  Building, 
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Navigation item interface defining the structure of sidebar menu items
 */
interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
}

/**
 * Navigation section interface for grouping related menu items
 */
interface NavSection {
  title: string
  items: NavItem[]
}

/**
 * TimeFlows dashboard sidebar navigation component
 * 
 * Features:
 * - Purple clock icon branding (no background)
 * - Organized sections: TRACK, ANALYZE, MANAGE, ADMIN
 * - Active state highlighting
 * - Responsive design
 * - Clean, modern styling
 */
export function Sidebar() {
  const pathname = usePathname()
  const { isCollapsed, toggleSidebar } = useSidebar()

  // Navigation sections with grouped menu items
  const navSections: NavSection[] = [
    {
      title: 'TRACK',
      items: [
        {
          title: 'Overview',
          href: '/dashboard',
          icon: BarChart3,
        },
        {
          title: 'Apps & URLs',
          href: '/dashboard/apps',
          icon: Clock,
        },
      ],
    },
    {
      title: 'ANALYZE',
      items: [
        {
          title: 'Reports',
          href: '/dashboard/reports',
          icon: BarChart3,
        },
      ],
    },
    {
      title: 'MANAGE',
      items: [
        {
          title: 'Projects',
          href: '/dashboard/projects',
          icon: FolderOpen,
        },
        {
          title: 'Members',
          href: '/dashboard/members',
          icon: Users,
        },

        {
          title: 'Integrations',
          href: '/dashboard/integrations',
          icon: Zap,
        },
      ],
    },
    {
      title: 'ADMIN',
      items: [
        {
          title: 'Subscription',
          href: '/dashboard/organizations/billing',
          icon: CreditCard,
        },

        {
          title: 'Organization',
          href: '/organization',
          icon: Building,
        },
        {
          title: 'Settings',
          href: '/dashboard/settings',
          icon: Settings,
        },

      ],
    },
  ]

  /**
   * Checks if the current path matches the nav item
   * Handles exact matches for dashboard root and prefix matches for sub-routes
   */
  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard'
    }
    return pathname.startsWith(href)
  }

  return (
    <div className={cn(
      "fixed left-0 top-0 h-full bg-white border-r border-gray-200 overflow-y-auto transition-all duration-300",
      isCollapsed ? "w-16" : "w-64"
    )}>
      {/* Brand Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-100">
        {!isCollapsed && (
          <Image
            src="/timeflows-logo.png"
            alt="TimeFlows"
            width={0}
            height={0}
            sizes="100vw"
            className="h-6 w-auto"
          />
        )}
        
        {/* Toggle Button */}
        <button
          onClick={toggleSidebar}
          className={cn(
            "p-1.5 rounded-lg hover:bg-gray-100 transition-colors",
            isCollapsed && "mx-auto"
          )}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-gray-500" />
          )}
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className={cn("p-4", isCollapsed && "px-2")}>
        <div className={cn("space-y-8", isCollapsed && "space-y-4")}>
          {navSections.map((section) => (
            <div key={section.title}>
              {/* Section Header - Hidden when collapsed */}
              {!isCollapsed && (
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  {section.title}
                </h3>
              )}
              
              {/* Section Items */}
              <div className={cn("space-y-1", isCollapsed && "space-y-2")}>
                {section.items.map((item) => {
                  const Icon = item.icon
                  const active = isActive(item.href)
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={isCollapsed ? item.title : undefined}
                      className={cn(
                        'flex items-center rounded-lg text-sm font-medium transition-colors',
                        isCollapsed 
                          ? 'justify-center p-2' 
                          : 'justify-between px-3 py-2',
                        active
                          ? 'bg-purple-50 text-purple-700'
                          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                      )}
                    >
                      {isCollapsed ? (
                        // Collapsed: Just icon
                        <Icon className={cn(
                          'w-5 h-5',
                          active ? 'text-purple-600' : 'text-gray-500'
                        )} />
                      ) : (
                        // Expanded: Icon + text + badge
                        <>
                          <div className="flex items-center gap-3">
                            <Icon className={cn(
                              'w-4 h-4',
                              active ? 'text-purple-600' : 'text-gray-500'
                            )} />
                            <span>{item.title}</span>
                          </div>
                          
                          {/* Optional Badge */}
                          {item.badge && (
                            <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>
    </div>
  )
}