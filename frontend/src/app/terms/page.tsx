/**
 * Terms of Service Page
 * 
 * Legal compliance page with service rules, user obligations, and disclaimers
 * Adult content platform specific terms
 */

'use client';

import Link from 'next/link';

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Header */}
      <div className="border-b border-[var(--border-primary)]">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Link 
            href="/"
            className="text-[var(--accent-primary)] hover:text-[var(--accent-hover)] text-sm font-medium"
          >
            ← Back to Home
          </Link>
          <h1 className="text-3xl font-bold mt-4">Terms of Service</h1>
          <p className="text-[var(--text-secondary)] mt-2">
            Last Updated: November 23, 2025
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="prose prose-invert max-w-none">
          
          {/* Introduction */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              Welcome to Velled. By accessing or using our platform, you agree to be bound by these 
              Terms of Service ("Terms"). If you do not agree to these Terms, you must not use our service.
            </p>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              We reserve the right to modify these Terms at any time. Changes will be effective immediately 
              upon posting. Continued use after changes constitutes acceptance of the modified Terms.
            </p>
          </section>

          {/* Age Verification */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">2. Age Requirement and Verification</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              <strong className="text-[var(--text-primary)]">YOU MUST BE AT LEAST 18 YEARS OLD</strong> to access this service. 
              By using Velled, you represent and warrant that:
            </p>
            <ul className="list-disc pl-6 text-[var(--text-secondary)] space-y-2">
              <li>You are at least 18 years of age (or the age of majority in your jurisdiction)</li>
              <li>It is legal for you to view adult content in your location</li>
              <li>You will not allow minors to access this service through your account</li>
              <li>You understand the nature of adult content and are voluntarily choosing to access it</li>
            </ul>
            <p className="text-[var(--text-secondary)] leading-relaxed mt-4">
              We may request age verification documents at any time. Failure to provide verification may result 
              in account suspension or termination.
            </p>
          </section>

          {/* Account Registration */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">3. Account Registration and Security</h2>
            
            <h3 className="text-xl font-medium mb-3 text-[var(--text-primary)]">3.1 Account Creation</h3>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              To access certain features, you must create an account. You agree to:
            </p>
            <ul className="list-disc pl-6 text-[var(--text-secondary)] space-y-2 mb-4">
              <li>Provide accurate, current, and complete information</li>
              <li>Maintain and update your information to keep it accurate</li>
              <li>Keep your password secure and confidential</li>
              <li>Notify us immediately of any unauthorized access</li>
              <li>Accept responsibility for all activities under your account</li>
            </ul>

            <h3 className="text-xl font-medium mb-3 text-[var(--text-primary)]">3.2 Account Termination</h3>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              We reserve the right to suspend or terminate your account at any time for violations of these 
              Terms, illegal activity, or any other reason at our sole discretion, with or without notice.
            </p>
          </section>

          {/* Acceptable Use */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">4. Acceptable Use Policy</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              You agree <strong className="text-[var(--text-primary)]">NOT</strong> to use our service to:
            </p>
            <ul className="list-disc pl-6 text-[var(--text-secondary)] space-y-2">
              <li><strong className="text-[var(--text-primary)]">Upload illegal content:</strong> Child sexual abuse material (CSAM), non-consensual content, revenge porn, or content depicting minors in any sexual context</li>
              <li><strong className="text-[var(--text-primary)]">Violate copyrights:</strong> Upload content you don't own or have permission to distribute</li>
              <li><strong className="text-[var(--text-primary)]">Harass others:</strong> Engage in bullying, hate speech, doxxing, or targeted harassment</li>
              <li><strong className="text-[var(--text-primary)]">Spam or scam:</strong> Post unsolicited advertisements, phishing links, or fraudulent content</li>
              <li><strong className="text-[var(--text-primary)]">Impersonate:</strong> Pretend to be someone else or misrepresent your affiliation</li>
              <li><strong className="text-[var(--text-primary)]">Violate laws:</strong> Engage in any illegal activity or promote violence</li>
              <li><strong className="text-[var(--text-primary)]">Abuse the platform:</strong> Use bots, scrapers, or automated tools without permission</li>
              <li><strong className="text-[var(--text-primary)]">Circumvent security:</strong> Attempt to hack, bypass age verification, or exploit vulnerabilities</li>
            </ul>
            <p className="text-[var(--text-secondary)] leading-relaxed mt-4">
              <strong className="text-[var(--text-primary)]">Violations will result in immediate account termination and may be reported to law enforcement.</strong>
            </p>
          </section>

          {/* Content Guidelines */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">5. Content Upload Guidelines</h2>
            
            <h3 className="text-xl font-medium mb-3 text-[var(--text-primary)]">5.1 Permitted Content</h3>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              You may upload adult content that is:
            </p>
            <ul className="list-disc pl-6 text-[var(--text-secondary)] space-y-2 mb-4">
              <li>Created by you or content you have rights to distribute</li>
              <li>Features only adults (18+) who have consented to filming and distribution</li>
              <li>Complies with all applicable laws in your jurisdiction</li>
              <li>Properly tagged and categorized</li>
            </ul>

            <h3 className="text-xl font-medium mb-3 text-[var(--text-primary)]">5.2 Prohibited Content</h3>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              <strong className="text-[var(--text-primary)]">ZERO TOLERANCE POLICY:</strong> The following is strictly forbidden:
            </p>
            <ul className="list-disc pl-6 text-[var(--text-secondary)] space-y-2">
              <li>Any content involving minors (under 18)</li>
              <li>Non-consensual sexual content (hidden cameras, revenge porn, etc.)</li>
              <li>Content depicting rape, sexual assault, or coercion</li>
              <li>Bestiality or animal abuse</li>
              <li>Extreme violence, torture, or death</li>
              <li>Content that sexualizes minors in any way</li>
            </ul>
          </section>

          {/* Copyright and DMCA */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">6. Copyright and DMCA</h2>
            
            <h3 className="text-xl font-medium mb-3 text-[var(--text-primary)]">6.1 Intellectual Property</h3>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              You retain ownership of content you upload. By uploading, you grant us a worldwide, non-exclusive, 
              royalty-free license to host, stream, and distribute your content on our platform.
            </p>

            <h3 className="text-xl font-medium mb-3 text-[var(--text-primary)]">6.2 DMCA Takedown Policy</h3>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              We respect copyright law and respond to valid DMCA takedown notices. To file a complaint:
            </p>
            <div className="bg-[var(--bg-secondary)] p-4 rounded-lg mb-4">
              <p className="text-[var(--text-secondary)] mb-2">
                <strong className="text-[var(--text-primary)]">DMCA Contact:</strong>{' '}
                <a href="mailto:dmca@velled.com" className="text-[var(--accent-primary)] hover:underline">
                  dmca@velled.com
                </a>
              </p>
              <p className="text-[var(--text-secondary)] text-sm">
                Include: Your contact info, description of copyrighted work, URL of infringing content, 
                statement of good faith belief, and your signature.
              </p>
            </div>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              Repeat copyright infringers will have their accounts terminated.
            </p>
          </section>

          {/* Privacy and Data */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">7. Privacy and Data Collection</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              Your use of this service is also governed by our{' '}
              <Link href="/privacy" className="text-[var(--accent-primary)] hover:underline">
                Privacy Policy
              </Link>
              , which describes how we collect, use, and protect your data.
            </p>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              By using Velled, you consent to our data practices as outlined in the Privacy Policy.
            </p>
          </section>

          {/* Disclaimers */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">8. Disclaimers and Limitations</h2>
            
            <h3 className="text-xl font-medium mb-3 text-[var(--text-primary)]">8.1 Service "As Is"</h3>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              Our service is provided <strong className="text-[var(--text-primary)]">"AS IS"</strong> and{' '}
              <strong className="text-[var(--text-primary)]">"AS AVAILABLE"</strong> without warranties of any kind. 
              We do not guarantee:
            </p>
            <ul className="list-disc pl-6 text-[var(--text-secondary)] space-y-2 mb-4">
              <li>Uninterrupted or error-free service</li>
              <li>Accuracy or reliability of content</li>
              <li>Security of your data (though we implement reasonable measures)</li>
              <li>That the service will meet your requirements</li>
            </ul>

            <h3 className="text-xl font-medium mb-3 text-[var(--text-primary)]">8.2 Limitation of Liability</h3>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              <strong className="text-[var(--text-primary)]">TO THE MAXIMUM EXTENT PERMITTED BY LAW:</strong>
            </p>
            <ul className="list-disc pl-6 text-[var(--text-secondary)] space-y-2">
              <li>We are not liable for any indirect, incidental, or consequential damages</li>
              <li>Our total liability shall not exceed the amount you paid us (if any) in the past 12 months</li>
              <li>We are not responsible for third-party content uploaded by users</li>
              <li>You use the service at your own risk</li>
            </ul>
          </section>

          {/* User Content */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">9. User-Generated Content</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              We are a platform for user-generated content. We do not:
            </p>
            <ul className="list-disc pl-6 text-[var(--text-secondary)] space-y-2 mb-4">
              <li>Pre-screen all uploaded content</li>
              <li>Endorse or verify the accuracy of user content</li>
              <li>Guarantee content quality or safety</li>
            </ul>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              However, we actively moderate reported content and remove violations. Use the "Report" button 
              to flag inappropriate content.
            </p>
          </section>

          {/* Indemnification */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">10. Indemnification</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              You agree to indemnify and hold harmless Velled, its affiliates, and employees from any 
              claims, damages, or expenses arising from your use of the service, your content uploads, or 
              your violation of these Terms.
            </p>
          </section>

          {/* Governing Law */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">11. Governing Law and Disputes</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              These Terms shall be governed by the laws of [Your Jurisdiction], without regard to conflict 
              of law provisions.
            </p>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              Any disputes arising from these Terms or your use of the service shall be resolved through 
              binding arbitration, except where prohibited by law.
            </p>
          </section>

          {/* Severability */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">12. Severability</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              If any provision of these Terms is found to be invalid or unenforceable, the remaining 
              provisions shall remain in full force and effect.
            </p>
          </section>

          {/* Contact */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">13. Contact Information</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              For questions about these Terms of Service:
            </p>
            <div className="bg-[var(--bg-secondary)] p-4 rounded-lg">
              <p className="text-[var(--text-secondary)] mb-2">
                <strong className="text-[var(--text-primary)]">Legal Inquiries:</strong>{' '}
                <a href="mailto:legal@velled.com" className="text-[var(--accent-primary)] hover:underline">
                  legal@velled.com
                </a>
              </p>
              <p className="text-[var(--text-secondary)] mb-2">
                <strong className="text-[var(--text-primary)]">DMCA:</strong>{' '}
                <a href="mailto:dmca@velled.com" className="text-[var(--accent-primary)] hover:underline">
                  dmca@velled.com
                </a>
              </p>
              <p className="text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Support:</strong>{' '}
                <a href="mailto:support@velled.com" className="text-[var(--accent-primary)] hover:underline">
                  support@velled.com
                </a>
              </p>
            </div>
          </section>

          {/* Acknowledgment */}
          <section className="mb-8 p-6 bg-[var(--bg-secondary)] rounded-lg border-l-4 border-[var(--accent-primary)]">
            <h2 className="text-xl font-semibold mb-3">Acknowledgment</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">BY USING VELLED, YOU ACKNOWLEDGE THAT:</strong>
            </p>
            <ul className="list-disc pl-6 text-[var(--text-secondary)] space-y-2 mt-3">
              <li>You have read and understood these Terms of Service</li>
              <li>You are at least 18 years old</li>
              <li>You agree to abide by all rules and guidelines</li>
              <li>You understand the consequences of violations</li>
            </ul>
          </section>

        </div>

        {/* Footer Links */}
        <div className="mt-12 pt-6 border-t border-[var(--border-primary)] flex gap-6">
          <Link 
            href="/privacy" 
            className="text-[var(--accent-primary)] hover:text-[var(--accent-hover)] text-sm"
          >
            Privacy Policy
          </Link>
          <Link 
            href="/" 
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-sm"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
