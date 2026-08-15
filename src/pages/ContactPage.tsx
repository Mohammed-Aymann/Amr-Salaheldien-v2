import Contact from '../sections/Contact';
import SEO from '@/components/shared/SEO';

const ContactPage = () => {
  return (
    <div className="min-h-screen pt-24">
      <SEO title="Contact Us" description="Get in touch with Elite Fitness Coaching for inquiries, support, or custom programs." />
      <Contact />
    </div>
  );
};

export default ContactPage;
