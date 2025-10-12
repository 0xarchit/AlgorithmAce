import { Link } from 'react-router-dom';
import { Code2, Github } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-muted/30 border-t border-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-foreground flex items-center justify-center">
                <Code2 className="w-5 h-5 text-background" />
              </div>
              <span className="text-xl font-bold">AlgorithmAce</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs">
              Your AI-powered companion for mastering LeetCode problems. Stay in the flow, solve faster.
            </p>
          </div>

          {}
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-all hover:translate-x-1 inline-block">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-sm text-muted-foreground hover:text-foreground transition-all hover:translate-x-1 inline-block">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-sm text-muted-foreground hover:text-foreground transition-all hover:translate-x-1 inline-block">
                  Terms of Use
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/0xarchit/AlgorithmAce"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-muted-foreground hover:text-foreground transition-all hover:translate-x-1 inline-flex items-center gap-1"
                >
                  <Github className="w-4 h-4" />
                  GitHub
                </a>
              </li>
            </ul>
          </div>

          {}
          <div>
            <h3 className="font-semibold mb-4">Community</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Join our community of developers solving problems together.
            </p>
            <a
              href="https://github.com/0xarchit/AlgorithmAce"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-foreground hover:translate-x-1 transition-all"
            >
              <Github className="w-5 h-5" />
              View on GitHub
            </a>
          </div>
        </div>

        <div className="pt-8 border-t border-border">
          <p className="text-sm text-center text-muted-foreground">
            © {currentYear} AlgorithmAce. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
