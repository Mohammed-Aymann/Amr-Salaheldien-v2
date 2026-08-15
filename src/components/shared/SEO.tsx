import { useEffect } from 'react';

interface SEOProps {
  title: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
}

export default function SEO({ 
  title, 
  description = "Join Elite Fitness Coaching to transform your life, build muscle, and lose weight with personalized plans.", 
  keywords = "fitness, coaching, gym, workout, diet, weight loss, muscle building, personal trainer", 
  ogImage = "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1200&auto=format&fit=crop"
}: SEOProps) {
  useEffect(() => {
    // Update Title
    const baseTitle = 'Elite Fitness Coaching';
    const fullTitle = title === baseTitle ? title : `${title} | ${baseTitle}`;
    document.title = fullTitle;

    // Helper to update or create meta tags
    const setMetaTag = (attr: string, key: string, content: string) => {
      let element = document.querySelector(`meta[${attr}="${key}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, key);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    // Set standard meta tags
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'keywords', keywords);

    // Set Open Graph tags
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:image', ogImage);

    // Set Twitter Card tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', ogImage);
    
  }, [title, description, keywords, ogImage]);

  return null;
}
