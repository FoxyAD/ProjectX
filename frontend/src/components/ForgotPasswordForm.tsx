'use client';
import { useState } from 'react';
import { ArrowLeft, Mail } from 'lucide-react';

interface ForgotPasswordFormProps {
  onBack: () => void;
}

export function ForgotPasswordForm({ onBack }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // DISABLED: Backend endpoint not implemented
      // Password reset functionality requires:
      // - Email service configuration
      // - Reset token generation
      // - Secure token validation
      // - Password update flow
      
      await new Promise(resolve => setTimeout(resolve, 500));
      setError('Password reset feature is currently unavailable. Please contact support for assistance.');
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Failed to send reset email');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div>
        {/* Header */}
        <div className="mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-6">
            <Mail className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-3xl font-bold mb-2">Check Your Email</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            We've sent a password reset link to <strong className="text-[var(--text-primary)]">{email}</strong>
          </p>
        </div>

        {/* Info */}
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg p-4 mb-6">
          <p className="text-sm text-[var(--text-secondary)]">
            Didn't receive the email? Check your spam folder or{' '}
            <button
              onClick={() => setSuccess(false)}
              className="text-[var(--accent-primary)] hover:underline"
            >
              try again
            </button>
          </p>
        </div>

        {/* Back Button */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Sign In
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-dark)] rounded-xl flex items-center justify-center mb-6">
          <Mail className="w-6 h-6 text-black" />
        </div>
        <h2 className="text-3xl font-bold mb-2">Forgot Password?</h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Enter your email and we'll send you a link to reset your password
        </p>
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

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Email Input */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-2">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="testuser@example.com"
            required
            disabled={isLoading}
            className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)] transition-colors placeholder:text-[var(--text-tertiary)] disabled:opacity-50"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Sending...' : 'Send Reset Link'}
        </button>

        {/* Back to Sign In */}
        <button
          type="button"
          onClick={onBack}
          className="flex items-center justify-center gap-2 w-full text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Sign In
        </button>
      </form>
    </div>
  );
}
