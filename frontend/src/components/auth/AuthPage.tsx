import React, { useState } from 'react';
import { Mail, ArrowRight, ShieldCheck, Zap, UserPlus, LogIn, User, Lock, Eye, EyeOff } from 'lucide-react';
import { UserProfile } from '../../types';
import { signupUser, loginWithEmail, loginWithProvider, loginDemoUser } from '../../services/api';
import { BoxReveal, Input as AnimatedInput, BottomGradient } from '@/components/ui/modern-animated-sign-in';

interface AuthPageProps {
  initialMode?: 'SIGNUP' | 'LOGIN';
  onAuthSuccess: (user: UserProfile, isNewUser: boolean) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'SIGNUP',
  onAuthSuccess
}) => {
  const [mode, setMode] = useState<'SIGNUP' | 'LOGIN'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [providerView, setProviderView] = useState<'NONE' | 'GOOGLE' | 'APPLE'>('NONE');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const rawInput = email.trim();
    if (!rawInput) {
      setError('Please enter a username or email address.');
      setLoading(false);
      return;
    }

    const normalizedEmail = rawInput.includes('@')
      ? rawInput
      : `${rawInput.toLowerCase().replace(/\s+/g, '')}@evoyage.ai`;

    const displayName = name.trim() || (rawInput.includes('@') ? rawInput.split('@')[0] : rawInput);

    try {
      if (mode === 'SIGNUP') {
        const user = await signupUser(displayName, normalizedEmail, password || 'password123');
        localStorage.setItem('evoyage_registered_user', JSON.stringify(user));
        localStorage.setItem('evoyage_has_visited', 'true');
        onAuthSuccess(user, true); // isNewUser = true -> will take to Vehicle setup!
      } else {
        const user = await loginWithEmail(normalizedEmail, password || 'password123');
        localStorage.setItem('evoyage_registered_user', JSON.stringify(user));
        localStorage.setItem('evoyage_has_visited', 'true');
        onAuthSuccess(user, false);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication error. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleProviderAuth = async (provider: 'GOOGLE' | 'APPLE' | 'DEMO') => {
    setLoading(true);
    setError(null);
    try {
      const user = provider === 'DEMO' ? await loginDemoUser() : await loginWithProvider(provider);
      localStorage.setItem('evoyage_registered_user', JSON.stringify(user));
      localStorage.setItem('evoyage_has_visited', 'true');
      const isNew = mode === 'SIGNUP';
      onAuthSuccess(user, isNew);
    } catch (err: any) {
      setError(err.message || 'Third-party authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E6F2DD] py-8 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center">
      
      {/* Landing Page Brand Header */}
      <div className="w-full max-w-7xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-[#659287] flex items-center justify-center text-white shadow-sm">
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold tracking-tight text-[#1F2925]">
                EVoyage <span className="text-[#659287] text-xs font-black tracking-wider uppercase">AI</span>
              </h1>
              <span className="text-[10px] bg-white text-[#659287] font-bold px-2 py-0.5 rounded-full border border-[#B1D3B9]">
                Corridor Navigation System
              </span>
            </div>
            <p className="text-xs text-[#6B7E76] font-medium">
              Autonomous Multi-EV Highway Routing & Smart Reservation Platform
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-Box Container (Box 3 on Left, Box 2 on Right) */}
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Column: Big Picture EV Network Artwork */}
        <div className="lg:col-span-7 flex flex-col justify-center items-center">
          <div className="w-full flex items-center justify-center py-2 px-1">
            <img
              src="/ev-world-map.png"
              alt="EV Clean Energy Highway Network"
              className="w-full max-w-xl lg:max-w-2xl xl:max-w-3xl h-auto max-h-[560px] lg:max-h-[620px] object-contain drop-shadow-sm select-none"
            />
          </div>
        </div>

        {/* BOX 2: Login and Sign-Up UI Card (Right, 5 columns) */}
        <div className="lg:col-span-5 flex flex-col justify-center">
          <div className="w-full bg-white border border-[#B1D3B9] rounded-3xl shadow-xl p-6 sm:p-7 space-y-4">
        
        {/* Brand Header */}
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#659287]/15 text-[#659287] mb-1">
            <Zap className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#1F2925]">EVoyage AI</h1>
          <p className="text-xs text-[#6B7E76] font-medium">
            Intelligent journeys for electric mobility
          </p>
        </div>

        {/* Mode Selector Tabs (Sign Up vs Sign In) */}
        <div className="flex bg-[#E6F2DD]/60 p-1 rounded-xl border border-[#B1D3B9]">
          <button
            type="button"
            onClick={() => {
              setMode('SIGNUP');
              setError(null);
              setProviderView('NONE');
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center space-x-1.5 transition-all ${
              mode === 'SIGNUP'
                ? 'bg-[#659287] text-white shadow-xs'
                : 'text-[#2D3A35] hover:text-[#659287]'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Sign Up (New User)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('LOGIN');
              setError(null);
              setProviderView('NONE');
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center space-x-1.5 transition-all ${
              mode === 'LOGIN'
                ? 'bg-[#659287] text-white shadow-xs'
                : 'text-[#2D3A35] hover:text-[#659287]'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In (Returning)</span>
          </button>
        </div>

        {/* Title & Explanatory Subtitle */}
        <div className="text-center space-y-0.5">
          <h2 className="text-sm font-bold text-[#1F2925]">
            {mode === 'SIGNUP' ? 'Create your EVoyage Account' : 'Welcome back'}
          </h2>
          <p className="text-[11px] text-[#6B7E76]">
            {mode === 'SIGNUP'
              ? 'First time here? Sign up to register and set up your EV profile.'
              : 'Sign in to access your saved EV journey & charger reservations.'}
          </p>
        </div>

        {error && (
          <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl text-center">
            {error}
          </div>
        )}

        {/* Provider Sandbox Views */}
        {providerView === 'GOOGLE' ? (
          <div className="space-y-4 text-center p-4 bg-gray-50 border border-[#B1D3B9] rounded-xl">
            <div className="w-9 h-9 rounded-full bg-white shadow-xs flex items-center justify-center mx-auto text-base font-bold text-blue-600">
              G
            </div>
            <h3 className="text-xs font-semibold text-[#1F2925]">Continue with Google</h3>
            <p className="text-[11px] text-[#6B7E76]">Fast sign-in with your Google account</p>
            <div className="flex space-x-2 pt-1">
              <button
                type="button"
                onClick={() => setProviderView('NONE')}
                className="w-1/3 py-2 text-xs text-[#6B7E76] bg-white border border-gray-200 rounded-lg hover:bg-gray-100"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => handleProviderAuth('GOOGLE')}
                disabled={loading}
                className="w-2/3 py-2 text-xs font-semibold text-white bg-[#659287] hover:bg-[#52796F] rounded-lg"
              >
                {loading ? 'Authenticating...' : 'Confirm Google Sign-In'}
              </button>
            </div>
          </div>
        ) : providerView === 'APPLE' ? (
          <div className="space-y-4 text-center p-4 bg-gray-50 border border-[#B1D3B9] rounded-xl">
            <div className="w-9 h-9 rounded-full bg-black text-white shadow-xs flex items-center justify-center mx-auto text-base font-bold">
              
            </div>
            <h3 className="text-xs font-semibold text-[#1F2925]">Continue with Apple</h3>
            <p className="text-[11px] text-[#6B7E76]">Fast sign-in with your Apple ID</p>
            <div className="flex space-x-2 pt-1">
              <button
                type="button"
                onClick={() => setProviderView('NONE')}
                className="w-1/3 py-2 text-xs text-[#6B7E76] bg-white border border-gray-200 rounded-lg hover:bg-gray-100"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => handleProviderAuth('APPLE')}
                disabled={loading}
                className="w-2/3 py-2 text-xs font-semibold text-white bg-[#1F2925] hover:bg-black rounded-lg"
              >
                {loading ? 'Authenticating...' : 'Confirm Apple Sign-In'}
              </button>
            </div>
          </div>
        ) : (
          /* Email / Password Form */
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'SIGNUP' && (
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#2D3A35] flex items-center space-x-1">
                  <User className="w-3 h-3 text-[#659287]" />
                  <span>Full Name</span>
                </label>
                <AnimatedInput
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={mode === 'SIGNUP'}
                  placeholder="e.g. Aarav Sharma"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#2D3A35] flex items-center space-x-1">
                <Mail className="w-3 h-3 text-[#659287]" />
                <span>Username or Email Address</span>
              </label>
              <AnimatedInput
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="e.g. driver or user@evoyage.ai"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[11px] font-semibold text-[#2D3A35] flex items-center space-x-1">
                  <Lock className="w-3 h-3 text-[#659287]" />
                  <span>Password</span>
                </label>
                {mode === 'LOGIN' && (
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('driver@evoyage.ai');
                      setPassword('demo1234');
                    }}
                    className="text-[10px] text-[#659287] hover:underline font-semibold"
                  >
                    Auto-fill demo credentials
                  </button>
                )}
              </div>
              <div className="relative">
                <AnimatedInput
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#8FA59B] hover:text-[#659287]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Primary Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="relative group/btn w-full py-2.5 mt-2 text-xs font-bold text-white bg-[#659287] hover:bg-[#52796F] rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-1.5 overflow-hidden"
            >
              <span>{loading ? 'Processing...' : mode === 'SIGNUP' ? 'Create Account & Add Vehicle' : 'Sign In to EVoyage'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
              <BottomGradient />
            </button>

            {/* Switch Mode Link */}
            <div className="text-center pt-1">
              {mode === 'SIGNUP' ? (
                <p className="text-[11px] text-[#6B7E76]">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('LOGIN');
                      setError(null);
                    }}
                    className="text-[#659287] font-semibold hover:underline"
                  >
                    Sign in here
                  </button>
                </p>
              ) : (
                <p className="text-[11px] text-[#6B7E76]">
                  First time visiting?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('SIGNUP');
                      setError(null);
                    }}
                    className="text-[#659287] font-semibold hover:underline"
                  >
                    Sign up now
                  </button>
                </p>
              )}
            </div>

            {/* Divider */}
            <div className="relative my-3">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E6F2DD]"></div>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-white px-2 text-[#6B7E76] font-semibold">Or continue with</span>
              </div>
            </div>

            {/* Google / Apple Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setProviderView('GOOGLE')}
                className="py-2 px-3 bg-white border border-[#B1D3B9] hover:bg-gray-50 rounded-xl text-xs font-medium text-[#2D3A35] flex items-center justify-center space-x-1.5 shadow-2xs"
              >
                <span className="font-bold text-blue-600">G</span>
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={() => setProviderView('APPLE')}
                className="py-2 px-3 bg-white border border-[#B1D3B9] hover:bg-gray-50 rounded-xl text-xs font-medium text-[#2D3A35] flex items-center justify-center space-x-1.5 shadow-2xs"
              >
                <span className="font-bold"></span>
                <span>Apple</span>
              </button>
            </div>

            {/* Instant Demo Quick Access */}
            <button
              type="button"
              onClick={() => handleProviderAuth('DEMO')}
              disabled={loading}
              className="relative group/btn w-full mt-2 py-2 px-3 bg-[#E6F2DD] hover:bg-[#B1D3B9]/50 border border-[#B1D3B9] text-[#2D3A35] rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors overflow-hidden"
            >
              <Zap className="w-3.5 h-3.5 text-[#659287]" />
              <span>1-Click Quick Demo Driver</span>
              <BottomGradient />
            </button>
          </form>
        )}

        {/* Security Subtext */}
        <div className="flex items-center justify-center space-x-1.5 text-[10px] text-[#6B7E76] pt-1 border-t border-[#E6F2DD]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#659287]" />
          <span>Zero-friction EV onboarding • Encrypted session</span>
        </div>

          </div>
        </div>

      </div>
    </div>
  );
};
