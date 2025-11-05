import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { authAPI } from '../api/client';
import { useAuthStore } from '../store/auth';

// Constants
const PASSWORD_MIN_LENGTH = 8;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const VALIDATION_MESSAGES = {
  REQUIRED_FIELDS: 'All fields are required',
  INVALID_EMAIL: 'Please enter a valid email address',
  SHORT_PASSWORD: `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
  SIGNUP_FAILED: 'Signup failed',
};

const INPUT_CLASSES =
  'w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition';

export function SignupPage() {
  // State Management
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');

  // Router & Store
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  // Mutation
  const signupMutation = useMutation({
    mutationFn: () => authAPI.signup(formData.name, formData.email, formData.password),
    onSuccess: (data) => {
      login(data.token, data.user);
      navigate('/dashboard');
    },
    onError: (err: any) => {
      const errorMessage = err.response?.data?.error?.message || VALIDATION_MESSAGES.SIGNUP_FAILED;
      setError(errorMessage);
    },
  });

  // Input Handler
  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  // Validation
  const validateForm = (): boolean => {
    const { name, email, password } = formData;

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError(VALIDATION_MESSAGES.REQUIRED_FIELDS);
      return false;
    }

    if (!EMAIL_REGEX.test(email)) {
      setError(VALIDATION_MESSAGES.INVALID_EMAIL);
      return false;
    }

    if (password.length < PASSWORD_MIN_LENGTH) {
      setError(VALIDATION_MESSAGES.SHORT_PASSWORD);
      return false;
    }

    return true;
  };

  // Form Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    signupMutation.mutate();
  };

  const isLoading = signupMutation.isPending;

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        {/* Header */}
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-900">Create Account</h1>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm"
          >
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          {/* Name Field */}
          <div className="mb-5">
            <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className={INPUT_CLASSES}
              placeholder="John Doe"
              aria-label="Full Name"
              disabled={isLoading}
            />
          </div>

          {/* Email Field */}
          <div className="mb-5">
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className={INPUT_CLASSES}
              placeholder="you@example.com"
              aria-label="Email Address"
              disabled={isLoading}
            />
          </div>

          {/* Password Field */}
          <div className="mb-6">
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              className={INPUT_CLASSES}
              placeholder="••••••••"
              aria-label="Password"
              disabled={isLoading}
            />
            <p className="text-xs text-gray-500 mt-2">
              Minimum {PASSWORD_MIN_LENGTH} characters required
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition duration-200"
            aria-busy={isLoading}
          >
            {isLoading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-gray-600 text-sm mt-6">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-blue-600 hover:text-blue-700 hover:underline font-semibold transition"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}