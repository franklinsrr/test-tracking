import { createClient } from '@/lib/supabase/client'

/**
 * Utility to create sample activity data for testing
 * This helps populate the Apps & URLs page with realistic data
 */
export async function seedSampleActivities(organizationId: string, userId: string) {
  const supabase = createClient()

  // Sample app activities for the current month
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  
  const sampleActivities = [
    // Development tools
    { app_name: 'Cursor', duration: 14400, category: 'focus_work' }, // 4 hours
    { app_name: 'VS Code', duration: 10800, category: 'focus_work' }, // 3 hours
    { app_name: 'Terminal', duration: 7200, category: 'focus_work' }, // 2 hours
    { app_name: 'GitHub Desktop', duration: 3600, category: 'focus_work' }, // 1 hour
    
    // Design tools
    { app_name: 'Figma', duration: 9000, category: 'focus_work' }, // 2.5 hours
    { app_name: 'Adobe Photoshop', duration: 5400, category: 'other_work' }, // 1.5 hours
    
    // Communication
    { app_name: 'Slack', duration: 6300, category: 'other_work' }, // 1.75 hours
    { app_name: 'Discord', duration: 4500, category: 'other_work' }, // 1.25 hours
    { app_name: 'Zoom', duration: 3600, category: 'other_work' }, // 1 hour
    
    // Browsers with different categories
    { app_name: 'Google Chrome', duration: 12600, category: 'neutral' }, // 3.5 hours
    { app_name: 'Safari', duration: 5400, category: 'neutral' }, // 1.5 hours
    
    // Entertainment/Personal
    { app_name: 'Spotify', duration: 7200, category: 'personal' }, // 2 hours
    { app_name: 'Netflix', duration: 5400, category: 'personal' }, // 1.5 hours
    { app_name: 'YouTube', duration: 3600, category: 'personal' }, // 1 hour
    
    // Productivity tools
    { app_name: 'Notion', duration: 6300, category: 'other_work' }, // 1.75 hours
    { app_name: 'Obsidian', duration: 4500, category: 'other_work' }, // 1.25 hours
  ]

  const activities = sampleActivities.map((activity, index) => {
    // Spread activities across the month
    const dayOffset = Math.floor(index / 2) + 1
    const startTime = new Date(startOfMonth)
    startTime.setDate(dayOffset)
    startTime.setHours(9 + (index % 8)) // Spread across business hours
    
    const endTime = new Date(startTime)
    endTime.setSeconds(endTime.getSeconds() + activity.duration)
    
    return {
      organization_id: organizationId,
      user_id: userId,
      app_name: activity.app_name,
      duration: activity.duration,
      category: activity.category,
      start_time: startTime.toISOString(),
      end_time: endTime.toISOString(),
      device_name: 'Development Machine',
      window_title: `${activity.app_name} - Working`,
      is_productive: activity.category === 'focus_work' || activity.category === 'other_work'
    }
  })

  try {
    const { data, error } = await supabase
      .from('activity_logs')
      .insert(activities)
      .select()

    if (error) {
      console.error('Error seeding activities:', error)
      return { success: false, error: error.message }
    }

    console.log(`Successfully created ${data.length} sample activities`)
    return { success: true, count: data.length }
  } catch (err) {
    console.error('Unexpected error:', err)
    return { success: false, error: 'Unexpected error occurred' }
  }
}

/**
 * Clear all activities for an organization (use with caution!)
 */
export async function clearActivities(organizationId: string) {
  const supabase = createClient()
  
  const { error } = await supabase
    .from('activity_logs')
    .delete()
    .eq('organization_id', organizationId)

  if (error) {
    console.error('Error clearing activities:', error)
    return { success: false, error: error.message }
  }

  return { success: true }
}
