'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { loginAction } from '@/lib/auth/actions'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

// Force dynamic rendering to prevent static generation issues
export const dynamic = 'force-dynamic'

/**
 * TimeFlows Login Page Component
 * 
 * Features:
 * - Clean, centered card layout with TimeFlows branding
 * - Purple clock icon (no background) matching the new design
 * - Email and password form with validation
 * - Remember me checkbox functionality
 * - Show/hide password toggle
 * - Loading states with spinner animation
 * - Error handling with toast notifications
 * - Navigation links to signup and forgot password
 * 
 * Authentication Flow:
 * - Uses server actions for secure form submission
 * - Validates credentials with Supabase
 * - Redirects to dashboard on successful login
 * - Shows appropriate error messages for failed attempts
 */
export default function LoginPage() {
  // Component state management
  const [showPassword, setShowPassword] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [errors, setErrors] = useState<{ [key: string]: string[] }>({})
  const router = useRouter()

  /**
   * Handles form submission with server action
   * Manages loading state and error handling
   */
  const handleSubmit = async (formData: FormData) => {
    startTransition(async () => {
      const result = await loginAction(formData)
      
      if (result?.errors) {
        setErrors(result.errors)
        toast.error(result.message || 'Please fix the errors below.')
      } else if (result?.message && !result.success) {
        setErrors({})
        toast.error(result.message)
      } else if (result?.success) {
        toast.success('Welcome back!')
        // Handle redirect if provided
        if (result.redirect) {
          router.push(result.redirect)
        }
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
            <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
            <CardDescription className="text-gray-600">
              Sign in to your account to continue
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

            {/* Password Input Field with Toggle */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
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

            {/* Remember Me Checkbox and Forgot Password Link */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox id="rememberMe" name="rememberMe" disabled={isPending} />
                <Label 
                  htmlFor="rememberMe" 
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Remember me
                </Label>
              </div>
              <Link 
                href="/auth/forgot-password" 
                className="text-sm text-purple-600 hover:text-purple-500 font-medium"
              >
                Forgot password?
              </Link>
            </div>

            {/* Sign In Button with Loading State */}
            <Button 
              type="submit" 
              className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </Button>

            {/* Sign Up Navigation Link */}
            <div className="text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <Link 
                  href="/auth/signup" 
                  className="text-purple-600 hover:text-purple-500 font-medium"
                >
                  Sign up
                </Link>
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}