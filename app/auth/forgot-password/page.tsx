'use client'

// Force dynamic rendering to prevent static generation issues
export const dynamic = 'force-dynamic'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { ArrowLeft, Loader2 } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { forgotPasswordAction } from '@/lib/auth/actions'
import { toast } from 'sonner'

/**
 * TimeFlows Forgot Password Page Component
 * 
 * Features:
 * - Clean password reset form with TimeFlows branding
 * - Purple clock icon (no background) matching the new design
 * - Email input for password reset requests
 * - Two-state UI: reset form and confirmation message
 * - Loading states with spinner animation
 * - Success/error handling with toast notifications
 * - Navigation links back to login page
 * 
 * Password Reset Flow:
 * - User enters email address
 * - Server action sends reset email via Supabase
 * - Shows confirmation screen with retry option
 * - Handles errors gracefully with user feedback
 * - Provides clear instructions for next steps
 */
export default function ForgotPasswordPage() {
  // Component state management
  const [isPending, startTransition] = useTransition()
  const [errors, setErrors] = useState<{ [key: string]: string[] }>({})
  const [emailSent, setEmailSent] = useState(false)

  /**
   * Handles password reset form submission
   * Manages loading state and success/error handling
   */
  const handleSubmit = async (formData: FormData) => {
    startTransition(async () => {
      const result = await forgotPasswordAction(formData)
      
      if (result?.errors) {
        setErrors(result.errors)
        toast.error(result.message || 'Please fix the errors below.')
      } else if (result?.message && !result.success) {
        setErrors({})
        toast.error(result.message)
      } else if (result?.success) {
        setErrors({})
        setEmailSent(true)
        toast.success(result.message || 'Password reset email sent!')
      }
    })
  }

  // Email sent confirmation screen
  if (emailSent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-purple-50 px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-4 text-center">
            {/* TimeFlows Brand Logo */}
            <div className="flex justify-center">
              <Image
                src="/timeflows-logo.png"
                alt="TimeFlows"
                width={0}
                height={0}
                sizes="100vw"
                className="h-8 w-auto"
              />
            </div>
            
            {/* Confirmation Header */}
            <div>
              <CardTitle className="text-2xl font-bold">Check your email</CardTitle>
              <CardDescription className="text-gray-600">
                We've sent a password reset link to your email address
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="text-center space-y-4">
              {/* Instructions */}
              <p className="text-sm text-gray-600">
                Didn't receive the email? Check your spam folder or try again.
              </p>
              
              {/* Try Again Button */}
              <Button
                onClick={() => setEmailSent(false)}
                variant="outline"
                className="w-full"
              >
                Try again
              </Button>
              
              {/* Back to Login Link */}
              <Link 
                href="/auth/login"
                className="inline-flex items-center gap-2 text-sm text-purple-600 hover:text-purple-500 font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Main password reset form
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-purple-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-4 text-center">
          {/* TimeFlows Brand Logo */}
          <div className="flex justify-center">
            <div className="flex items-center gap-3">
              <Image
                src="/timeflows-logo.png"
                alt="TimeFlows"
                width={40}
                height={40}
                className="w-10 h-10"
              />
              <span className="text-2xl font-bold text-gray-900">TimeFlows</span>
            </div>
          </div>
          
          {/* Page Header */}
          <div>
            <CardTitle className="text-2xl font-bold">Forgot password?</CardTitle>
            <CardDescription className="text-gray-600">
              Enter your email and we'll send you a reset link
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            {/* Email Input Field */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                className={errors.email ? 'border-red-500 focus-visible:ring-red-500' : 'focus-visible:ring-purple-500'}
                disabled={isPending}
                required
              />
              {errors.email && (
                <p className="text-sm text-red-600">{errors.email[0]}</p>
              )}
            </div>

            {/* Send Reset Link Button with Loading State */}
            <Button 
              type="submit" 
              className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                'Send Reset Link'
              )}
            </Button>

            {/* Back to Login Navigation */}
            <div className="text-center">
              <Link 
                href="/auth/login"
                className="inline-flex items-center gap-2 text-sm text-purple-600 hover:text-purple-500 font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to sign in
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}