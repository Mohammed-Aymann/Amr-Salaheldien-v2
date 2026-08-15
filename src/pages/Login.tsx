import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authService } from '@/services/auth.service';
import { Dumbbell, Loader2 } from 'lucide-react';

import { useLanguage } from '../contexts/LanguageContext';
import LanguageSwitcher from '../components/shared/LanguageSwitcher';
import SEO from '@/components/shared/SEO';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { t } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { data, error: authError } = await authService.signIn(email, password);

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    // Get user profile to determine redirect
    if (data.user) {
      const { data: profile } = await authService.getProfile(data.user.id);
      if (profile?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setError('');
    const { error: googleError } = await authService.signInWithGoogle();
    if (googleError) {
      setError(googleError.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8 relative bg-[#0a0a0a]">
      <SEO title={t("auth.signin")} description="Log in to your Elite Fitness dashboard." />
      <div className="absolute top-4 right-4 z-50">
        <LanguageSwitcher />
      </div>
      <div className="w-full max-w-md space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="text-center">
          <Dumbbell className="mx-auto h-12 w-12 text-[#d4a853]" />
          <h2 className="mt-6 text-3xl font-black text-white uppercase tracking-tight">
            {t("auth.login.title")}
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            {t("auth.login.subtitle")}
          </p>
        </div>

        <Card className="w-full bg-[#141414] border border-gray-800 text-white shadow-2xl rounded-2xl overflow-hidden">
          <CardContent className="space-y-6 px-8 pt-8">
            <Button 
              type="button" 
              onClick={handleGoogleLogin}
              className="w-full bg-[#1c1c1c] border border-gray-700 hover:bg-gray-800 text-white py-6 flex items-center justify-center gap-3 rounded-lg transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              <span className="font-medium">{t("auth.login.google")}</span>
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-800" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#141414] px-3 text-gray-500">
                  {t("auth.or_email")}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="bg-red-950/50 border border-red-800 text-red-400 text-sm rounded-lg p-3 text-center">
                  {error}
                </div>
              )}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    {t("auth.email")}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-gray-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#d4a853] transition-colors"
                    placeholder="amr@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    {t("auth.password")}
                  </label>
                  <Input 
                    id="password" 
                    type={showPassword ? "text" : "password"} 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-[#0a0a0a] border-gray-800 text-white placeholder-gray-600 focus-visible:ring-1 focus-visible:ring-[#d4a853] focus-visible:border-[#d4a853] h-12 rounded-lg"
                  />
                  <div className="flex justify-end mt-2">
                    <Link to="/forgot-password" className="text-sm text-gray-400 hover:text-[#d4a853] transition-colors">
                      {t("auth.forgot_password")}
                    </Link>
                  </div>
                </div>
              </div>
              
              <button
                type="submit"
                disabled={loading}
                className="w-full relative inline-flex items-center justify-center px-8 py-4 text-lg font-black text-black uppercase tracking-widest overflow-hidden rounded-xl disabled:opacity-50"
              >
                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#d4a853] via-[#e8c87a] to-[#d4a853] bg-[length:200%_auto] animate-gradient" />
                <span className="relative flex items-center justify-center">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : t("auth.signin")}
                </span>
              </button>
            </form>
          </CardContent>

          <CardFooter className="flex flex-col gap-6 pt-2 pb-10 px-8">
            <div className="text-center text-sm">
              <span className="text-gray-400">{t("auth.no_account")}</span>{' '}
              <Link to="/register" className="font-medium text-[#d4a853] hover:text-[#e8c87a] transition-colors">
                {t("auth.signup_now")}
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
