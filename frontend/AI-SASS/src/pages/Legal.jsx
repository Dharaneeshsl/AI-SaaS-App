import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getEnv } from '../config/env'
import Footer from '../components/Footer'

const LAST_UPDATED = 'December 17, 2026'

const ContactLine = () => {
  const email = getEnv('VITE_SUPPORT_EMAIL', '')
  return email
    ? <p>Contact us at <a className="text-blue-600 underline" href={`mailto:${email}`}>{email}</a>.</p>
    : <p>Contact us through the support channel listed on this website.</p>
}

const H2 = ({ children }) => <h2 className="mt-8 text-xl font-semibold text-gray-900">{children}</h2>
const List = ({ children }) => <ul className="list-disc space-y-1 pl-6">{children}</ul>

const LegalPage = ({ title, children }) => {
  useEffect(() => {
    document.title = `${title} — Quick AI`
    window.scrollTo(0, 0)
  }, [title])

  return (
    <>
      <main className="mx-auto max-w-3xl px-6 py-16 text-gray-700">
        <Link to="/" className="text-sm text-blue-600 underline">← Back to home</Link>
        <h1 className="mt-6 text-3xl font-semibold text-gray-900">{title}</h1>
        <p className="mt-2 text-sm text-gray-500">Last updated: {LAST_UPDATED}</p>
        <div className="mt-8 space-y-6 leading-relaxed">
          {children}
        </div>
      </main>
      <Footer />
    </>
  )
}

export const Terms = () => (
  <LegalPage title="Terms of Service">
    <p>These terms govern your use of Quick AI (the “Service”). By creating an account or using the Service, you agree to them.</p>

    <H2>1. The Service</H2>
    <p>Quick AI provides AI tools for writing articles, generating blog titles, reviewing resumes, generating images, and editing images. Outputs are produced by third-party AI models and may be inaccurate, incomplete, or unsuitable for your purpose. Review every output before you rely on it.</p>

    <H2>2. Accounts</H2>
    <p>You are responsible for your account and for activity under it. Provide accurate information and keep your sign-in credentials secure.</p>

    <H2>3. Plans, usage limits and billing</H2>
    <List>
      <li>The Free plan includes a limited number of generations per calendar month (UTC). Paid plans include a higher allowance.</li>
      <li>Allowances reset at the start of each calendar month and do not roll over. Failed generations are not counted.</li>
      <li>Paid subscriptions are billed in advance through our payment provider and renew automatically until cancelled. You can cancel at any time; access continues until the end of the paid period.</li>
    </List>

    <H2>4. Your content</H2>
    <p>You keep ownership of the content you submit and, to the extent permitted by law and by our AI providers’ terms, the outputs generated for you. You grant us the rights needed to process, store, and display your content to operate the Service. Creations are private unless you choose to publish them to the Community, where other users can view and like them. You can unpublish or delete your creations at any time.</p>

    <H2>5. Acceptable use</H2>
    <p>You must not use the Service to:</p>
    <List>
      <li>upload content you do not have the right to use, including images of other people without their consent;</li>
      <li>create unlawful, harassing, hateful, sexually explicit, or deceptive content, or content that infringes others’ rights;</li>
      <li>attempt to bypass usage limits, security controls, or the safety measures of our AI providers;</li>
      <li>resell or provide automated bulk access to the Service without our written permission.</li>
    </List>
    <p>We may remove published content and suspend accounts that violate these terms.</p>

    <H2>6. Availability</H2>
    <p>We work to keep the Service available but do not guarantee uninterrupted operation. Features and AI providers may change over time.</p>

    <H2>7. Disclaimers and limitation of liability</H2>
    <p>The Service is provided “as is” without warranties of any kind, to the extent permitted by law. To the extent permitted by law, our total liability for any claim relating to the Service is limited to the amount you paid us in the twelve months before the claim.</p>

    <H2>8. Changes</H2>
    <p>We may update these terms. If changes are material, we will notify you through the Service before they take effect. Continued use after that date means you accept the updated terms.</p>

    <H2>9. Contact</H2>
    <ContactLine />
  </LegalPage>
)

export const Privacy = () => (
  <LegalPage title="Privacy Policy">
    <p>This policy explains what information Quick AI collects, how it is used, and the choices you have.</p>

    <H2>1. Information we collect</H2>
    <List>
      <li><strong>Account information</strong> such as your name, email address, and subscription plan, provided through our sign-in provider.</li>
      <li><strong>Content you submit</strong>, including prompts, topics, resume text, and uploaded images.</li>
      <li><strong>Generated outputs</strong> and their settings (private or published), and likes on published creations.</li>
      <li><strong>Usage and technical data</strong> such as monthly generation counts, IP address (for abuse and rate-limit protection), and basic request logs.</li>
    </List>

    <H2>2. How we use information</H2>
    <List>
      <li>To provide the tools you request and save your creations.</li>
      <li>To enforce plan limits, prevent abuse, and keep the Service secure.</li>
      <li>To process payments and manage subscriptions.</li>
      <li>To respond to support requests.</li>
    </List>
    <p>We do not sell your personal information.</p>

    <H2>3. Service providers</H2>
    <p>We share information only as needed to run the Service, with:</p>
    <List>
      <li><strong>Clerk</strong> for authentication and subscription billing;</li>
      <li><strong>Anthropic</strong> for text generation and resume reviews (your prompt and submitted text are sent for processing);</li>
      <li><strong>OpenAI</strong> for image generation and image editing (your prompt and uploaded image are sent for processing);</li>
      <li>our database and hosting providers, which store and serve your data.</li>
    </List>
    <p>Each provider processes data under its own terms and privacy policy.</p>

    <H2>4. Public content</H2>
    <p>Creations you publish to the Community are visible to other users along with their like counts. Your identity is not shown with published creations. You can unpublish at any time.</p>

    <H2>5. Retention and deletion</H2>
    <p>We keep your creations until you delete them or close your account. Deleting a creation removes it from the Service; residual copies may remain in backups for a limited period. Monthly usage counts are kept to enforce plan limits.</p>

    <H2>6. Your rights</H2>
    <p>Depending on where you live, you may have the right to access, correct, export, or delete your personal information, or to object to certain processing. To make a request, contact us using the details below.</p>

    <H2>7. Security</H2>
    <p>We use encrypted connections, verified sign-in tokens, access controls on your creations, and rate limiting. No system is perfectly secure, so please use a strong, unique password.</p>

    <H2>8. Children</H2>
    <p>The Service is not intended for children under 13 (or the minimum age in your country), and we do not knowingly collect their information.</p>

    <H2>9. Changes and contact</H2>
    <p>We may update this policy and will note the date above. Material changes will be announced through the Service.</p>
    <ContactLine />
  </LegalPage>
)
