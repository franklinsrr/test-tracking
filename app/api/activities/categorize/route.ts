import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * Request body interface
 */
interface CategorizeRequest {
  activityId: string
  newCategory: string | null
}

/**
 * Response interface
 */
interface CategorizeResponse {
  success: boolean
  message: string
  data?: {
    activityId: string
    newCategory: string
    updatedTotals: {
      focus_work: number
      other_work: number
      neutral: number
      personal: number
    }
  }
  error?: string
}

/**
 * Valid category values
 */
const VALID_CATEGORIES = ['focus_work', 'other_work', 'neutral', 'personal', null]

/**
 * Productivity score mapping
 */
const PRODUCTIVITY_SCORES = {
  focus_work: 100,
  other_work: 75,
  neutral: 50,
  personal: 25,
  distracting: 0
}

/**
 * POST /api/activities/categorize
 * 
 * Updates an activity's category and recalculates productivity scores
 */
export async function POST(request: NextRequest): Promise<NextResponse<CategorizeResponse>> {
  try {
    // Parse request body
    const body: CategorizeRequest = await request.json()
    const { activityId, newCategory } = body

    console.log('Categorize API called with:', { activityId, newCategory })

    // Validate request body
    if (!activityId || typeof activityId !== 'string') {
      console.log('Invalid activityId:', activityId)
      return NextResponse.json({
        success: false,
        message: 'Invalid or missing activityId',
        error: 'INVALID_ACTIVITY_ID'
      }, { status: 400 })
    }

    if (newCategory !== null && !VALID_CATEGORIES.includes(newCategory)) {
      console.log('Invalid category:', newCategory, 'Valid categories:', VALID_CATEGORIES)
      return NextResponse.json({
        success: false,
        message: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`,
        error: 'INVALID_CATEGORY'
      }, { status: 400 })
    }

    // Create Supabase server client
    const supabase = await createClient()

    // Step 1: Verify user authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({
        success: false,
        message: 'Authentication required',
        error: 'UNAUTHORIZED'
      }, { status: 401 })
    }

    // Get user's organization
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id')
      .eq('id', user.id)
      .single()

    if (profileError || !profile?.organization_id) {
      return NextResponse.json({
        success: false,
        message: 'User profile or organization not found',
        error: 'PROFILE_NOT_FOUND'
      }, { status: 404 })
    }

    // Verify activity belongs to user's organization
    const { data: activity, error: activityError } = await supabase
      .from('activity_logs')
      .select('id, app_name, duration, category, start_time, user_id, organization_id')
      .eq('id', activityId)
      .eq('organization_id', profile.organization_id)
      .single()

    if (activityError || !activity) {
      return NextResponse.json({
        success: false,
        message: 'Activity not found or access denied',
        error: 'ACTIVITY_NOT_FOUND'
      }, { status: 404 })
    }

    // Check if category is already the same
    if (activity.category === newCategory) {
      return NextResponse.json({
        success: false,
        message: 'Activity already has this category',
        error: 'CATEGORY_UNCHANGED'
      }, { status: 400 })
    }

    // Step 2: Update activity_logs record with new category
    const { error: updateError } = await supabase
      .from('activity_logs')
      .update({
        category: newCategory
      })
      .eq('id', activityId)
      .eq('organization_id', profile.organization_id)

    if (updateError) {
      console.error('Error updating activity category:', {
        error: updateError,
        activityId,
        newCategory,
        organizationId: profile.organization_id
      })
      return NextResponse.json({
        success: false,
        message: 'Failed to update activity category',
        error: 'UPDATE_FAILED',
        details: updateError.message
      }, { status: 500 })
    }

    // Step 3: Recalculate productivity scores for the affected date
    const activityDate = new Date(activity.start_time)
    const startOfDay = new Date(activityDate)
    startOfDay.setHours(0, 0, 0, 0)
    
    const endOfDay = new Date(activityDate)
    endOfDay.setHours(23, 59, 59, 999)

    // Get all activities for this user on this date
    const { data: dayActivities, error: activitiesError } = await supabase
      .from('activity_logs')
      .select('category, duration')
      .eq('user_id', activity.user_id)
      .eq('organization_id', profile.organization_id)
      .gte('start_time', startOfDay.toISOString())
      .lte('start_time', endOfDay.toISOString())


    if (activitiesError) {
      console.error('Error fetching day activities:', activitiesError)
      // Continue despite error - categorization was successful
    }

    // Calculate new totals and productivity score
    const updatedTotals = {
      focus_work: 0,
      other_work: 0,
      neutral: 0,
      personal: 0
    }

    let totalDuration = 0
    let weightedScore = 0

    if (dayActivities) {
      dayActivities.forEach(act => {
        const duration = act.duration || 0
        const category = act.category || 'neutral'
        
        totalDuration += duration
        
        if (category in updatedTotals) {
          updatedTotals[category as keyof typeof updatedTotals] += duration
        }
        
        const score = PRODUCTIVITY_SCORES[category as keyof typeof PRODUCTIVITY_SCORES] || 50
        weightedScore += (duration * score)
      })
    }

    // Calculate overall productivity score (0-100)
    const productivityScore = totalDuration > 0 ? Math.round(weightedScore / totalDuration) : 50

    // Update daily_summaries table
    const summaryDate = startOfDay.toISOString().split('T')[0] // YYYY-MM-DD format
    
    const { error: summaryError } = await supabase
      .from('daily_summaries')
      .upsert({
        user_id: activity.user_id,
        organization_id: profile.organization_id,
        date: summaryDate,
        total_time: totalDuration,
        productive_time: updatedTotals.focus_work + updatedTotals.other_work,
        neutral_time: updatedTotals.neutral,
        unproductive_time: updatedTotals.personal,
        productivity_score: productivityScore
      }, {
        onConflict: 'user_id,organization_id,date'
      })

    if (summaryError) {
      console.error('Error updating daily summary:', summaryError)
      // Continue despite error - main operation was successful
    }

    // Step 4: Return success with updated totals
    return NextResponse.json({
      success: true,
      message: 'Activity category updated successfully',
      data: {
        activityId,
        newCategory,
        updatedTotals
      }
    }, { status: 200 })

  } catch (error) {
    console.error('Error in categorize API:', error)
    
    return NextResponse.json({
      success: false,
      message: 'Internal server error',
      error: 'INTERNAL_ERROR'
    }, { status: 500 })
  }
}

/**
 * Handle unsupported HTTP methods
 */
export async function GET(): Promise<NextResponse<CategorizeResponse>> {
  return NextResponse.json({
    success: false,
    message: 'Method not allowed',
    error: 'METHOD_NOT_ALLOWED'
  }, { status: 405 })
}

export async function PUT(): Promise<NextResponse<CategorizeResponse>> {
  return NextResponse.json({
    success: false,
    message: 'Method not allowed',
    error: 'METHOD_NOT_ALLOWED'
  }, { status: 405 })
}

export async function DELETE(): Promise<NextResponse<CategorizeResponse>> {
  return NextResponse.json({
    success: false,
    message: 'Method not allowed',
    error: 'METHOD_NOT_ALLOWED'
  }, { status: 405 })
}
