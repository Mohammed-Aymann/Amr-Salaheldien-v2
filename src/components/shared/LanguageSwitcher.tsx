import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ar' : 'en');
  };

  return (
    <Button 
      variant="ghost" 
      size="sm" 
      onClick={toggleLanguage}
      className="flex items-center gap-2 text-gray-300 hover:text-white hover:bg-white/10"
    >
      <Globe className="w-4 h-4" />
      <span className="font-medium text-sm">
        {language === 'en' ? 'عربي' : 'EN'}
      </span>
    </Button>
  );
}
