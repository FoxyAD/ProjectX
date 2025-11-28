'use client';
import { useState } from 'react';
import { Eye, EyeOff, Check, Mail, User as UserIcon } from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/lib/store';

interface SignUpFormProps {
  onToggle: () => void;
}

export function SignUpForm({ onToggle }: SignUpFormProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isAnimating, setIsAnimating] = useState(false);
  
  // Form data
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  
  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { setUser, closeModals } = useAuthStore();

  // Password strength calculation
  const getPasswordStrength = (pass: string): 'weak' | 'medium' | 'strong' => {
    if (pass.length < 8) return 'weak';
    let strength = 0;
    if (/[a-z]/.test(pass)) strength++;
    if (/[A-Z]/.test(pass)) strength++;
    if (/[0-9]/.test(pass)) strength++;
    if (/[^a-zA-Z0-9]/.test(pass)) strength++;
    if (strength <= 2) return 'weak';
    if (strength === 3) return 'medium';
    return 'strong';
  };

  const passwordStrength = password ? getPasswordStrength(password) : null;

  // Navigation handlers
  const goToStep = (newStep: 1 | 2 | 3) => {
    setIsAnimating(true);
    setTimeout(() => {
      setStep(newStep);
      setIsAnimating(false);
    }, 200);
  };

  // Step 1: Email validation
  const handleStep1Continue = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    
    goToStep(2);
  };

  // Step 2: Profile validation
  const handleStep2Continue = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (username.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }
    
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    goToStep(3);
  };

  // Step 3: Final submission
  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!acceptTerms) {
      setError('Please accept the terms and conditions');
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Backend: POST /auth/register
      const { data } = await api.post('/auth/register', {
        email,
        password,
      });

      // Auto-login after registration
      const loginResponse = await api.post('/auth/login', {
        email,
        password,
      });

      // Save tokens (backend returns camelCase)
      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', loginResponse.data.accessToken);
        localStorage.setItem('refreshToken', loginResponse.data.refreshToken);
      }

      // Set user in store
      setUser({
        id: loginResponse.data.user.id,
        email: loginResponse.data.user.email,
        role: loginResponse.data.user.role,
      });

      // Close modal and reload
      closeModals();
      window.location.reload();
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Registration failed. Please try again.');
      goToStep(1); // Go back to step 1 to fix errors
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-dark)] rounded-xl flex items-center justify-center mb-6">
          <span className="text-2xl font-black text-black">A</span>
        </div>
        
        {step === 1 && (
          <>
            <h2 className="text-3xl font-bold mb-2">Create Account</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Let's get started with your email
            </p>
          </>
        )}
        
        {step === 2 && (
          <>
            <h2 className="text-3xl font-bold mb-2">Create Your Profile</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Choose a username and password
            </p>
          </>
        )}
        
        {step === 3 && (
          <>
            <h2 className="text-3xl font-bold mb-2">Almost Done!</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Review and accept our terms
            </p>
          </>
        )}
      </div>

      {/* Progress Indicator */}
      <div className="flex justify-center gap-2 mb-6">
        <div className={`w-2 h-2 rounded-full transition-colors ${step >= 1 ? 'bg-[var(--accent-primary)]' : 'bg-[var(--bg-hover)]'}`} />
        <div className={`w-2 h-2 rounded-full transition-colors ${step >= 2 ? 'bg-[var(--accent-primary)]' : 'bg-[var(--bg-hover)]'}`} />
        <div className={`w-2 h-2 rounded-full transition-colors ${step >= 3 ? 'bg-[var(--accent-primary)]' : 'bg-[var(--bg-hover)]'}`} />
      </div>

      {/* Error Message */}
      {error && (
        <div
          className="flex gap-3 p-3 px-4 mb-5 bg-[rgba(239,68,68,0.1)] border border-[var(--error)] rounded-lg"
          role="alert"
        >
          <span className="text-[var(--error)]">⚠</span>
          <p className="text-sm text-[var(--error)]">{error}</p>
        </div>
      )}

      {/* Step 1: Email */}
      {step === 1 && (
        <form onSubmit={handleStep1Continue} className={isAnimating ? 'opacity-0' : 'opacity-100 transition-opacity'}>
          <div className="mb-6">
            <label htmlFor="signup-email" className="block text-sm font-medium mb-2">
              Email Address
            </label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              autoFocus
              className="w-full h-12 px-4 bg-[var(--bg-secondary)] border border-transparent rounded-lg text-base focus:outline-none focus:border-[var(--accent-primary)] focus:shadow-[var(--shadow-accent)] transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full h-12 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black text-base font-semibold rounded-lg transition-colors mb-5"
          >
            Continue →
          </button>
        </form>
      )}

      {/* Step 2: Profile */}
      {step === 2 && (
        <form onSubmit={handleStep2Continue} className={isAnimating ? 'opacity-0' : 'opacity-100 transition-opacity'}>
          {/* Username */}
          <div className="mb-5">
            <label htmlFor="username" className="block text-sm font-medium mb-2">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Choose a username"
              required
              minLength={3}
              maxLength={20}
              pattern="[a-zA-Z0-9_]+"
              className="w-full h-12 px-4 bg-[var(--bg-secondary)] border border-transparent rounded-lg text-base focus:outline-none focus:border-[var(--accent-primary)] focus:shadow-[var(--shadow-accent)] transition-all"
            />
          </div>

          {/* Password */}
          <div className="mb-2">
            <label htmlFor="signup-password" className="block text-sm font-medium mb-2">
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                required
                minLength={8}
                className="w-full h-12 px-4 pr-12 bg-[var(--bg-secondary)] border border-transparent rounded-lg text-base focus:outline-none focus:border-[var(--accent-primary)] focus:shadow-[var(--shadow-accent)] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Password Strength */}
          {password && (
            <div className="mt-2 mb-5">
              <div className="flex gap-1 mb-1.5">
                <div className={`h-1 flex-1 rounded-sm transition-colors ${passwordStrength === 'weak' ? 'bg-[var(--error)]' : 'bg-[var(--bg-hover)]'}`} />
                <div className={`h-1 flex-1 rounded-sm transition-colors ${passwordStrength === 'medium' || passwordStrength === 'strong' ? 'bg-[var(--warning)]' : 'bg-[var(--bg-hover)]'}`} />
                <div className={`h-1 flex-1 rounded-sm transition-colors ${passwordStrength === 'strong' ? 'bg-[var(--success)]' : 'bg-[var(--bg-hover)]'}`} />
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                {passwordStrength === 'weak' && 'Weak password'}
                {passwordStrength === 'medium' && 'Medium password'}
                {passwordStrength === 'strong' && 'Strong password'}
              </p>
            </div>
          )}

          {/* Confirm Password */}
          <div className="mb-6">
            <label htmlFor="confirm-password" className="block text-sm font-medium mb-2">
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                required
                className="w-full h-12 px-4 pr-12 bg-[var(--bg-secondary)] border border-transparent rounded-lg text-base focus:outline-none focus:border-[var(--accent-primary)] focus:shadow-[var(--shadow-accent)] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 mb-5">
            <button
              type="button"
              onClick={() => goToStep(1)}
              className="h-12 px-6 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--bg-hover)] rounded-lg text-base font-semibold transition-colors"
            >
              ← Back
            </button>
            <button
              type="submit"
              className="flex-1 h-12 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black text-base font-semibold rounded-lg transition-colors"
            >
              Continue →
            </button>
          </div>
        </form>
      )}

      {/* Step 3: Review & Terms */}
      {step === 3 && (
        <form onSubmit={handleFinalSubmit} className={isAnimating ? 'opacity-0' : 'opacity-100 transition-opacity'}>
          {/* Account Preview */}
          <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg p-4 mb-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-[var(--accent-primary)]" />
                <span className="text-[var(--text-secondary)]">Email:</span>
                <span className="text-[var(--text-primary)] font-medium">{email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <UserIcon className="w-4 h-4 text-[var(--accent-primary)]" />
                <span className="text-[var(--text-secondary)]">Username:</span>
                <span className="text-[var(--text-primary)] font-medium">@{username}</span>
              </div>
            </div>
          </div>

          {/* Terms */}
          <div className="flex gap-2 mb-6">
            <input
              type="checkbox"
              id="terms"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded border-2 border-[var(--bg-hover)] bg-transparent checked:bg-[var(--accent-primary)] checked:border-[var(--accent-primary)] cursor-pointer flex-shrink-0"
            />
            <label htmlFor="terms" className="text-sm text-[var(--text-secondary)] leading-relaxed cursor-pointer">
              I agree to the{' '}
              <a href="#" className="text-[var(--accent-primary)] hover:text-[var(--accent-hover)] underline">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="#" className="text-[var(--accent-primary)] hover:text-[var(--accent-hover)] underline">
                Privacy Policy
              </a>
            </label>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 mb-5">
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="h-12 px-6 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--bg-hover)] rounded-lg text-base font-semibold transition-colors"
            >
              ← Back
            </button>
            <button
              type="submit"
              disabled={!acceptTerms || isLoading}
              className="flex-1 h-12 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black text-base font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </button>
          </div>
        </form>
      )}

      {/* Toggle to Sign In */}
      <div className="flex justify-center gap-1.5">
        <span className="text-sm text-[var(--text-secondary)]">
          Already have an account?
        </span>
        <button
          onClick={onToggle}
          className="text-sm font-semibold text-[var(--accent-primary)] hover:text-[var(--accent-hover)] hover:underline transition-colors"
        >
          Sign In
        </button>
      </div>
    </div>
  );
}
