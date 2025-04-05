
import { useState, useEffect } from 'react';
import { Menu, X, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const NavBar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isMobile = useIsMobile();
  const { user, profile, signOut } = useAuth();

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

  // Close mobile menu when resizing to desktop
  useEffect(() => {
    if (!isMobile && isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  }, [isMobile, isMobileMenuOpen]);

  // Close mobile menu when clicking a link
  const closeMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Get initials for avatar
  const getInitials = () => {
    if (profile?.full_name) {
      return profile.full_name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2);
    }
    return user?.email?.substring(0, 2).toUpperCase() || 'U';
  };

  // Determine the profile page URL based on user role
  const getProfileUrl = () => {
    if (profile?.role === 'salon_owner') {
      return '/salon-owner';
    } else if (profile?.role === 'hairdresser') {
      return '/hairdresser';
    }
    return '/';
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out ${
        isScrolled ? 'glass shadow-soft py-2' : 'bg-transparent py-3'
      }`}
    >
      <div className="container mx-auto px-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2 relative z-20">
          <span className="text-lg sm:text-xl font-display font-semibold tracking-tighter">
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
          
          {/* Auth buttons or Profile */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {user ? (
              <div className="flex items-center space-x-2">
                <Link to={getProfileUrl()}>
                  <Button variant="ghost" size="sm" className="font-medium flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-accent text-white text-xs">
                        {getInitials()}
                      </AvatarFallback>
                    </Avatar>
                    <span>Profile</span>
                  </Button>
                </Link>
                <Button variant="outline" size="sm" className="font-medium" onClick={signOut}>
                  Sign Out
                </Button>
              </div>
            ) : (
              <>
                <Link to="/auth/login">
                  <Button variant="ghost" size="sm" className="font-medium">
                    Log In
                  </Button>
                </Link>
                <Link to="/auth/signup">
                  <Button size="sm" className="bg-accent text-white hover:bg-accent/90 font-medium">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden focus:outline-none relative z-20"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 md:hidden bg-background/90 backdrop-blur-sm z-10 animate-fade-in">
            <div className="absolute top-[4rem] left-0 right-0 p-4 animate-fade-up">
              <nav className="flex flex-col space-y-1 bg-white/90 dark:bg-gray-900/90 shadow-soft p-5 rounded-xl">
                <a
                  href="#how-it-works"
                  className="text-base font-medium hover:text-accent transition-colors py-3 px-4 rounded-md hover:bg-accent/5"
                  onClick={closeMenu}
                >
                  How It Works
                </a>
                <a
                  href="#features"
                  className="text-base font-medium hover:text-accent transition-colors py-3 px-4 rounded-md hover:bg-accent/5"
                  onClick={closeMenu}
                >
                  Features
                </a>
                <a
                  href="#testimonials"
                  className="text-base font-medium hover:text-accent transition-colors py-3 px-4 rounded-md hover:bg-accent/5"
                  onClick={closeMenu}
                >
                  Testimonials
                </a>
                
                {/* Mobile Auth buttons or Profile */}
                <div className="pt-4 flex flex-col space-y-3">
                  {user ? (
                    <>
                      <Link to={getProfileUrl()} onClick={closeMenu}>
                        <Button variant="ghost" className="w-full justify-start py-3 font-medium">
                          <User className="mr-2 h-4 w-4" />
                          Profile
                        </Button>
                      </Link>
                      <Button 
                        variant="ghost" 
                        className="w-full justify-start py-3 font-medium"
                        onClick={() => {
                          closeMenu();
                          signOut();
                        }}
                      >
                        <span>Sign Out</span>
                      </Button>
                    </>
                  ) : (
                    <>
                      <Link to="/auth/login" onClick={closeMenu}>
                        <Button variant="ghost" className="w-full justify-center py-3 font-medium">
                          Log In
                        </Button>
                      </Link>
                      <Link to="/auth/signup" onClick={closeMenu}>
                        <Button className="w-full justify-center py-3 bg-accent text-white hover:bg-accent/90 font-medium">
                          Sign Up
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </nav>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default NavBar;
