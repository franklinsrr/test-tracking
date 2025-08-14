'use client'

// Force dynamic rendering to prevent static generation issues
export const dynamic = 'force-dynamic'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { signUpAction } from '@/lib/auth/actions'
import { toast } from 'sonner'

/**
 * TimeFlows Sign Up Page Component
 * 
 * Features:
 * - Clean registration form with TimeFlows branding
 * - Purple clock icon (no background) matching the new design
 * - Full name, email, password, and confirm password fields
 * - Form validation with real-time error display
 * - Show/hide password toggles for both password fields
 * - Loading states with spinner animation
 * - Success/error handling with toast notifications
 * - Navigation link back to login page
 * 
 * Registration Flow:
 * - Uses server actions for secure form submission
 * - Validates all required fields with Zod schema
 * - Creates user account with Supabase
 * - Sends email confirmation to new users
 * - Shows success message with instructions
 */
export default function SignUpPage() {
  // Component state management
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [errors, setErrors] = useState<{ [key: string]: string[] }>({})

  /**
   * Handles form submission with server action
   * Manages loading state and error/success handling
   */
  const handleSubmit = async (formData: FormData) => {
    startTransition(async () => {
      const result = await signUpAction(formData)
      
      if (result?.errors) {
        setErrors(result.errors)
        toast.error(result.message || 'Please fix the errors below.')
      } else if (result?.message && !result.success) {
        setErrors({})
        toast.error(result.message)
      } else if (result?.success) {
        setErrors({})
        toast.success(result.message || 'Account created successfully!')
      }
    })
  }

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
          
          {/* Page Header */}
          <div>
            <CardTitle className="text-2xl font-bold">Create your account</CardTitle>
            <CardDescription className="text-gray-600">
              Get started with TimeFlows today
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            {/* Full Name Input Field */}
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Enter your full name"
                className={errors.fullName ? 'border-red-500 focus-visible:ring-red-500' : 'focus-visible:ring-purple-500'}
                disabled={isPending}
                required
              />
              {errors.fullName && (
                <p className="text-sm text-red-600">{errors.fullName[0]}</p>
              )}
            </div>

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

            {/* Password Input Field with Toggle */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
                  className={`pr-10 ${errors.password ? 'border-red-500 focus-visible:ring-red-500' : 'focus-visible:ring-purple-500'}`}
                  disabled={isPending}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                  disabled={isPending}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-red-600">{errors.password[0]}</p>
              )}
            </div>

            {/* Confirm Password Input Field with Toggle */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  className={`pr-10 ${errors.confirmPassword ? 'border-red-500 focus-visible:ring-red-500' : 'focus-visible:ring-purple-500'}`}
                  disabled={isPending}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                  disabled={isPending}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-sm text-red-600">{errors.confirmPassword[0]}</p>
              )}
            </div>

            {/* Create Account Button with Loading State */}
            <Button 
              type="submit" 
              className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </Button>

            {/* Sign In Navigation Link */}
            <div className="text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <Link 
                  href="/auth/login" 
                  className="text-purple-600 hover:text-purple-500 font-medium"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}