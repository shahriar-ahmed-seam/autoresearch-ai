'use client';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Check, Sparkles, Zap, Building2 } from 'lucide-react';
import clsx from 'clsx';

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: 'forever',
    icon: Sparkles,
    desc: 'For trying things out and the occasional report.',
    credits: '10 credits',
    cta: 'Start free',
    highlight: false,
    features: [
      '10 research credits',
      'All 5 AI agents',
      'APA & IEEE citations',
      'Markdown export',
      'Live progress view',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$19',
    period: 'per month',
    icon: Zap,
    desc: 'For students and professionals who research often.',
    credits: '200 credits / month',
    cta: 'Upgrade to Pro',
    highlight: true,
    features: [
      '200 research credits / month',
      'Everything in Free',
      'PDF & print-ready export',
      'Priority generation queue',
      'Full source reliability breakdown',
      'Report history & search',
    ],
  },
  {
    id: 'team',
    name: 'Team',
    price: '$79',
    period: 'per month',
    icon: Building2,
    desc: 'For labs, classes, and research teams.',
    credits: '1,000 credits / month',
    cta: 'Contact sales',
    highlight: false,
    features: [
      '1,000 shared credits / month',
      'Everything in Pro',
      'Up to 10 team members',
      'Shared report workspace',
      'Centralized billing',
      'Priority support',
    ],
  },
];

const faqs = [
  { q: 'What is a credit?', a: 'One credit generates one complete research report — planning, searching, source vetting, writing, and citations included.' },
  { q: 'Do unused credits roll over?', a: 'Free credits are one-time. On Pro and Team, your monthly allotment refreshes each billing cycle.' },
  { q: 'Can I change plans later?', a: 'Yes. Upgrade, downgrade, or cancel anytime from your dashboard — changes take effect on the next cycle.' },
  { q: 'What sources does it use?', a: 'AutoResearch pulls from Wikipedia, Semantic Scholar, and DuckDuckGo, then scores each source for reliability before writing.' },
];

export default function PricingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <p className="text-brand-400 font-semibold text-sm uppercase tracking-wider mb-3">Pricing</p>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Simple pricing that <span className="gradient-text">scales with you</span>
          </h1>
          <p className="text-white/45 text-lg max-w-xl mx-auto">
            Start free with 10 credits. Upgrade when you need more research firepower.
          </p>
        </div>

        {/* Plans */}
        <div className="grid md:grid-cols-3 gap-6 mb-24">
          {plans.map(({ id, name, price, period, icon: Icon, desc, credits, cta, highlight, features }) => (
            <div
              key={id}
              className={clsx(
                'rounded-3xl p-8 relative flex flex-col',
                highlight
                  ? 'glass-card gradient-border shadow-2xl shadow-brand-500/10 md:-translate-y-3'
                  : 'glass-card glass-card-hover'
              )}
            >
              {highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-brand-500 text-white text-xs font-semibold tracking-wide">
                  MOST POPULAR
                </div>
              )}

              <div className="flex items-center gap-3 mb-4">
                <div className={clsx(
                  'w-11 h-11 rounded-xl flex items-center justify-center',
                  highlight ? 'bg-gradient-to-br from-brand-400 to-purple-600' : 'bg-white/5'
                )}>
                  <Icon className={clsx('w-5 h-5', highlight ? 'text-white' : 'text-brand-400')} />
                </div>
                <h2 className="text-xl font-bold">{name}</h2>
              </div>

              <div className="flex items-baseline gap-1.5 mb-1">
                <span className="text-4xl font-extrabold">{price}</span>
                <span className="text-white/40 text-sm">/ {period}</span>
              </div>
              <p className="text-brand-400 text-sm font-medium mb-4">{credits}</p>
              <p className="text-white/45 text-sm mb-6 leading-relaxed">{desc}</p>

              <Link
                href={user ? '/research' : '/register'}
                className={clsx(
                  'w-full py-3 rounded-xl font-semibold text-center transition-all mb-8',
                  highlight
                    ? 'bg-brand-500 hover:bg-brand-600 text-white hover:shadow-lg hover:shadow-brand-500/25'
                    : 'glass-card text-white/80 hover:text-white border border-white/10 hover:border-brand-400/30'
                )}
              >
                {cta}
              </Link>

              <ul className="space-y-3 mt-auto">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span className="text-white/60">{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-10">Frequently asked questions</h2>
          <div className="space-y-4">
            {faqs.map(({ q, a }) => (
              <div key={q} className="glass-card rounded-2xl p-6">
                <h3 className="font-semibold mb-2">{q}</h3>
                <p className="text-white/45 text-sm leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Note */}
        <p className="text-center text-white/25 text-xs mt-12 max-w-lg mx-auto">
          Pricing shown for demonstration. Billing integration (Stripe) is not yet enabled in this build —
          all accounts currently start on the Free plan.
        </p>
      </div>
    </div>
  );
}
