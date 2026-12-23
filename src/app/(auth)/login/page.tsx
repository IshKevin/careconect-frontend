import Link from 'next/link';
import { AuthForm } from '@/components/Auth/AuthForm';
import { AppSignIn } from '@/components/Auth/AppSignIn';
import { AuthShell } from '@/components/Auth/AuthShell';
import { PORTAL } from '@/lib/portal';
import { PORTAL_NAME, portalHost, portalUrl } from '@/lib/portals';

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle={
        <>
          {PORTAL === 'app' ? (
            <>
              New to IsanoMed?{' '}
              <Link href="/register" className="font-medium text-brand-700 hover:underline">
                Create an account
              </Link>
            </>
          ) : (
            <>
              {PORTAL_NAME[PORTAL]}. Patients and sponsors sign in at{' '}
              <a href={portalUrl('app', '/login')} className="font-medium text-brand-700 hover:underline">
                {portalHost('app')}
              </a>
            </>
          )}
        </>
      }
    >
      {/* Patients and sponsors: mobile number first; staff portals keep email and password. */}
      {PORTAL === 'app' ? <AppSignIn /> : <AuthForm type="login" />}
      <div className="mt-4 text-right">
        <Link href="/forgot-password" className="text-sm font-medium text-brand-700 hover:underline">
          Forgot your password?
        </Link>
      </div>
    </AuthShell>
  );
}
