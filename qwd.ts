import { type NextRequest, NextResponse } from 'next/server'

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Skip middleware for API routes, static files, and special paths
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.includes('.') ||
    pathname === '/favicon.ico' ||
    pathname === '/favicon.png' ||
    pathname === '/site.webmanifest'
  ) {
    return NextResponse.next()
  }

  // For now, just pass through all requests
  // We'll handle authentication in the pages themselves
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - api (API routes)
     * - favicon and other static assets
     */
    '/((?!_next/static|_next/image|api/|favicon\\.|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}