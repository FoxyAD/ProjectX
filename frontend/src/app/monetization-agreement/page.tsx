'use client';

export default function MonetizationAgreementPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8">Creator Monetization Agreement</h1>
        
        <div className="space-y-8 text-[var(--text-secondary)]">
          <section>
            <p className="text-lg text-[var(--text-primary)]">
              Last Updated: November 26, 2025
            </p>
            <p className="mt-4">
              This Creator Monetization Agreement ("Agreement") outlines the terms and conditions for content creators to earn revenue through our platform.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">1. Revenue Sharing Model</h2>
            <div className="space-y-3">
              <p><strong className="text-[var(--text-primary)]">Revenue Split:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>Creator:</strong> 70% of net revenue</li>
                <li><strong>Platform:</strong> 30% platform fee</li>
              </ul>
              
              <p className="mt-4"><strong className="text-[var(--text-primary)]">Revenue Sources:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Premium subscriptions (viewers paying for ad-free access)</li>
                <li>Pay-per-view content</li>
                <li>Tips and donations from viewers</li>
                <li>Subscription tiers (exclusive content access)</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">2. Payment Terms</h2>
            <div className="space-y-3">
              <p><strong className="text-[var(--text-primary)]">Payment Schedule:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Payouts are processed monthly</li>
                <li>Minimum payout threshold: $50 USD</li>
                <li>Payments issued between the 1st and 5th of each month</li>
                <li>Payment for earnings from the previous calendar month</li>
              </ul>
              
              <p className="mt-4"><strong className="text-[var(--text-primary)]">Payment Methods:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Bank transfer (ACH/Wire)</li>
                <li>PayPal</li>
                <li>Cryptocurrency (Bitcoin, Ethereum)</li>
                <li>Other methods as available</li>
              </ul>
              
              <p className="mt-4"><strong className="text-[var(--text-primary)]">Currency:</strong> All payments in USD unless otherwise agreed.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">3. Creator Eligibility</h2>
            <p>To qualify for monetization, you must:</p>
            <ul className="list-disc list-inside space-y-2 ml-4 mt-2">
              <li>Be at least 18 years old</li>
              <li>Comply with all Community Guidelines and Terms of Service</li>
              <li>Provide valid tax documentation (W-9 for US creators, W-8BEN for international)</li>
              <li>Maintain active creator status</li>
              <li>Upload original content or content you have rights to monetize</li>
              <li>Have no history of copyright violations or policy violations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">4. Platform Fees & Deductions</h2>
            <div className="space-y-3">
              <p><strong className="text-[var(--text-primary)]">The 30% platform fee covers:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Payment processing fees (credit cards, PayPal, etc.)</li>
                <li>Hosting and bandwidth costs</li>
                <li>Content delivery network (CDN) costs</li>
                <li>Platform maintenance and development</li>
                <li>Customer support</li>
                <li>Fraud prevention and security</li>
              </ul>
              
              <p className="mt-4"><strong className="text-[var(--text-primary)]">Additional Deductions:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Chargebacks and refunds (deducted from creator earnings)</li>
                <li>Applicable taxes (VAT, sales tax, etc.)</li>
                <li>Wire transfer fees (if applicable)</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">5. Tax Responsibilities</h2>
            <div className="space-y-3">
              <p><strong className="text-[var(--text-primary)]">Creators are responsible for:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Reporting all income to tax authorities</li>
                <li>Paying applicable income taxes</li>
                <li>Maintaining accurate records</li>
                <li>Providing tax documentation (1099-MISC or 1099-K for US creators)</li>
              </ul>
              
              <p className="mt-4"><strong className="text-[var(--text-primary)]">Platform will:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Provide annual tax statements</li>
                <li>Report earnings to tax authorities as required by law</li>
                <li>Collect W-9/W-8BEN forms</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">6. Content Ownership & Licensing</h2>
            <div className="space-y-3">
              <p><strong className="text-[var(--text-primary)]">Creator retains:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Full ownership of your content</li>
                <li>Right to distribute content elsewhere (non-exclusive)</li>
                <li>Copyright and intellectual property rights</li>
              </ul>
              
              <p className="mt-4"><strong className="text-[var(--text-primary)]">Creator grants platform:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Non-exclusive license to host, display, and distribute content</li>
                <li>Right to use content for promotional purposes (with attribution)</li>
                <li>Right to transcode, store, and deliver content</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">7. Prohibited Monetization Practices</h2>
            <p>The following are strictly prohibited:</p>
            <ul className="list-disc list-inside space-y-2 ml-4 mt-2">
              <li>Artificial inflation of views, likes, or engagement</li>
              <li>Click fraud or manipulation of metrics</li>
              <li>Misleading metadata or tags</li>
              <li>Spam or repetitive content</li>
              <li>Content that violates intellectual property rights</li>
              <li>Prohibited content as defined in Community Guidelines</li>
            </ul>
            <p className="mt-3 text-sm text-[var(--text-primary)]">
              <strong>Penalty:</strong> Violation may result in immediate suspension of monetization privileges, account termination, and forfeiture of unpaid earnings.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">8. Analytics & Reporting</h2>
            <p>Creators have access to:</p>
            <ul className="list-disc list-inside space-y-2 ml-4 mt-2">
              <li>Real-time earnings dashboard</li>
              <li>Video performance metrics (views, watch time, engagement)</li>
              <li>Revenue breakdown by source</li>
              <li>Historical earnings reports</li>
              <li>Audience demographics and insights</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">9. Termination & Account Closure</h2>
            <div className="space-y-3">
              <p><strong className="text-[var(--text-primary)]">Creator may:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Terminate agreement at any time with 30 days notice</li>
                <li>Receive final payout within 60 days of termination</li>
                <li>Remove content after agreement termination</li>
              </ul>
              
              <p className="mt-4"><strong className="text-[var(--text-primary)]">Platform may terminate for:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Violation of terms or Community Guidelines</li>
                <li>Fraudulent activity</li>
                <li>Repeated copyright infringement</li>
                <li>Inactivity (no uploads for 12+ months)</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">10. Liability & Indemnification</h2>
            <div className="space-y-3">
              <p><strong className="text-[var(--text-primary)]">Creator agrees to:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Indemnify platform against claims related to your content</li>
                <li>Assume liability for copyright infringement</li>
                <li>Maintain appropriate insurance (recommended)</li>
              </ul>
              
              <p className="mt-4"><strong className="text-[var(--text-primary)]">Platform liability:</strong></p>
              <p>Platform liability limited to unpaid earnings. We are not liable for lost profits, indirect damages, or consequential damages.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">11. Changes to Agreement</h2>
            <p>We reserve the right to modify this agreement with 30 days notice. Continued participation in the monetization program constitutes acceptance of changes.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">12. Dispute Resolution</h2>
            <div className="space-y-3">
              <p><strong className="text-[var(--text-primary)]">For payment disputes:</strong></p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Contact support within 30 days</li>
                <li>Provide detailed documentation</li>
                <li>Allow 14 business days for investigation</li>
              </ul>
              
              <p className="mt-4"><strong className="text-[var(--text-primary)]">Arbitration:</strong> Disputes will be resolved through binding arbitration in accordance with platform Terms of Service.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">13. Contact Information</h2>
            <p>For monetization inquiries:</p>
            <ul className="list-none space-y-2 ml-4 mt-2">
              <li>📧 Email: <a href="mailto:creators@velled.com" className="text-[var(--accent-primary)] hover:underline">creators@velled.com</a></li>
              <li>💰 Payment Support: <a href="mailto:payments@velled.com" className="text-[var(--accent-primary)] hover:underline">payments@velled.com</a></li>
              <li>📊 Analytics Help: <a href="mailto:analytics@velled.com" className="text-[var(--accent-primary)] hover:underline">analytics@velled.com</a></li>
            </ul>
          </section>

          <div className="mt-12 p-6 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg">
            <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-3">Acceptance</h3>
            <p className="text-sm">
              By checking "I accept the Monetization Agreement" during creator registration, you acknowledge that you have read, understood, and agree to be bound by this agreement.
            </p>
            <p className="mt-3 text-sm text-[var(--text-primary)]">
              <strong>Questions?</strong> Contact{' '}
              <a href="mailto:creators@velled.com" className="text-[var(--accent-primary)] hover:underline">
                creators@velled.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
