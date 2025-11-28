/**
 * Privacy Policy Page
 * 
 * Legal compliance page explaining data collection, usage, and user rights
 * GDPR compliant, SECURITY_PLAN.md aligned
 */

'use client';

import Link from 'next/link';

export default function PrivacyPolicyPage() {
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
          <h1 className="text-3xl font-bold mt-4">Privacy Policy</h1>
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
            <h2 className="text-2xl font-semibold mb-4">1. Introduction</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              Welcome to Velled ("we," "our," or "us"). We are committed to protecting your privacy 
              and ensuring you have a safe experience on our platform. This Privacy Policy explains how 
              we collect, use, disclose, and safeguard your information when you use our adult content 
              streaming service.
            </p>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              By accessing or using Velled, you agree to this Privacy Policy. If you do not agree, 
              please discontinue use immediately.
            </p>
          </section>

          {/* Age Requirement */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">2. Age Requirement</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              <strong className="text-[var(--text-primary)]">You must be at least 18 years old</strong> to use this service. 
              By using Velled, you confirm that you are of legal age in your jurisdiction to view adult content.
            </p>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              We do not knowingly collect information from individuals under 18. If we discover that a minor 
              has provided us with personal information, we will delete it immediately.
            </p>
          </section>

          {/* Information We Collect */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">3. Information We Collect</h2>
            
            <h3 className="text-xl font-medium mb-3 text-[var(--text-primary)]">3.1 Account Information</h3>
            <ul className="list-disc pl-6 mb-4 text-[var(--text-secondary)] space-y-2">
              <li>Username and display name</li>
              <li>Email address</li>
              <li>Password (encrypted and hashed)</li>
              <li>Profile picture (optional)</li>
              <li>Account creation date</li>
            </ul>

            <h3 className="text-xl font-medium mb-3 text-[var(--text-primary)]">3.2 Usage Data</h3>
            <ul className="list-disc pl-6 mb-4 text-[var(--text-secondary)] space-y-2">
              <li>Videos watched and watch history</li>
              <li>Search queries</li>
              <li>Likes, favorites, and comments</li>
              <li>Upload activity (for content creators)</li>
              <li>Browsing patterns and preferences</li>
            </ul>

            <h3 className="text-xl font-medium mb-3 text-[var(--text-primary)]">3.3 Technical Data</h3>
            <ul className="list-disc pl-6 mb-4 text-[var(--text-secondary)] space-y-2">
              <li>IP address and geolocation (country/region only)</li>
              <li>Device information (browser, OS, device type)</li>
              <li>Cookies and similar tracking technologies</li>
              <li>Session data and timestamps</li>
            </ul>
          </section>

          {/* How We Use Your Information */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">4. How We Use Your Information</h2>
            <ul className="list-disc pl-6 text-[var(--text-secondary)] space-y-2">
              <li><strong className="text-[var(--text-primary)]">Service Delivery:</strong> To provide, maintain, and improve our video streaming platform</li>
              <li><strong className="text-[var(--text-primary)]">Personalization:</strong> To recommend content based on your preferences and viewing history</li>
              <li><strong className="text-[var(--text-primary)]">Communication:</strong> To send notifications about your account and service updates</li>
              <li><strong className="text-[var(--text-primary)]">Security:</strong> To detect fraud, prevent abuse, and protect user safety</li>
              <li><strong className="text-[var(--text-primary)]">Analytics:</strong> To understand usage patterns and improve user experience</li>
              <li><strong className="text-[var(--text-primary)]">Legal Compliance:</strong> To comply with applicable laws and regulations</li>
            </ul>
          </section>

          {/* Data Sharing */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">5. Data Sharing and Disclosure</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              <strong className="text-[var(--text-primary)]">We do NOT sell your personal information.</strong> We may share data only in the following circumstances:
            </p>
            <ul className="list-disc pl-6 text-[var(--text-secondary)] space-y-2">
              <li><strong className="text-[var(--text-primary)]">Service Providers:</strong> Trusted third parties who help us operate (hosting, CDN, analytics) under strict confidentiality agreements</li>
              <li><strong className="text-[var(--text-primary)]">Legal Requirements:</strong> When required by law or to protect rights, safety, and property</li>
              <li><strong className="text-[var(--text-primary)]">Business Transfers:</strong> In case of merger, acquisition, or sale of assets (users will be notified)</li>
              <li><strong className="text-[var(--text-primary)]">Public Content:</strong> Videos you upload, comments, and public profile information are visible to other users</li>
            </ul>
          </section>

          {/* Cookies */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">6. Cookies and Tracking Technologies</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              We use cookies and similar technologies to:
            </p>
            <ul className="list-disc pl-6 text-[var(--text-secondary)] space-y-2 mb-4">
              <li>Keep you logged in (authentication cookies)</li>
              <li>Remember your preferences (theme, language, etc.)</li>
              <li>Analyze site traffic and usage patterns</li>
              <li>Prevent fraud and improve security</li>
            </ul>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              You can control cookies through your browser settings. Note that disabling cookies may affect 
              site functionality.
            </p>
          </section>

          {/* Data Security */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">7. Data Security</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              We implement industry-standard security measures to protect your data:
            </p>
            <ul className="list-disc pl-6 text-[var(--text-secondary)] space-y-2">
              <li>HTTPS encryption for all data transmission</li>
              <li>Bcrypt password hashing with salt</li>
              <li>JWT-based authentication</li>
              <li>Regular security audits and updates</li>
              <li>Access controls and monitoring</li>
            </ul>
            <p className="text-[var(--text-secondary)] leading-relaxed mt-4">
              However, no method of transmission over the internet is 100% secure. We cannot guarantee 
              absolute security but continuously work to improve our protections.
            </p>
          </section>

          {/* Your Rights (GDPR) */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">8. Your Rights (GDPR Compliance)</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              If you are in the EU/EEA, you have the following rights:
            </p>
            <ul className="list-disc pl-6 text-[var(--text-secondary)] space-y-2">
              <li><strong className="text-[var(--text-primary)]">Access:</strong> Request a copy of your personal data</li>
              <li><strong className="text-[var(--text-primary)]">Rectification:</strong> Correct inaccurate or incomplete data</li>
              <li><strong className="text-[var(--text-primary)]">Erasure:</strong> Request deletion of your data ("right to be forgotten")</li>
              <li><strong className="text-[var(--text-primary)]">Portability:</strong> Receive your data in a structured, machine-readable format</li>
              <li><strong className="text-[var(--text-primary)]">Restriction:</strong> Limit how we use your data</li>
              <li><strong className="text-[var(--text-primary)]">Objection:</strong> Object to data processing for certain purposes</li>
            </ul>
            <p className="text-[var(--text-secondary)] leading-relaxed mt-4">
              To exercise these rights, contact us at{' '}
              <a href="mailto:privacy@velled.com" className="text-[var(--accent-primary)] hover:underline">
                privacy@velled.com
              </a>
            </p>
          </section>

          {/* Data Retention */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">9. Data Retention</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              We retain your data for as long as your account is active or as needed to provide services. 
              After account deletion, we may retain certain information for legal compliance, fraud prevention, 
              and dispute resolution (typically 30-90 days, except where legally required to keep longer).
            </p>
          </section>

          {/* Third-Party Links */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">10. Third-Party Links</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              Our service may contain links to external websites. We are not responsible for the privacy 
              practices of third-party sites. Please review their privacy policies before providing any 
              personal information.
            </p>
          </section>

          {/* Children's Privacy */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">11. Children's Privacy</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              Our service is <strong className="text-[var(--text-primary)]">strictly for adults 18+</strong>. 
              We do not knowingly collect data from minors. If you believe a minor has accessed our service, 
              please contact us immediately at{' '}
              <a href="mailto:legal@velled.com" className="text-[var(--accent-primary)] hover:underline">
                legal@velled.com
              </a>
            </p>
          </section>

          {/* Changes to Policy */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">12. Changes to This Policy</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              We may update this Privacy Policy periodically. Changes will be posted on this page with an 
              updated "Last Updated" date. Continued use of the service after changes constitutes acceptance 
              of the new policy. For significant changes, we will notify users via email or site notification.
            </p>
          </section>

          {/* Contact */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">13. Contact Us</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
              For questions about this Privacy Policy or to exercise your data rights, contact us:
            </p>
            <div className="bg-[var(--bg-secondary)] p-4 rounded-lg">
              <p className="text-[var(--text-secondary)] mb-2">
                <strong className="text-[var(--text-primary)]">Email:</strong>{' '}
                <a href="mailto:privacy@velled.com" className="text-[var(--accent-primary)] hover:underline">
                  privacy@velled.com
                </a>
              </p>
              <p className="text-[var(--text-secondary)] mb-2">
                <strong className="text-[var(--text-primary)]">Legal Inquiries:</strong>{' '}
                <a href="mailto:legal@velled.com" className="text-[var(--accent-primary)] hover:underline">
                  legal@velled.com
                </a>
              </p>
              <p className="text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Response Time:</strong> Within 30 days (as required by GDPR)
              </p>
            </div>
          </section>

        </div>

        {/* Footer Links */}
        <div className="mt-12 pt-6 border-t border-[var(--border-primary)] flex gap-6">
          <Link 
            href="/terms" 
            className="text-[var(--accent-primary)] hover:text-[var(--accent-hover)] text-sm"
          >
            Terms of Service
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
