import type { CompareRow, pricingVi } from './vi'

export const pricingEn: typeof pricingVi = {
  heroSubtitle:
    'Every component ships with full source code. Tune live in Studio and add to your app.',
  billingLabel: 'Choose billing cycle',
  billingYearly: 'Yearly',
  billingMonthly: 'Monthly',
  saveBadge: '-30%',
  freeBadge: 'Free forever',
  freePrice: '$0',
  freePeriod: '/ forever',
  freeCaption: 'Explore Studio and install every Free component.',
  createFree: 'Create a Free account',
  proBadge: 'Most popular',
  demoBadge: 'Demo pricing',
  proYearlyPrice: '$59',
  proYearlyStrike: '$84',
  proYearlyPeriod: '/ year',
  proYearlyCaption: 'Save $25 a year (~$4.90/month).',
  proMonthlyPrice: '$7',
  proMonthlyPeriod: '/ month',
  proMonthlyCaption: 'Flexible monthly access, cancel any time.',
  billingFootnote: 'Reference prices shown in simulation mode. No real checkout yet.',
  proStatus: 'Payments not open',
  freePoints: [
    'Preview and tune every component in Studio',
    'Install all Free-labeled components with no limit',
    'Clean MIT source for Light and Dark modes',
    'Ready for personal, commercial and client projects',
  ],
  proPoints: [
    'Everything included in Free',
    'Unlock installs for all 23+ Pro components',
    'Get every new Pro component release',
    'Physics, audio and 3D motion',
    'Installed source is yours to use forever',
  ],
  currentPlan: 'Current plan',
  signInForPro: 'Sign in to use Pro',
  compareHeading: 'What you get',
  includedLabel: 'Included',
  notIncludedLabel: 'Not included',
  compareRows: [
    {
      label: 'Full source code',
      free: 'Free tier',
      pro: 'All 23+',
    },
    {
      label: 'Live preview & tuning in Studio',
      free: 'All 23+',
      pro: 'All 23+',
    },
    {
      label: 'One-command CLI install into codebase',
      free: 'Free tier',
      pro: 'All 23+',
    },
    {
      label: 'Commercial & client projects',
      free: true,
      pro: true,
    },
    {
      label: 'Every new Pro component release',
      free: false,
      pro: true,
    },
    {
      label: 'Light / Dark themes & VI / EN copy',
      free: true,
      pro: true,
    },
    {
      label: 'Installed code keeps running after expiry',
      free: true,
      pro: true,
    },
  ] as CompareRow[],
  faqHeading: 'Frequently asked questions',
  faqs: [
    {
      id: 'free',
      question: 'What stays free?',
      answer:
        'You can preview and tune every component live in Studio and install every Free-labeled component under the MIT license at no cost.',
    },
    {
      id: 'pro',
      question: 'What does Pro unlock?',
      answer:
        'Pro unlocks installing every Pro component along with all new Pro releases and updates published while your membership is active.',
    },
    {
      id: 'expiry',
      question: 'What happens to installed code when Pro ends?',
      answer:
        'No. Installed code stays in your project and keeps running forever. Only new Pro installs and pulls pause.',
    },
    {
      id: 'commercial',
      question: 'Can I use components for commercial client work?',
      answer:
        'Yes. You can customize Free and Pro components and ship them in commercial and client projects. The source of Pro releases under the Luva Pro License may not be resold or shared.',
    },
    {
      id: 'billing',
      question: 'How does billing work now?',
      answer:
        'Monthly and yearly prices shown here are demo reference rates. Upgrading runs in simulation mode with no real charge.',
    },
  ],
}
