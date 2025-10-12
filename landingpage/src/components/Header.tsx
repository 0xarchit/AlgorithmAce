import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Code2, Menu, X } from 'lucide-react';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'glass-effect border-b border-border shadow-sm' : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-foreground flex items-center justify-center transition-transform group-hover:scale-105 group-hover:rotate-3">
              <Code2 className="w-5 h-5 sm:w-6 sm:h-6 text-background" />
            </div>
            <span className="text-xl sm:text-2xl font-bold">AlgorithmAce</span>
          </Link>

          {}
          {isHomePage && (
            <nav className="hidden md:flex items-center space-x-8">
              <button
                onClick={() => scrollToSection('features')}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all hover:translate-y-[-2px]"
              >
                Features
              </button>
              <button
                onClick={() => scrollToSection('how-it-works')}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all hover:translate-y-[-2px]"
              >
                How It Works
              </button>
              <button
                onClick={() => scrollToSection('security')}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all hover:translate-y-[-2px]"
              >
                Security
              </button>
              <a
                href="https://github.com/0xarchit/AlgorithmAce"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all hover:translate-y-[-2px]"
              >
                GitHub
              </a>
              <Button
                onClick={() => scrollToSection('cta')}
                className="bg-foreground text-background hover:bg-foreground/90 transition-all hover:scale-105"
              >
                Get Started
              </Button>
            </nav>
          )}

          {}
          {isHomePage && (
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-foreground"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          )}

          {}
          {!isHomePage && (
            <Link to="/">
              <Button className="bg-foreground text-background hover:bg-foreground/90 hover:scale-105 transition-all">
                Back to Home
              </Button>
            </Link>
          )}
        </div>

        {}
        {isHomePage && isMobileMenuOpen && (
          <nav className="md:hidden py-4 space-y-4 animate-fade-in">
            <button
              onClick={() => scrollToSection('features')}
              className="block w-full text-left px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition-all"
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="block w-full text-left px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition-all"
            >
              How It Works
            </button>
            <button
              onClick={() => scrollToSection('security')}
              className="block w-full text-left px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition-all"
            >
              Security
            </button>
            <a
              href="https://github.com/0xarchit/AlgorithmAce"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-left px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition-all"
            >
              GitHub
            </a>
            <Button
              onClick={() => scrollToSection('cta')}
              className="w-full bg-foreground text-background hover:bg-foreground/90"
            >
              Get Started
            </Button>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
