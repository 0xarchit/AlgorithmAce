import { Shield } from 'lucide-react';

const Privacy = () => {
  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-12">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-6">
            <Shield className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">Privacy Policy</h1>
          <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        <div className="prose prose-lg max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4">Introduction</h2>
            <p className="text-muted-foreground leading-relaxed">
              At AlgorithmAce, your privacy is our top priority. This Privacy Policy explains how we collect, 
              use, and protect your information when you use our Chrome extension for LeetCode problem-solving assistance.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Data Collection</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              AlgorithmAce is designed with a privacy-first approach. Here's what we collect and what we don't:
            </p>
            <div className="space-y-4">
              <div className="bg-muted/30 p-4 rounded-lg">
                <h3 className="font-bold mb-2">What We DON'T Collect:</h3>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Personal identifying information</li>
                  <li>Browsing history outside of LeetCode</li>
                  <li>Your LeetCode solutions or code</li>
                  <li>Analytics or tracking data (unless explicitly opted in)</li>
                </ul>
              </div>
              <div className="bg-muted/30 p-4 rounded-lg">
                <h3 className="font-bold mb-2">What We DO Store Locally:</h3>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Chat history with the AI (stored in your browser only)</li>
                  <li>Your extension preferences and settings</li>
                  <li>Cached problem metadata for faster loading</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Local Storage</h2>
            <p className="text-muted-foreground leading-relaxed">
              All chat conversations and user data are stored locally on your device using Chrome's local storage API. 
              This data never leaves your browser unless you explicitly choose to sync it using Chrome's sync features, 
              which is controlled by your Google account settings.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">GitHub Integration</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you choose to enable GitHub login for friend comparison features:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-4">
              <li>Your GitHub token is stored on your own server, not ours</li>
              <li>We only access public profile information needed for the comparison feature</li>
              <li>You can revoke access at any time through your GitHub account settings</li>
              <li>We never store or transmit your GitHub credentials</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">AI Provider Integration</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              When you use AI features (Gemini, OpenAI, Groq, Cerebras, or custom endpoints):
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>Your API keys are stored locally in your browser</li>
              <li>Queries are sent directly to your chosen AI provider</li>
              <li>We do not intercept, store, or analyze your AI conversations</li>
              <li>Each AI provider has their own privacy policy - please review them independently</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Analytics (Opt-In Only)</h2>
            <p className="text-muted-foreground leading-relaxed">
              Analytics are completely disabled by default. If you choose to opt in:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-4">
              <li>We collect anonymous usage statistics (e.g., feature usage, error reports)</li>
              <li>No personally identifiable information is ever collected</li>
              <li>You can opt out at any time in the extension settings</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Data Security</h2>
            <p className="text-muted-foreground leading-relaxed">
              We implement industry-standard security measures:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-4">
              <li>All API communications use HTTPS encryption</li>
              <li>Sensitive data is never transmitted to our servers</li>
              <li>We follow Chrome Web Store's security best practices</li>
              <li>Regular security audits of our open-source code</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Third-Party Services</h2>
            <p className="text-muted-foreground leading-relaxed">
              AlgorithmAce integrates with third-party services that have their own privacy policies:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-4">
              <li>LeetCode (for problem detection and metadata)</li>
              <li>AI providers (based on your selection)</li>
              <li>GitHub (if you enable friend comparison features)</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              We recommend reviewing the privacy policies of these services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Your Rights</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              You have complete control over your data:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>View all locally stored data in your browser's developer tools</li>
              <li>Delete all extension data by uninstalling the extension</li>
              <li>Export your chat history at any time</li>
              <li>Disable features or integrations as needed</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Children's Privacy</h2>
            <p className="text-muted-foreground leading-relaxed">
              AlgorithmAce is not intended for users under 13 years of age. We do not knowingly collect 
              information from children. If you believe a child has provided us with personal information, 
              please contact us immediately.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Changes to This Policy</h2>
            <p className="text-muted-foreground leading-relaxed">
              We may update this Privacy Policy from time to time. We will notify users of any material 
              changes by posting the new Privacy Policy on this page and updating the "Last updated" date. 
              You are advised to review this Privacy Policy periodically.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Contact Us</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you have questions about this Privacy Policy or our data practices, please reach out:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-4">
              <li>GitHub: Open an issue on our repository</li>
              <li>Email: privacy@algorithmace.dev</li>
            </ul>
          </section>

          <section className="bg-muted/30 p-6 rounded-lg">
            <h2 className="text-2xl font-bold mb-4">Open Source Commitment</h2>
            <p className="text-muted-foreground leading-relaxed">
              AlgorithmAce is fully open source. You can review our entire codebase, verify our privacy 
              claims, and even run your own modified version. Transparency builds trust, and we're committed 
              to both.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
