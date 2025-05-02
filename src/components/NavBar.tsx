import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import ProfileMenu from '@/components/shared/ProfileMenu';

const NavBar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isMobile = useIsMobile();
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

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

  useEffect(() => {
    if (!isMobile && isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  }, [isMobile, isMobileMenuOpen]);

  const closeMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
    closeMenu();
  };

  const getProfileUrl = () => {
    if (profile?.role === 'salon_owner') {
      return '/salon-owner-dashboard';
    } else if (profile?.role === 'hairdresser') {
      return '/hairdresser-dashboard';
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
        <Link to="/" className="flex items-center space-x-2 relative z-20">
          <span className="text-lg sm:text-xl font-display font-semibold tracking-tighter">
            Beauty Connect
          </span>
        </Link>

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
          
          <div className="flex items-center space-x-3 sm:space-x-4">
            {user ? (
              <div className="flex items-center space-x-2">
                <ProfileMenu 
                  fullName={profile?.full_name}
                  handleSignOut={handleSignOut}
                  showEditProfile={profile?.role === "hairdresser"}
                  variant="outline"
                />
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
                
                <div className="pt-4 flex flex-col space-y-3">
                  {user ? (
                    <>
                      <Link to={getProfileUrl()} onClick={closeMenu}>
                        <Button variant="ghost" className="w-full justify-start py-3 font-medium">
                          Dashboard
                        </Button>
                      </Link>
                      {profile?.role === "hairdresser" && (
                        <Link to="/hairdresser/edit-profile" onClick={closeMenu}>
                          <Button variant="ghost" className="w-full justify-start py-3 font-medium">
                            Edit Profile
                          </Button>
                        </Link>
                      )}
                      <Button 
                        variant="ghost" 
                        className="w-full justify-start py-3 font-medium"
                        onClick={handleSignOut}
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
