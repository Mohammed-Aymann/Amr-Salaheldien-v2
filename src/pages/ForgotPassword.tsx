import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authService } from '@/services/auth.service';
import { Dumbbell, Loader2, ArrowLeft, MailCheck } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageSwitcher from '@/components/shared/LanguageSwitcher';
import SEO from '@/components/shared/SEO';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const { t, dir } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error: resetError } = await authService.requestPasswordReset(email);

    if (resetError) {
      setError(resetError.message);
    } else {
      setSuccess(true);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4 relative overflow-hidden text-left rtl:text-right" dir="auto">
      <SEO title={t("auth.forgot_password") || "Reset Password"} />
      {/* Background Effects */}
      <div className="absolute inset-0 z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-[#d4a853]/10 rounded-full blur-[120px]" />
        <div className="absolute top-[60%] -right-[10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[100px]" />
      </div>

      <div className="absolute top-4 right-4 z-50">
        <LanguageSwitcher />
      </div>

      <div className="w-full max-w-md z-10">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#d4a853] to-yellow-700 text-black mb-6 hover:scale-105 transition-transform shadow-lg shadow-[#d4a853]/20">
            <Dumbbell className="w-8 h-8" />
          </Link>
          <h1 className="text-3xl font-black text-white tracking-tight mb-2 uppercase">{t("auth.forgot_password") || "Reset Password"}</h1>
          <p className="text-gray-400">
            {t("auth.forgot_desc") || "Enter your email to receive a password reset link."}
          </p>
        </div>

        <Card className="bg-[#141414]/80 backdrop-blur-xl border-white/5 shadow-2xl">
          {success ? (
            <CardContent className="pt-6 space-y-6 text-center">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <MailCheck className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="text-xl font-bold text-white">Check Your Email</h2>
              <p className="text-gray-400">
                We have sent a password reset link to <strong className="text-white">{email}</strong>.
              </p>
              <Button
                asChild
                className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10"
              >
                <Link to="/login">
                  {t("auth.back_login") || "Back to Login"}
                </Link>
              </Button>
            </CardContent>
          ) : (
            <form onSubmit={handleSubmit}>
              <CardContent className="pt-6 space-y-4">
                {error && (
                  <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                    {error}
                  </div>
                )}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300" htmlFor="email">
                    {t("auth.email")}
                  </label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-[#0a0a0a] border-white/10 text-white focus-visible:ring-[#d4a853]"
                    required
                    placeholder="john@example.com"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex-col gap-4">
                <Button 
                  className="w-full bg-[#d4a853] hover:bg-[#e8c87a] text-black font-bold text-base h-12" 
                  type="submit"
                  disabled={loading}
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (t("auth.send_reset") || "Send Reset Link")}
                </Button>
                
                <Link to="/login" className="text-sm text-gray-400 hover:text-[#d4a853] transition-colors flex items-center gap-2">
                  <ArrowLeft className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
                  {t("auth.back_login") || "Back to Login"}
                </Link>
              </CardFooter>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
