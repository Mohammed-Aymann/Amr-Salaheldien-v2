import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authService } from '@/services/auth.service';
import { Dumbbell, Loader2, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageSwitcher from '@/components/shared/LanguageSwitcher';
import SEO from '@/components/shared/SEO';

export default function UpdatePassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  
  const { t } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError(t("auth.password_mismatch") || "Passwords do not match");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    setError('');

    const { error: updateError } = await authService.updatePassword(password);

    if (updateError) {
      setError(updateError.message);
    } else {
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 2000);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4 relative overflow-hidden text-left rtl:text-right" dir="auto">
      <SEO title={t("auth.update_password") || "Update Password"} />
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
          <h1 className="text-3xl font-black text-white tracking-tight mb-2 uppercase">{t("auth.update_password") || "Update Password"}</h1>
          <p className="text-gray-400">
            {t("auth.update_password_desc") || "Please enter your new password below."}
          </p>
        </div>

        <Card className="bg-[#141414]/80 backdrop-blur-xl border-white/5 shadow-2xl">
          {success ? (
            <CardContent className="pt-6 space-y-6 text-center">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="text-xl font-bold text-white">Success!</h2>
              <p className="text-gray-400">
                Your password has been updated. Redirecting to dashboard...
              </p>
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
                  <label className="text-sm font-medium text-gray-300" htmlFor="password">
                    {t("auth.new_password") || "New Password"}
                  </label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-[#0a0a0a] border-white/10 text-white focus-visible:ring-[#d4a853]"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300" htmlFor="confirm_password">
                    {t("auth.confirm_password") || "Confirm Password"}
                  </label>
                  <Input
                    id="confirm_password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-[#0a0a0a] border-white/10 text-white focus-visible:ring-[#d4a853]"
                    required
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full bg-[#d4a853] hover:bg-[#e8c87a] text-black font-bold text-base h-12" 
                  type="submit"
                  disabled={loading}
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (t("auth.save_password") || "Save Password")}
                </Button>
              </CardFooter>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
