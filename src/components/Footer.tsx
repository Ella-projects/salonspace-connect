
import Button from './Button';
import { ArrowRight, Instagram, Twitter, Facebook, Linkedin, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground overflow-hidden">
      {/* CTA Section */}
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="glass-dark rounded-2xl p-10 md:p-16 text-center relative overflow-hidden">
            {/* Background grain */}
            <div className="absolute inset-0 bg-grain opacity-10 mix-blend-overlay"></div>
            
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-6 relative z-10">
              Ready to Transform Your Salon Experience?
            </h2>
            <p className="text-lg text-primary-foreground/80 max-w-2xl mx-auto mb-10 relative z-10">
              Join thousands of salon professionals already using SalonSpace to connect, collaborate, and grow their businesses
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 relative z-10">
              <Link to="/auth/signup">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 w-full sm:w-auto">
                  Get Started
                </Button>
              </Link>
              <Link to="/auth/login">
                <Button size="lg" variant="ghost" className="text-white border border-white/20 hover:bg-white/10 w-full sm:w-auto">
                  Contact Sales <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Footer */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div>
              <Link to="/" className="inline-block mb-6">
                <span className="text-xl font-display font-semibold tracking-tighter">
                  SalonSpace
                </span>
              </Link>
              <p className="text-primary-foreground/70 mb-6">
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
              <h3 className="text-lg font-semibold mb-4">For Hairdressers</h3>
              <ul className="space-y-3">
                <li><a href="#" className="text-primary-foreground/70 hover:text-white transition-colors">Find a Space</a></li>
                <li><a href="#" className="text-primary-foreground/70 hover:text-white transition-colors">How It Works</a></li>
                <li><a href="#" className="text-primary-foreground/70 hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="text-primary-foreground/70 hover:text-white transition-colors">Resources</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">For Salon Owners</h3>
              <ul className="space-y-3">
                <li><a href="#" className="text-primary-foreground/70 hover:text-white transition-colors">List Your Space</a></li>
                <li><a href="#" className="text-primary-foreground/70 hover:text-white transition-colors">Success Stories</a></li>
                <li><a href="#" className="text-primary-foreground/70 hover:text-white transition-colors">Partner Program</a></li>
                <li><a href="#" className="text-primary-foreground/70 hover:text-white transition-colors">Business Tools</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Company</h3>
              <ul className="space-y-3">
                <li><a href="#" className="text-primary-foreground/70 hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="text-primary-foreground/70 hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="text-primary-foreground/70 hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="text-primary-foreground/70 hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-16 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center">
            <p className="text-primary-foreground/70 text-sm mb-4 md:mb-0">
              © {new Date().getFullYear()} SalonSpace. All rights reserved.
            </p>
            <div className="flex space-x-6">
              <a href="#" className="text-primary-foreground/70 hover:text-white transition-colors text-sm">Privacy Policy</a>
              <a href="#" className="text-primary-foreground/70 hover:text-white transition-colors text-sm">Terms of Service</a>
              <a href="#" className="text-primary-foreground/70 hover:text-white transition-colors text-sm">Cookies</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
