import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authService } from '@/services/auth.service';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageSwitcher from '@/components/shared/LanguageSwitcher';
import SEO from '@/components/shared/SEO';

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { t } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError(t('auth.passwords_mismatch'));
      return;
    }
    setLoading(true);
    setError('');

    // 1. Create the account
    const { error: signUpError } = await authService.signUp(email, password, name);

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    // 2. Auto-login immediately after signup
    const { data, error: signInError } = await authService.signIn(email, password);

    if (signInError) {
      // Account created but auto-login failed, send to login page
      navigate('/login');
      setLoading(false);
      return;
    }

    // 3. Redirect based on role
    if (data.user) {
      const { data: profile } = await authService.getProfile(data.user.id);
      if (profile?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/onboarding');
      }
    } else {
      navigate('/onboarding');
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
    <div className="min-h-screen pt-24 pb-12 flex items-center justify-center px-4 bg-[#0a0a0a] relative">
      <SEO title={t("auth.register.title")} description={t("auth.register.subtitle")} />
      <div className="absolute top-4 right-4 z-50">
        <LanguageSwitcher />
      </div>
      <Card className="w-full max-w-md bg-[#141414] border border-gray-800 text-white shadow-2xl rounded-2xl overflow-hidden">
        <CardHeader className="space-y-3 text-center pt-10 pb-6">
          <CardTitle className="text-3xl font-bold tracking-tight text-white">
            {t('auth.register.title')}
          </CardTitle>
          <CardDescription className="text-gray-400 text-sm">
            {t('auth.register.subtitle')}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6 px-8">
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
            <span className="font-medium">{t('auth.register.google')}</span>
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[#141414] px-3 text-gray-500">
                {t('auth.or_email')}
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-950/50 border border-red-800 text-red-400 text-sm rounded-lg p-3 text-center">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-300 text-sm font-medium">{t('auth.register.name')}</Label>
              <Input 
                id="name" 
                type="text" 
                placeholder="John Doe" 
                required 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-[#0a0a0a] border-gray-800 text-white placeholder-gray-600 focus-visible:ring-1 focus-visible:ring-[#d4a853] focus-visible:border-[#d4a853] h-12 rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-300 text-sm font-medium">{t('auth.email')}</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="m@example.com" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-[#0a0a0a] border-gray-800 text-white placeholder-gray-600 focus-visible:ring-1 focus-visible:ring-[#d4a853] focus-visible:border-[#d4a853] h-12 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300 text-sm font-medium">{t('auth.password')}</Label>
                <Input 
                  id="password" 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-[#0a0a0a] border-gray-800 text-white placeholder-gray-600 focus-visible:ring-1 focus-visible:ring-[#d4a853] focus-visible:border-[#d4a853] h-12 rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-gray-300 text-sm font-medium">{t('auth.register.confirm')}</Label>
                <Input 
                  id="confirmPassword" 
                  type="password" 
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="bg-[#0a0a0a] border-gray-800 text-white placeholder-gray-600 focus-visible:ring-1 focus-visible:ring-[#d4a853] focus-visible:border-[#d4a853] h-12 rounded-lg"
                />
              </div>
            </div>
            
            <Button type="submit" disabled={loading} className="w-full bg-[#d4a853] text-black hover:bg-[#e8c87a] h-12 font-bold text-md rounded-lg transition-all mt-6">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('auth.register.btn')}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col gap-6 pt-2 pb-10 px-8">
          <div className="text-sm text-gray-400 text-center w-full">
            {t('auth.register.has_account')}{' '}
            <Link to="/login" className="text-[#d4a853] hover:text-[#e8c87a] font-semibold transition-colors">
              {t('auth.register.login')}
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
