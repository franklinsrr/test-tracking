'use server'

import { createClientAction } from '@/lib/supabase/server'
import { z } from 'zod'

// Validation schemas
const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
})

const signUpSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

// Login action
export async function loginAction(formData: FormData) {
  const rawFormData = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    rememberMe: formData.get('rememberMe') === 'on',
  }

  // Validate input
  const validatedFields = loginSchema.safeParse(rawFormData)

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Please fix the errors below.',
    }
  }

  const { email, password } = validatedFields.data

  try {
    const supabase = await createClientAction()
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return {
        message: error.message,
      }
    }

    if (data.user) {
      // Check if user has a profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('organization_id')
        .eq('id', data.user.id)
        .maybeSingle()

      if (!profile) {
        // Return redirect instruction instead of using redirect()
        return { 
          success: true,
          redirect: '/onboarding'
        }
      } else if (!profile.organization_id) {
        // Profile exists but no organization yet
        return { 
          success: true,
          redirect: '/onboarding'
        }
      } else {
        // Profile and organization exist
        return { 
          success: true,
          redirect: '/dashboard'
        }
      }
    }

    return { success: true, redirect: '/dashboard' }
  } catch (error) {
    return {
      message: 'An unexpected error occurred. Please try again.',
    }
  }
}

// Sign up action
export async function signUpAction(formData: FormData) {
  const rawFormData = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string,
    fullName: formData.get('fullName') as string,
  }

  // Validate input
  const validatedFields = signUpSchema.safeParse(rawFormData)

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Please fix the errors below.',
    }
  }

  const { email, password, fullName } = validatedFields.data

  try {
    const supabase = await createClientAction()
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    })

    if (error) {
      return {
        message: error.message,
      }
    }

    if (data.user) {
      return {
        success: true,
        message: 'Please check your email to confirm your account.',
      }
    }

    return { success: true }
  } catch (error) {
    return {
      message: 'An unexpected error occurred. Please try again.',
    }
  }
}

// Forgot password action
export async function forgotPasswordAction(formData: FormData) {
  const rawFormData = {
    email: formData.get('email') as string,
  }

  // Validate input
  const validatedFields = forgotPasswordSchema.safeParse(rawFormData)

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Please enter a valid email address.',
    }
  }

  const { email } = validatedFields.data

  try {
    const supabase = await createClientAction()
    
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/reset-password`,
    })

    if (error) {
      return {
        message: error.message,
      }
    }

    return {
      success: true,
      message: 'Password reset email sent. Please check your inbox.',
    }
  } catch (error) {
    return {
      message: 'An unexpected error occurred. Please try again.',
    }
  }
}

// Sign out action
export async function signOutAction() {
  const supabase = await createClientAction()
  await supabase.auth.signOut()
  return { success: true, redirect: '/auth/login' }
}
