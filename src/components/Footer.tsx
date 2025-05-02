
import { ArrowRight, Instagram, Twitter, Facebook, Linkedin, Mail } from 'lucide-react';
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
          <div className="glass-dark rounded-xl sm:rounded-2xl p-8 sm:p-10 md:p-16 text-center relative overflow-hidden">
            {/* Background grain */}
            <div className="absolute inset-0 bg-grain opacity-10 mix-blend-overlay"></div>
            
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold mb-5 sm:mb-6 relative z-10">
              Ready to Transform Your Salon Experience?
            </h2>
            <p className="text-base sm:text-lg text-primary-foreground/80 max-w-2xl mx-auto mb-8 sm:mb-10 relative z-10">
              Join thousands of salon professionals already using Beauty Connect to connect, collaborate, and grow their businesses
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 relative z-10">
              <Link to="/auth/signup">
                <Button size={isMobile ? "default" : "lg"} className="bg-white text-primary hover:bg-white/90 w-full sm:w-auto min-w-[160px]">
                  Get Started
                </Button>
              </Link>
              <Link to="/contact">
                <Button size={isMobile ? "default" : "lg"} variant="ghost" className="text-white border border-white/20 hover:bg-white/10 w-full sm:w-auto min-w-[160px]">
                  Contact Sales <ArrowRight className="ml-2 h-4 w-4" />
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
                <span className="text-xl font-display font-semibold tracking-tighter">
                  Beauty Connect
                </span>
              </Link>
              <p className="text-sm sm:text-base text-primary-foreground/70 mb-6">
                Connecting salon owners with hairdressers for the perfect workspace solution.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-primary-foreground/70 hover:text-white transition-colors" aria-label="Instagram">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="#" className="text-primary-foreground/70 hover:text-white transition-colors" aria-label="Twitter">
                  <Twitter className="h-5 w-5" />
                </a>
                <a href="#" className="text-primary-foreground/70 hover:text-white transition-colors" aria-label="Facebook">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="#" className="text-primary-foreground/70 hover:text-white transition-colors" aria-label="LinkedIn">
                  <Linkedin className="h-5 w-5" />
                </a>
              </div>
            </div>
            
            <div>
              <h3 className="text-base sm:text-lg font-semibold mb-4 sm:mb-5">For Hairdressers</h3>
              <ul className="space-y-3">
                <li><Link to="/search" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Find a Space</Link></li>
                <li><a href="#how-it-works" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">How It Works</a></li>
                <li><a href="#" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Resources</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-base sm:text-lg font-semibold mb-4 sm:mb-5">For Salon Owners</h3>
              <ul className="space-y-3">
                <li><Link to="/list-salon" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">List Your Space</Link></li>
                <li><a href="#testimonials" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Success Stories</a></li>
                <li><a href="#" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Partner Program</a></li>
                <li><a href="#" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Business Tools</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-base sm:text-lg font-semibold mb-4 sm:mb-5">Company</h3>
              <ul className="space-y-3">
                <li><Link to="/about-us" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">About Us</Link></li>
                <li><Link to="/contact" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Contact</Link></li>
                <li><a href="#" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Careers</a></li>
              </ul>
            </div>
            
            {/* Sitemap Column */}
            <div>
              <h3 className="text-base sm:text-lg font-semibold mb-4 sm:mb-5">Sitemap</h3>
              <ul className="space-y-3">
                <li><Link to="/sitemap" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Full Sitemap</Link></li>
                <li><Link to="/search" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Search</Link></li>
                <li><Link to="/auth/login" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Login</Link></li>
                <li><Link to="/auth/signup" className="text-sm text-primary-foreground/70 hover:text-white transition-colors">Sign Up</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center">
            <p className="text-xs sm:text-sm text-primary-foreground/70 mb-4 sm:mb-0">
              © {currentYear} Beauty Connect. All rights reserved.
            </p>
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-6 items-center">
              <Link to="/privacy" className="text-xs sm:text-sm text-primary-foreground/70 hover:text-white transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="text-xs sm:text-sm text-primary-foreground/70 hover:text-white transition-colors">Terms of Service</Link>
              <Link to="/cookies" className="text-xs sm:text-sm text-primary-foreground/70 hover:text-white transition-colors">Cookies</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
