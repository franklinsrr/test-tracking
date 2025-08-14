import { createClient } from '@/lib/supabase/server'

// Force dynamic rendering to prevent static generation issues with Supabase cookies
export const dynamic = 'force-dynamic'

export default async function DebugPage() {
  const supabase = await createClient()
  
  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  
  // Try to get profile if user exists
  let profile = null
  let profileError = null
  if (user) {
    const result = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    
    profile = result.data
    profileError = result.error
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Debug Information</h1>
      
      <div className="space-y-6">
        <div className="bg-gray-100 p-4 rounded">
          <h2 className="font-semibold mb-2">Authentication Status</h2>
          {authError ? (
            <p className="text-red-600">Auth Error: {authError.message}</p>
          ) : user ? (
            <div>
              <p className="text-green-600">✓ Authenticated</p>
              <p>User ID: {user.id}</p>
              <p>Email: {user.email}</p>
            </div>
          ) : (
            <p className="text-yellow-600">Not authenticated</p>
          )}
        </div>

        {user && (
          <div className="bg-gray-100 p-4 rounded">
            <h2 className="font-semibold mb-2">Profile Status</h2>
            {profileError ? (
              <div>
                <p className="text-red-600">Profile Error: {profileError.message}</p>
                <p className="text-sm text-gray-600 mt-1">Code: {profileError.code}</p>
              </div>
            ) : profile ? (
              <div>
                <p className="text-green-600">✓ Profile exists</p>
                <pre className="text-xs mt-2 overflow-auto">{JSON.stringify(profile, null, 2)}</pre>
              </div>
            ) : (
              <p className="text-yellow-600">No profile found</p>
            )}
          </div>
        )}

        <div className="bg-blue-100 p-4 rounded">
          <h2 className="font-semibold mb-2">Next Steps</h2>
          {!user && (
            <p>You need to <a href="/auth/login" className="text-blue-600 underline">login</a> or <a href="/auth/signup" className="text-blue-600 underline">sign up</a>.</p>
          )}
          {user && !profile && (
            <div>
              <p>You're authenticated but have no profile. This is the issue!</p>
              <p className="mt-2">To fix this, you can:</p>
              <ol className="list-decimal list-inside mt-1">
                <li>Sign out and sign up again (profile will be created automatically)</li>
                <li>Or manually run the migration to allow null organization_id</li>
              </ol>
              <form action="/api/auth/signout" method="POST" className="mt-3">
                <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded">
                  Sign Out
                </button>
              </form>
            </div>
          )}
          {user && profile && (
            <p>Everything looks good! <a href="/dashboard" className="text-blue-600 underline">Go to dashboard</a></p>
          )}
        </div>
      </div>
    </div>
  )
}
