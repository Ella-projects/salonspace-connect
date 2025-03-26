
import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import Button from './Button';
import { useIsMobile } from '@/hooks/use-mobile';
import { Link, useNavigate } from 'react-router-dom';

const NavBar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  // Handle scroll for navbar transparency effect
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLoginClick = () => {
    navigate('/auth/login');
    setIsMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out ${
        isScrolled ? 'glass shadow-soft py-3' : 'bg-transparent py-4'
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 md:px-8 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2">
          <span className="text-xl font-display font-semibold tracking-tighter">
            SalonSpace
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6 lg:space-x-8">
          <a href="#how-it-works" className="text-sm font-medium hover:text-accent transition-colors">
            How It Works
          </a>
          <a href="#features" className="text-sm font-medium hover:text-accent transition-colors">
            Features
          </a>
          <a href="#testimonials" className="text-sm font-medium hover:text-accent transition-colors">
            Testimonials
          </a>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={handleLoginClick}>
              Log In
            </Button>
            <Link to="/auth/signup">
              <Button size="sm" className="bg-accent text-white hover:bg-accent/90">
                Sign Up
              </Button>
            </Link>
          </div>
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden focus:outline-none"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="absolute top-full left-0 right-0 glass shadow-soft p-4 sm:p-6 md:hidden animate-fade-in">
            <nav className="flex flex-col space-y-4">
              <a
                href="#how-it-works"
                className="text-base font-medium hover:text-accent transition-colors py-2 px-3 rounded-md hover:bg-accent/5"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                How It Works
              </a>
              <a
                href="#features"
                className="text-base font-medium hover:text-accent transition-colors py-2 px-3 rounded-md hover:bg-accent/5"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Features
              </a>
              <a
                href="#testimonials"
                className="text-base font-medium hover:text-accent transition-colors py-2 px-3 rounded-md hover:bg-accent/5"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Testimonials
              </a>
              <div className="pt-4 flex flex-col space-y-3">
                <Button variant="ghost" className="w-full justify-center" onClick={handleLoginClick}>
                  Log In
                </Button>
                <Link to="/auth/signup" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button className="w-full justify-center bg-accent text-white hover:bg-accent/90">
                    Sign Up
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default NavBar;
