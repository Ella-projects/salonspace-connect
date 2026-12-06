
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

const Footer = () => {
  const isMobile = useIsMobile();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-primary text-primary-foreground overflow-hidden">
      {/* CTA Section */}
      <div className="container mx-auto px-4 sm:px-6 py-12 sm:py-16 md:py-20">
        <div className="max-w-6xl mx-auto">
          <div className="border border-white/10 rounded-xl sm:rounded-2xl p-8 sm:p-10 md:p-16 text-center relative overflow-hidden">
            
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-medium mb-5 sm:mb-6 relative z-10">
              Have a chair to fill, or need one?
            </h2>
            <p className="text-base sm:text-lg text-primary-foreground/80 max-w-2xl mx-auto mb-8 sm:mb-10 relative z-10">
              Create an account as a salon owner or a hairdresser
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 relative z-10">
              <Link to="/auth/signup">
                <Button size={isMobile ? "default" : "lg"} className="bg-white text-primary hover:bg-white/90 w-full sm:w-auto min-w-[160px]">
                  Create account
                </Button>
              </Link>
              <Link to="/contact">
                <Button size={isMobile ? "default" : "lg"} variant="ghost" className="text-white border border-white/20 hover:bg-white/10 w-full sm:w-auto min-w-[160px]">
                  Common questions
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Footer */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 md:gap-12">
            <div className="lg:col-span-1">
              <Link to="/" className="inline-block mb-5 sm:mb-6">
                <span className="text-xl font-display font-medium tracking-tighter">
                  Beauty Connect
                </span>
              </Link>
              <p className="text-sm sm:text-base text-primary-foreground/70 mb-6">
                Salon chairs to rent by the day
              </p>
            </div>
            
            <div>
              <h3 className="text-base sm:text-lg font-medium mb-4 sm:mb-5">For hairdressers</h3>
              <ul className="space-y-3">
                <li><Link to="/search" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Find a space</Link></li>
                <li><a href="/#how-it-works" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">How it works</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-base sm:text-lg font-medium mb-4 sm:mb-5">For salon owners</h3>
              <ul className="space-y-3">
                <li><Link to="/list-salon" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">List your space</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-base sm:text-lg font-medium mb-4 sm:mb-5">Company</h3>
              <ul className="space-y-3">
                <li><Link to="/about-us" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">About us</Link></li>
                <li><Link to="/contact" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Common questions</Link></li>
              </ul>
            </div>
            
            {/* Sitemap Column */}
            <div>
              <h3 className="text-base sm:text-lg font-medium mb-4 sm:mb-5">Sitemap</h3>
              <ul className="space-y-3">
                <li><Link to="/sitemap" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Full sitemap</Link></li>
                <li><Link to="/search" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Search</Link></li>
                <li><Link to="/auth/login" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Login</Link></li>
                <li><Link to="/auth/signup" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Sign up</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center">
            <p className="text-xs sm:text-sm text-primary-foreground/70 mb-4 sm:mb-0">
              © {currentYear} Beauty Connect. All rights reserved.
            </p>
            <div className="flex gap-6 text-xs sm:text-sm">
              <Link to="/privacy" className="text-primary-foreground/70 hover:text-white transition-colors">Privacy</Link>
              <Link to="/terms" className="text-primary-foreground/70 hover:text-white transition-colors">Terms</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
