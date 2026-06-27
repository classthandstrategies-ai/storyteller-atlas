import {
  Database,
  Settings,
  Handshake,
  Scale,
  Cookie,
  Lock,
  Baby,
  FileText,
  Mail,
  type LucideIcon,
} from "lucide-react";

export const metadata = {
  title: "Privacy | Storyteller Atlas",
  description:
    "Your data — we collect as little as possible, never sell it, and tell you plainly what's stored and why.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-ink-50">
      <div className="bg-ink-900 px-6 py-14">
        <div className="mx-auto max-w-3xl">
          <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-teal-300">
            Your data
          </p>
          <h1
            className="text-4xl font-bold text-white"
            style={{ fontFamily: "Georgia, serif" }}
          >
            What we keep, and what we don&apos;t
          </h1>
          <p className="mt-2 text-teal-300">Last updated: June 2025</p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl space-y-10 px-6 py-12">
        <p className="border-l-4 border-saffron-500 pl-4 text-base leading-relaxed text-ink-900">
          We collect as little as possible, never sell it, and tell you plainly
          what&apos;s stored and why. This policy explains what data we keep,
          how we use it, and the rights you hold over it.
        </p>

        <Section Icon={Database} title="1. Data We Collect">
          <Item subtitle="Account Information">
            When you register, we collect your email address, display name, and
            optionally a profile photograph. Passwords are never stored in plain
            text.
          </Item>
          <Item subtitle="Contributed Content">
            Stories, elder profiles, walking tours, photographs, corrections,
            and tags you submit are stored and may be publicly visible once
            approved.
          </Item>
          <Item subtitle="Usage Data">
            We collect anonymised usage logs (page views, feature usage) to
            improve the platform. We do not use invasive tracking,
            fingerprinting, or advertising trackers.
          </Item>
          <Item subtitle="Device Information">
            We may log browser type and approximate location (country/state) for
            security monitoring.
          </Item>
        </Section>

        <Section Icon={Settings} title="2. How We Use Your Data">
          <Item subtitle="Providing the Service">
            Your email manages your account, sends opted-in notifications, and
            enables account recovery.
          </Item>
          <Item subtitle="Attribution">
            Your display name appears on stories you publish, crediting your
            work to the community.
          </Item>
          <Item subtitle="Platform Improvement">
            Anonymised usage data helps us understand what works and what needs
            improvement.
          </Item>
          <Item subtitle="Safety and Moderation">
            We may use account and activity data to investigate reports of abuse
            or guideline violations.
          </Item>
          <Item subtitle="We Do NOT">
            Sell your personal data, use it for advertising profiles, or share
            your email without consent.
          </Item>
        </Section>

        <Section Icon={Handshake} title="3. Data Sharing">
          <Item subtitle="Infrastructure Providers">
            We use Supabase (database and auth) and Vercel (hosting). Both are
            trusted providers. Your data is processed within their
            infrastructure.
          </Item>
          <Item subtitle="Public Content">
            Published stories and elder profiles are publicly accessible. Do not
            publish information about living individuals without their consent.
          </Item>
          <Item subtitle="Legal Requirements">
            We may disclose data if required by valid legal process. We will
            notify you where legally permitted.
          </Item>
        </Section>

        <Section Icon={Scale} title="4. Your Rights">
          <Item subtitle="Access">
            View all your contributions and account data in your profile. Email
            us to request a full data export.
          </Item>
          <Item subtitle="Correction">
            Update your profile information at any time from your account
            settings.
          </Item>
          <Item subtitle="Deletion">
            Request account deletion by emailing privacy@storytelleratlas.in. We
            delete personal data within 30 days. Anonymised contributions may
            remain to preserve the historical record.
          </Item>
          <Item subtitle="Opt-Out">
            Unsubscribe from email notifications in account settings at any
            time.
          </Item>
          <Item subtitle="Portability">
            Request a machine-readable export of all data associated with your
            account.
          </Item>
        </Section>

        <Section Icon={Cookie} title="5. Cookies and Storage">
          <Item subtitle="Session Cookies">
            We use session cookies to keep you logged in. These are essential
            and cannot be disabled without logging out.
          </Item>
          <Item subtitle="Local Preferences">
            UI preferences (e.g. dark mode) may be stored in browser local
            storage. This never leaves your device.
          </Item>
          <Item subtitle="No Third-Party Tracking">
            We do not use Google Analytics, Meta Pixel, or any advertising
            tracking cookies.
          </Item>
        </Section>

        <Section Icon={Lock} title="6. Data Security">
          <Item subtitle="Encryption">
            All data is transmitted over HTTPS. Passwords are hashed using
            industry-standard methods.
          </Item>
          <Item subtitle="Access Controls">
            Only authorised team members can access production data, and only
            for legitimate purposes.
          </Item>
          <Item subtitle="Breach Notification">
            In the event of a breach affecting your data, we will notify you
            within 72 hours of becoming aware.
          </Item>
        </Section>

        <Section Icon={Baby} title="7. Children's Privacy">
          <Item subtitle="Age Requirement">
            Storyteller Atlas is not directed at children under 13. We do not
            knowingly collect information from children. If you believe a child
            has created an account, contact us immediately.
          </Item>
        </Section>

        <Section Icon={FileText} title="8. Changes to This Policy">
          <Item subtitle="Notification of Changes">
            We will notify registered users of significant changes via email and
            platform notice at least 14 days before changes take effect.
          </Item>
        </Section>

        <Section Icon={Mail} title="9. Contact Us">
          <Item subtitle="Privacy Queries">
            For any privacy-related questions or requests, email
            privacy@storytelleratlas.in. We aim to respond within 5 business
            days.
          </Item>
        </Section>

        <div className="border-t border-teal-200 pt-8 text-center">
          <p className="text-sm text-teal-600">
            Storyteller Atlas &middot; privacy@storytelleratlas.in
          </p>
          <p className="mt-1 text-xs text-teal-400">Effective June 2025</p>
        </div>
      </div>
    </div>
  );
}

function Section({
  Icon,
  title,
  children,
}: {
  Icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2
        className="mb-4 flex items-center gap-2.5 text-xl font-bold text-ink-900"
        style={{ fontFamily: "Georgia, serif" }}
      >
        <Icon
          className="h-5 w-5 shrink-0 text-saffron-600"
          strokeWidth={1.75}
        />
        <span>{title}</span>
      </h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Item({
  subtitle,
  children,
}: {
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-teal-100 bg-white p-4">
      <p className="mb-1 text-sm font-semibold text-maroon-500">{subtitle}</p>
      <p className="text-sm leading-relaxed text-ink-900">{children}</p>
    </div>
  );
}
