import { LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export function SignOutButton({ variant = 'text' }: { variant?: 'text' | 'icon' | 'link' }) {
  const { logout, signingOut } = useAuth();
  return (
    <button
      type="button"
      className={variant === 'icon' ? 'button-icon' : variant === 'link' ? 'sign-out-link' : 'sign-out-button'}
      aria-label="Sign out"
      disabled={signingOut}
      onClick={() => void logout()}
    >
      {variant !== 'link' && <LogOut size={variant === 'icon' ? 18 : 16} />}
      {variant !== 'icon' && (signingOut ? 'Signing out…' : variant === 'link' ? 'Sign out' : 'Sign out of your account')}
    </button>
  );
}
