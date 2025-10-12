import { FileText } from 'lucide-react';

const Terms = () => {
  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-12">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-6">
            <FileText className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">Terms of Use</h1>
          <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        <div className="prose prose-lg max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4">Acceptance of Terms</h2>
            <p className="text-muted-foreground leading-relaxed">
              By installing and using AlgorithmAce ("the Extension"), you agree to be bound by these Terms of Use. 
              If you do not agree to these terms, please do not use the Extension.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Description of Service</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              AlgorithmAce is a Chrome extension designed to enhance your LeetCode problem-solving experience by providing:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>AI-powered contextual assistance for LeetCode problems</li>
              <li>Automatic problem detection and search capabilities</li>
              <li>Friend comparison features (with optional GitHub integration)</li>
              <li>Integration with multiple AI providers</li>
              <li>Local storage of chat history and preferences</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">License and Ownership</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              AlgorithmAce is open-source software. Subject to your compliance with these Terms:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>You are granted a non-exclusive, non-transferable license to use the Extension</li>
              <li>You may modify the source code for personal use</li>
              <li>You may distribute modified versions under the same open-source license</li>
              <li>All intellectual property rights remain with the original authors</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">User Responsibilities</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              When using AlgorithmAce, you agree to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>Use the Extension in compliance with LeetCode's terms of service</li>
              <li>Not use the Extension to cheat or violate academic integrity policies</li>
              <li>Provide your own API keys for AI providers</li>
              <li>Keep your API keys and credentials secure</li>
              <li>Not attempt to reverse engineer or exploit the Extension for malicious purposes</li>
              <li>Respect other users' privacy when using friend comparison features</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Third-Party Services</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The Extension integrates with third-party services. You acknowledge that:
            </p>
            <div className="space-y-4">
              <div className="bg-muted/30 p-4 rounded-lg">
                <h3 className="font-bold mb-2">AI Providers (Gemini, OpenAI, Groq, Cerebras, etc.)</h3>
                <p className="text-muted-foreground">
                  You are responsible for your own API usage and costs. Each provider has its own terms 
                  of service and pricing. AlgorithmAce is not responsible for any charges incurred.
                </p>
              </div>
              <div className="bg-muted/30 p-4 rounded-lg">
                <h3 className="font-bold mb-2">LeetCode</h3>
                <p className="text-muted-foreground">
                  The Extension accesses LeetCode's public content. You must comply with LeetCode's 
                  terms of service. We are not affiliated with LeetCode.
                </p>
              </div>
              <div className="bg-muted/30 p-4 rounded-lg">
                <h3 className="font-bold mb-2">GitHub</h3>
                <p className="text-muted-foreground">
                  Optional GitHub integration requires your authorization. You control what data is shared 
                  and can revoke access at any time.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Acceptable Use Policy</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              You must NOT use AlgorithmAce to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>Violate any applicable laws or regulations</li>
              <li>Cheat on coding assessments, interviews, or academic assignments</li>
              <li>Copy solutions verbatim without understanding</li>
              <li>Abuse or overload third-party APIs</li>
              <li>Distribute malware or malicious code</li>
              <li>Harass, abuse, or harm other users</li>
              <li>Impersonate others or misrepresent your identity</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              AlgorithmAce is a learning tool designed to help you understand algorithms, not to provide 
              ready-made solutions. Use it responsibly.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">API Keys and Credentials</h2>
            <p className="text-muted-foreground leading-relaxed">
              You are solely responsible for:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-4">
              <li>Obtaining and maintaining valid API keys for AI providers</li>
              <li>Securing your credentials and preventing unauthorized access</li>
              <li>All costs and charges associated with API usage</li>
              <li>Monitoring your API usage and staying within provider limits</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              We strongly recommend never sharing your API keys and regularly rotating them for security.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Disclaimer of Warranties</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              THE EXTENSION IS PROVIDED "AS IS" WITHOUT WARRANTY OF ANY KIND. WE DISCLAIM ALL WARRANTIES, 
              WHETHER EXPRESS, IMPLIED, OR STATUTORY, INCLUDING BUT NOT LIMITED TO:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>Warranties of merchantability, fitness for a particular purpose, and non-infringement</li>
              <li>Warranties regarding accuracy, reliability, or completeness of AI responses</li>
              <li>Warranties that the Extension will be uninterrupted or error-free</li>
              <li>Warranties regarding compatibility with future LeetCode updates</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Limitation of Liability</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              TO THE MAXIMUM EXTENT PERMITTED BY LAW:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>We are not liable for any indirect, incidental, special, or consequential damages</li>
              <li>We are not liable for any API costs, charges, or overages you incur</li>
              <li>We are not liable for any loss of data, profits, or opportunities</li>
              <li>Our total liability shall not exceed $100 USD</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              Some jurisdictions do not allow the exclusion of certain warranties or limitations on liability, 
              so the above limitations may not apply to you.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Indemnification</h2>
            <p className="text-muted-foreground leading-relaxed">
              You agree to indemnify and hold harmless AlgorithmAce, its developers, and contributors from 
              any claims, damages, losses, or expenses arising from:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-4">
              <li>Your use or misuse of the Extension</li>
              <li>Your violation of these Terms</li>
              <li>Your violation of any third-party rights or terms of service</li>
              <li>Any API costs or charges you incur</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Privacy and Data</h2>
            <p className="text-muted-foreground leading-relaxed">
              Your use of the Extension is also governed by our Privacy Policy. By using the Extension, 
              you consent to our data practices as described in the Privacy Policy. Key points:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-4">
              <li>Data is stored locally on your device</li>
              <li>We do not collect personal information</li>
              <li>Analytics are opt-in only</li>
              <li>You control all third-party integrations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Updates and Modifications</h2>
            <p className="text-muted-foreground leading-relaxed">
              We reserve the right to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-4">
              <li>Modify or discontinue the Extension at any time</li>
              <li>Update these Terms with notice to users</li>
              <li>Add or remove features as needed</li>
              <li>Change supported AI providers or integrations</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              Continued use after updates constitutes acceptance of the new terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Termination</h2>
            <p className="text-muted-foreground leading-relaxed">
              You may stop using the Extension at any time by uninstalling it. We may terminate or suspend 
              access if you violate these Terms. Upon termination:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-4">
              <li>Your license to use the Extension ends immediately</li>
              <li>Locally stored data remains on your device until you delete it</li>
              <li>Provisions regarding liability and indemnification survive termination</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Open Source License</h2>
            <p className="text-muted-foreground leading-relaxed">
              AlgorithmAce is released under the MIT License. You can view the full license and source code 
              on our GitHub repository. The open-source license grants additional rights beyond these Terms 
              for modification and distribution.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Governing Law</h2>
            <p className="text-muted-foreground leading-relaxed">
              These Terms are governed by and construed in accordance with the laws of the jurisdiction where 
              the primary developers reside, without regard to conflict of law principles. Any disputes shall 
              be resolved in the courts of that jurisdiction.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Severability</h2>
            <p className="text-muted-foreground leading-relaxed">
              If any provision of these Terms is found to be unenforceable or invalid, that provision shall be 
              limited or eliminated to the minimum extent necessary, and the remaining provisions shall remain 
              in full force and effect.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Contact Information</h2>
            <p className="text-muted-foreground leading-relaxed">
              For questions about these Terms, please contact us:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-4">
              <li>GitHub: Open an issue on our repository</li>
              <li>Email: legal@algorithmace.dev</li>
            </ul>
          </section>

          <section className="bg-primary/10 p-6 rounded-lg border-l-4 border-primary">
            <h2 className="text-2xl font-bold mb-4">Fair Use Reminder</h2>
            <p className="text-muted-foreground leading-relaxed">
              AlgorithmAce is designed to help you learn and improve your problem-solving skills. 
              Please use it ethically and responsibly. Understanding algorithms is more valuable than 
              just getting the right answer. Happy coding!
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Terms;
