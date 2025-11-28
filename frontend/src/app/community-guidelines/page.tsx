'use client';

export default function CommunityGuidelinesPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8">Community Guidelines</h1>
        
        <div className="space-y-8 text-[var(--text-secondary)]">
          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">1. Content Standards</h2>
            <div className="space-y-3">
              <p><strong className="text-[var(--text-primary)]">Allowed Content:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Adult content featuring consenting adults (18+ years old)</li>
                <li>Content that complies with all applicable laws</li>
                <li>Original content or content you have rights to distribute</li>
                <li>Content that respects intellectual property rights</li>
              </ul>
              
              <p className="mt-4"><strong className="text-[var(--text-primary)]">Prohibited Content:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Content featuring minors (under 18 years old)</li>
                <li>Non-consensual content or deepfakes</li>
                <li>Content depicting violence, abuse, or exploitation</li>
                <li>Illegal content or content promoting illegal activities</li>
                <li>Content that violates third-party intellectual property rights</li>
                <li>Spam, malware, or deceptive content</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">2. Creator Responsibilities</h2>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Verify the age and consent of all performers in your content</li>
              <li>Maintain proper documentation (model releases, age verification)</li>
              <li>Accurately categorize and tag your content</li>
              <li>Respond to DMCA takedown notices within 24 hours</li>
              <li>Report any content that violates these guidelines</li>
              <li>Respect other creators and community members</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">3. User Conduct</h2>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Be respectful in comments and interactions</li>
              <li>Do not harass, bully, or threaten other users</li>
              <li>Do not share personal information of others</li>
              <li>Do not attempt to circumvent age verification</li>
              <li>Do not engage in spam or manipulation of metrics</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">4. Copyright & Intellectual Property</h2>
            <p>All content must be original or you must have explicit permission to distribute it. We respond to valid DMCA takedown notices and repeat infringers will have their accounts terminated.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">5. Privacy & Data Protection</h2>
            <p>We respect user privacy and comply with GDPR, CCPA, and other applicable data protection laws. Users have the right to access, modify, or delete their personal data.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">6. Enforcement</h2>
            <div className="space-y-3">
              <p><strong className="text-[var(--text-primary)]">Violations may result in:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Content removal</li>
                <li>Temporary account suspension</li>
                <li>Permanent account termination</li>
                <li>Legal action for severe violations</li>
              </ul>
              
              <p className="mt-4"><strong className="text-[var(--text-primary)]">Appeals:</strong> Users may appeal moderation decisions through our support system within 14 days.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">7. Reporting Violations</h2>
            <p>If you encounter content or behavior that violates these guidelines, please report it immediately through:</p>
            <ul className="list-disc list-inside space-y-2 ml-4 mt-2">
              <li>The "Report" button on content</li>
              <li>Email: <a href="mailto:abuse@velled.com" className="text-[var(--accent-primary)] hover:underline">abuse@velled.com</a></li>
              <li>DMCA notices: <a href="mailto:dmca@velled.com" className="text-[var(--accent-primary)] hover:underline">dmca@velled.com</a></li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">8. Updates to Guidelines</h2>
            <p>We reserve the right to update these guidelines at any time. Continued use of the platform constitutes acceptance of the updated guidelines.</p>
            <p className="mt-2 text-sm">Last updated: November 26, 2025</p>
          </section>

          <div className="mt-12 p-6 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg">
            <p className="text-sm">
              <strong className="text-[var(--text-primary)]">Questions?</strong> Contact us at{' '}
              <a href="mailto:support@velled.com" className="text-[var(--accent-primary)] hover:underline">
                support@velled.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
