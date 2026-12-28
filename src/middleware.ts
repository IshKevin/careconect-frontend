import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { PORTAL } from '@/lib/portal';
import { allowedIn, homeIn, mainPortalOf, portalOfPath, portalUrl } from '@/lib/portals';

interface UserCookie {
  userId: string;
  userType: 'admin' | 'super_admin' | 'doctor' | 'nurse' | 'staff' | 'patient' | 'sponsor';
  email: string;
  patientId?: string;
  doctorId?: string;
}

/** Where each kind of account starts in this portal. */
const homeOf = (userType: UserCookie['userType']) => homeIn(PORTAL, userType);

/**
 * Production-ready middleware for route protection.
 * Checks for accessToken in cookies and enforces role-based access.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // 1. Get token and user from cookies
  const token = request.cookies.get('accessToken')?.value;
  const userCookie = request.cookies.get('user')?.value;
  let user: UserCookie | null = null;

  if (userCookie) {
    try {
      user = JSON.parse(decodeURIComponent(userCookie)) as UserCookie;
    } catch (e) {
      console.error('Middleware: Failed to parse user cookie', e);
    }
  }

  // 1b. Section 2.2: this app is one portal. Pages of another portal open there, and accounts that
  // cannot use this portal go to their own. Sessions are per portal address.
  const owner = portalOfPath(pathname);
  if (owner && owner !== PORTAL) {
    return NextResponse.redirect(portalUrl(owner, pathname + request.nextUrl.search));
  }
  if (token && user && !allowedIn(PORTAL, user.userType)) {
    const theirs = mainPortalOf(user.userType);
    return NextResponse.redirect(portalUrl(theirs, homeIn(theirs, user.userType)));
  }
  // Only the patient web has a public home page; staff portals start at sign-in.
  if (pathname === '/' && PORTAL !== 'app') {
    return NextResponse.redirect(new URL(token && user ? homeOf(user.userType) : '/login', request.url));
  }

  // 2. Define path classifications
  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register');
  const isPatientPath = pathname.startsWith('/patient');
  const isDoctorPath = pathname.startsWith('/doctor');
  const isAdminPath = pathname.startsWith('/admin');
  const isSponsorPath = pathname.startsWith('/sponsor');
  // Section 7 responder console (doctors on the roster and admins; the API enforces the roster).
  const isEmergencyConsolePath = pathname === '/emergency' || pathname.startsWith('/emergency/');
  // Section 8 clinical workspace: doctors, nurses, and admins (case oversight).
  const isClinicalPath = pathname === '/clinical' || pathname.startsWith('/clinical/');
  // Section 9 facility workspace: any signed-in account except sponsors (the API checks membership).
  const isFacilityPath = pathname === '/facility' || pathname.startsWith('/facility/');
  // Section 11: help & support for every signed-in account; incident reports for clinicians, staff and admins.
  const isSupportPath = pathname === '/support' || pathname.startsWith('/support/');
  const isIncidentPath = pathname === '/incidents' || pathname.startsWith('/incidents/');
  // Section 14: notifications and notification settings for every signed-in account.
  const isNotificationsPath = pathname === '/notifications' || pathname.startsWith('/notifications/');
  const isDashboardPath = isPatientPath || isDoctorPath || isAdminPath || isSponsorPath || isEmergencyConsolePath || isClinicalPath || isFacilityPath || isSupportPath || isIncidentPath || isNotificationsPath;

  // 3. Handle Authentication Logic
  
  // engine.md: the screening video page opened from the mobile app with a short-lived join link
  // (?link=…) works without a session here; the link is the only credential (the API checks it).
  const isScreeningLink = /^\/patient\/screening\/visits\/[^/]+\/?$/.test(pathname) && request.nextUrl.searchParams.has('link');
  if (isScreeningLink && !token) return NextResponse.next();

  // If user is trying to access a dashboard but isn't logged in
  if (isDashboardPath && !token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If user is logged in but tries to access login/register
  if (isAuthPage && token && user) {
    // Redirect to their respective dashboard
    return NextResponse.redirect(new URL(homeOf(user.userType), request.url));
  }

  // 4. Handle Role-based Authorization. Anyone in the wrong area goes to their own home.
  if (token && user) {
    const home = new URL(homeOf(user.userType), request.url);
    const isAdmin = user.userType === 'admin' || user.userType === 'super_admin';
    if (isPatientPath && user.userType !== 'patient') return NextResponse.redirect(home);
    if (isDoctorPath && user.userType !== 'doctor') return NextResponse.redirect(home);
    if (isSponsorPath && user.userType !== 'sponsor') return NextResponse.redirect(home);
    if (isEmergencyConsolePath && user.userType === 'patient') {
      return NextResponse.redirect(new URL('/patient/emergency', request.url));
    }
    if (isEmergencyConsolePath && !isAdmin && user.userType !== 'doctor') return NextResponse.redirect(home);
    if (isClinicalPath && !isAdmin && user.userType !== 'doctor' && user.userType !== 'nurse') return NextResponse.redirect(home);
    if (isAdminPath && !isAdmin) return NextResponse.redirect(home);
    if (isFacilityPath && user.userType === 'sponsor') return NextResponse.redirect(home);
    if (isIncidentPath && (user.userType === 'patient' || user.userType === 'sponsor')) return NextResponse.redirect(home);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * 1. /api routes
     * 2. /_next (Next.js internals)
     * 3. /assets, /images, /favicon.ico (static assets)
     */
    '/((?!api|_next|assets|images|favicon.ico).*)',
  ],
};
