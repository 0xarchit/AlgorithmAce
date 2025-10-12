import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { 
  Zap, 
  Brain, 
  Users, 
  Layout, 
  Key, 
  Shield,
  Chrome,
  Github,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Code
} from 'lucide-react';

const Home = () => {
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-fade-in-up');
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = document.querySelectorAll('.observe-animation');
    elements.forEach((el) => observerRef.current?.observe(el));

    return () => observerRef.current?.disconnect();
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden">
      {}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-64 h-64 bg-foreground/5 rounded-full blur-3xl floating" />
        <div className="absolute top-40 right-20 w-96 h-96 bg-foreground/5 rounded-full blur-3xl floating-delayed" />
        <div className="absolute bottom-20 left-1/3 w-72 h-72 bg-foreground/5 rounded-full blur-3xl floating" />
      </div>

      {}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center space-y-8 observe-animation relative z-10">
            <div className="inline-block">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-foreground/5 text-foreground text-sm font-medium border border-foreground/10 hover:border-foreground/20 transition-all hover:scale-105">
                <Sparkles className="w-4 h-4" />
                Chrome Extension for LeetCode
              </span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight">
              Stay in the{' '}
              <span className="gradient-text relative">
                Flow
                <div className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-foreground/30 to-transparent" />
              </span>
              <br />
              While You Code
            </h1>
            
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              AlgorithmAce is your AI-powered LeetCode companion. Get contextual help,
              compare with friends, and solve problems faster—right from a clean side panel.
              Secure GitHub star verification runs on our Cloudflare Worker backend.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                size="lg" 
                className="bg-foreground text-background hover:bg-foreground/90 text-lg px-8 shadow-lg hover:shadow-xl transition-all hover:scale-105 group"
                onClick={() => window.open('https://github.com/0xarchit/AlgorithmAce#-installation', '_blank')}
              >
                <Chrome className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
                Add to Chrome
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                className="text-lg px-8 border-2 hover:bg-foreground hover:text-background transition-all hover:scale-105 group"
                onClick={() => window.open('https://github.com/0xarchit/AlgorithmAce', '_blank')}
              >
                <Github className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
                View on GitHub
              </Button>
            </div>

            <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground pt-4 flex-wrap">
              <div className="flex items-center gap-2 hover:text-foreground transition-colors">
                <CheckCircle2 className="w-4 h-4" />
                Free Forever
              </div>
              <div className="flex items-center gap-2 hover:text-foreground transition-colors">
                <CheckCircle2 className="w-4 h-4" />
                Privacy First
              </div>
              <div className="flex items-center gap-2 hover:text-foreground transition-colors">
                <CheckCircle2 className="w-4 h-4" />
                Open Source
              </div>
            </div>
          </div>

          {}
          <div className="absolute top-40 left-10 opacity-20 floating">
            <Code className="w-12 h-12" />
          </div>
          <div className="absolute top-60 right-20 opacity-20 floating-delayed">
            <Sparkles className="w-10 h-10" />
          </div>
        </div>
      </section>

      {}
      <section id="features" className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16 observe-animation">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
              Supercharge Your <span className="gradient-text">Problem Solving</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to ace LeetCode, built into a seamless side panel experience.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="p-6 observe-animation hover:shadow-2xl transition-all duration-500 border-2 hover:border-foreground/20 hover:-translate-y-2 group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-foreground/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-lg bg-foreground text-background flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">Solve Faster</h3>
                <p className="text-muted-foreground">
                  AI explains logic with clean Markdown, code blocks, and math—making complex algorithms crystal clear.
                </p>
              </div>
            </Card>

            <Card className="p-6 observe-animation hover:shadow-2xl transition-all duration-500 border-2 hover:border-foreground/20 hover:-translate-y-2 group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-foreground/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-lg bg-foreground text-background flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                  <Brain className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">Context-Aware</h3>
                <p className="text-muted-foreground">
                  Automatically detects your current LeetCode problem, or search by ID for instant contextual help.
                </p>
              </div>
            </Card>

            <Card className="p-6 observe-animation hover:shadow-2xl transition-all duration-500 border-2 hover:border-foreground/20 hover:-translate-y-2 group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-foreground/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-lg bg-foreground text-background flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">Head-to-Head</h3>
                <p className="text-muted-foreground">
                  Compare your stats with friends and see who's mastering which problem types. Friendly competition meets growth.
                </p>
              </div>
            </Card>

            <Card className="p-6 observe-animation hover:shadow-2xl transition-all duration-500 border-2 hover:border-foreground/20 hover:-translate-y-2 group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-foreground/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-lg bg-foreground text-background flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                  <Layout className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">Side Panel UX</h3>
                <p className="text-muted-foreground">
                  Pin it while coding—only the chat scrolls while header and input stay fixed. Perfect for split-screen workflow.
                </p>
              </div>
            </Card>

            <Card className="p-6 observe-animation hover:shadow-2xl transition-all duration-500 border-2 hover:border-foreground/20 hover:-translate-y-2 group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-foreground/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-lg bg-foreground text-background flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                  <Key className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">Bring Your Own AI</h3>
                <p className="text-muted-foreground">
                  Supports Gemini and OpenAI‑compatible providers (OpenAI, Groq, etc.) or your custom base URL. Auto‑fetches available models.
                </p>
              </div>
            </Card>

            <Card className="p-6 observe-animation hover:shadow-2xl transition-all duration-500 border-2 hover:border-foreground/20 hover:-translate-y-2 group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-foreground/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-lg bg-foreground text-background flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                  <Shield className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">Private by Default</h3>
                <p className="text-muted-foreground">
                  Chat history stays on your device. GitHub OAuth is handled by our Cloudflare Worker with short‑lived JWTs. No analytics unless you opt in.
                </p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {}
      <section id="how-it-works" className="relative py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16 observe-animation">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
              Simple <span className="gradient-text">Workflow</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From detection to mastery in four seamless steps.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 relative">
            {}
            <div className="hidden md:block absolute top-8 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-foreground/20 to-transparent" />
            
            <div className="text-center observe-animation relative">
              <div className="w-16 h-16 rounded-full bg-foreground text-background flex items-center justify-center mx-auto mb-4 text-2xl font-bold relative z-10 hover:scale-110 transition-transform duration-500">
                1
              </div>
              <h3 className="text-xl font-bold mb-2">Detect</h3>
              <p className="text-muted-foreground">
                Extension auto-detects your current LeetCode problem
              </p>
            </div>

            <div className="text-center observe-animation relative">
              <div className="w-16 h-16 rounded-full bg-foreground text-background flex items-center justify-center mx-auto mb-4 text-2xl font-bold relative z-10 hover:scale-110 transition-transform duration-500">
                2
              </div>
              <h3 className="text-xl font-bold mb-2">Chat</h3>
              <p className="text-muted-foreground">
                Ask questions and get AI-powered explanations instantly
              </p>
            </div>

            <div className="text-center observe-animation relative">
              <div className="w-16 h-16 rounded-full bg-foreground text-background flex items-center justify-center mx-auto mb-4 text-2xl font-bold relative z-10 hover:scale-110 transition-transform duration-500">
                3
              </div>
              <h3 className="text-xl font-bold mb-2">Compare</h3>
              <p className="text-muted-foreground">
                See how you stack up against friends on similar problems
              </p>
            </div>

            <div className="text-center observe-animation relative">
              <div className="w-16 h-16 rounded-full bg-foreground text-background flex items-center justify-center mx-auto mb-4 text-2xl font-bold relative z-10 hover:scale-110 transition-transform duration-500">
                4
              </div>
              <h3 className="text-xl font-bold mb-2">Improve</h3>
              <p className="text-muted-foreground">
                Learn faster, solve smarter, and level up your skills
              </p>
            </div>
          </div>
        </div>
      </section>

      {}
      <section id="security" className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12 observe-animation">
            <div className="w-16 h-16 rounded-full bg-foreground text-background flex items-center justify-center mx-auto mb-6 hover:rotate-12 transition-transform duration-500">
              <Shield className="w-8 h-8" />
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
              Your Data, <span className="gradient-text">Your Control</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Privacy isn't an afterthought—it's built into every layer of AlgorithmAce.
            </p>
          </div>

          <Card className="p-8 observe-animation border-2 hover:border-foreground/20 transition-all duration-500 hover:shadow-2xl">
            <div className="space-y-6">
              <div className="flex gap-4 group">
                <CheckCircle2 className="w-6 h-6 flex-shrink-0 mt-1 group-hover:scale-110 transition-transform" />
                <div>
                  <h3 className="font-bold mb-1">Local-First Storage</h3>
                  <p className="text-muted-foreground">
                    All chat history is stored locally on your device. Nothing leaves your browser unless you explicitly opt in.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 group">
                <CheckCircle2 className="w-6 h-6 flex-shrink-0 mt-1 group-hover:scale-110 transition-transform" />
                <div>
                  <h3 className="font-bold mb-1">Secure GitHub OAuth</h3>
                  <p className="text-muted-foreground">
                    Sign‑in and star verification are performed via our Cloudflare Worker backend (git-auth.0xarchit.is-a.dev). Your GitHub access token is stored server‑side; the extension only holds a short‑lived JWT.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 group">
                <CheckCircle2 className="w-6 h-6 flex-shrink-0 mt-1 group-hover:scale-110 transition-transform" />
                <div>
                  <h3 className="font-bold mb-1">No Analytics by Default</h3>
                  <p className="text-muted-foreground">
                    We don't track you. Period. Analytics are completely opt-in, so you decide what data gets shared.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 group">
                <CheckCircle2 className="w-6 h-6 flex-shrink-0 mt-1 group-hover:scale-110 transition-transform" />
                <div>
                  <h3 className="font-bold mb-1">Open Source Transparency</h3>
                  <p className="text-muted-foreground">
                    Verify every line of code yourself on GitHub. Complete transparency means complete trust.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {}
      <section id="cta" className="relative py-20 px-4 sm:px-6 lg:px-8 bg-foreground/5">
        <div className="container mx-auto max-w-4xl text-center observe-animation">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6">
            Ready to <span className="gradient-text">Ace</span> LeetCode?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join developers who are solving problems faster, learning smarter, and staying in the flow.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Button 
              size="lg" 
              className="bg-foreground text-background hover:bg-foreground/90 text-lg px-8 shadow-lg hover:shadow-xl transition-all hover:scale-105 group"
              onClick={() => window.open('https://github.com/0xarchit/AlgorithmAce#-installation', '_blank')}
            >
              <Chrome className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
              Install Now
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="text-lg px-8 border-2 hover:bg-foreground hover:text-background transition-all hover:scale-105 group"
              onClick={() => window.open('https://github.com/0xarchit/AlgorithmAce', '_blank')}
            >
              <Github className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
              Star on GitHub
            </Button>
          </div>

          <p className="text-sm text-muted-foreground">
            Free forever · Open source · Privacy first
          </p>
        </div>
      </section>
    </div>
  );
};

export default Home;
