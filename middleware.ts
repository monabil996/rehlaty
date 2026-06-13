import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// الحماية بتتم داخل كل صفحة بشكل مستقل
export function middleware(request: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
