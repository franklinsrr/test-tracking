import { createClient } from '@/lib/supabase/client'
import { createClientAction } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

// Client-side auth helpers
export const authClient = {
  signUp: async (email: string, password: string, options?: { data?: any }) => {
    const supabase = createClient()
    return await supabase.auth.signUp({
      email,
      password,
      options: {
        data: options?.data,
      },
    })
  },

  signIn: async (email: string, password: string) => {
    const supabase = createClient()
    return await supabase.auth.signInWithPassword({
      email,
      password,
    })
  },

  signInWithOAuth: async (provider: 'google' | 'github' | 'azure') => {
    const supabase = createClient()
    return await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  },

  signOut: async () => {
    const supabase = createClient()
    return await supabase.auth.signOut()
  },

  resetPassword: async (email: string) => {
    const supabase = createClient()
    return await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })
  },

  updatePassword: async (password: string) => {
    const supabase = createClient()
    return await supabase.auth.updateUser({
      password,
    })
  },

  updateEmail: async (email: string) => {
    const supabase = createClient()
    return await supabase.auth.updateUser({
      email,
    })
  },
}

// Server action auth helpers
export const authActions = {
  signUp: async (email: string, password: string, userData?: any) => {
    'use server'
    
    const supabase = await createClientAction()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData,
      },
    })

    if (error) {
      throw new Error(error.message)
    }

    return data
  },

  signIn: async (email: string, password: string) => {
    'use server'
    
    const supabase = await createClientAction()
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      throw new Error(error.message)
    }

    return data
  },

  signOut: async () => {
    'use server'
    
    const supabase = await createClientAction()
    await supabase.auth.signOut()
    redirect('/auth/login')
  },

  resetPassword: async (email: string) => {
    'use server'
    
    const supabase = await createClientAction()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/reset-password`,
    })

    if (error) {
      throw new Error(error.message)
    }
  },

  updatePassword: async (password: string) => {
    'use server'
    
    const supabase = await createClientAction()
    const { error } = await supabase.auth.updateUser({
      password,
    })

    if (error) {
      throw new Error(error.message)
    }
  },

  exchangeCodeForSession: async (code: string) => {
    'use server'
    
    const supabase = await createClientAction()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      throw new Error(error.message)
    }
  },
}

// Utility functions
export function getAuthRedirectUrl(path: string = '/') {
  return `${process.env.NEXT_PUBLIC_SITE_URL}${path}`
}

export function createInviteAcceptUrl(token: string) {
  return `${process.env.NEXT_PUBLIC_SITE_URL}/auth/accept-invite?token=${token}`
}

// Route protection helpers
export async function requireAuth() {
  'use server'
  
  const supabase = await createClientAction()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  return user
}

export async function requireProfile() {
  'use server'
  
  const user = await requireAuth()
  const supabase = await createClientAction()

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error || !profile) {
    redirect('/auth/onboarding')
  }

  return { user, profile }
}

export async function requireOrganization() {
  'use server'
  
  const { user, profile } = await requireProfile()

  if (!profile.organization_id) {
    redirect('/auth/setup-organization')
  }

  const supabase = await createClientAction()
  const { data: organization, error } = await supabase
    .from('organizations')
    .select('*')
    .eq('id', profile.organization_id)
    .single()

  if (error || !organization) {
    redirect('/auth/setup-organization')
  }

  return { user, profile, organization }
}

// Admin role check
export async function requireAdmin() {
  'use server'
  
  const { user, profile, organization } = await requireOrganization()

  if (!['admin', 'owner'].includes(profile.role)) {
    redirect('/dashboard')
  }

  return { user, profile, organization }
}