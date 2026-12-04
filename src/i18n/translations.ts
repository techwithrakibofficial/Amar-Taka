const en = {
  'app.name': 'Amar Taka',
  'app.tagline': 'Personal Income & Expense Manager',
  'app.developer': 'TechSomadhan',
  'app.version': 'Version 1.0.0',
  'app.offline': 'Offline-first · Privacy friendly',

  'common.currency': 'BDT',
  'common.comingSoon': 'Coming soon',
  'common.seeAll': 'See all',
  'common.auto': 'Auto',
  'common.active': 'Active',

  'nav.home': 'Home',
  'nav.ledger': 'Ledger',
  'nav.reports': 'Reports',
  'nav.settings': 'Settings',

  'home.welcome': 'Welcome back',
  'home.balance': 'Total balance',
  'home.balanceHint': 'Across all wallets',
  'home.thisMonth': 'This month',
  'home.income': 'Income',
  'home.expense': 'Expense',
  'home.savings': 'Savings',
  'home.quickActions': 'Quick actions',
  'home.addIncome': 'Add income',
  'home.addExpense': 'Add expense',
  'home.recent': 'Recent transactions',
  'home.emptyTitle': 'No transactions yet',
  'home.emptyBody':
    'Your income and expense entries will appear here once the ledger is connected.',
  'home.planBadge': 'Module 1 complete',
  'home.planTitle': 'Foundation is ready',
  'home.planBody':
    'Bilingual shell, glass design system and smart effects are live. The full BDT ledger arrives in Module 2.',
  'home.footer': 'Built with care for your everyday money.',

  'ledger.title': 'Ledger',
  'ledger.subtitle': 'Every taka, clearly tracked.',
  'ledger.emptyTitle': 'The ledger opens in Module 2',
  'ledger.emptyBody':
    'Income, expense, categories, recurring entries and search will be available here.',
  'ledger.badge': 'Module 2',
  'ledger.f1': 'Income & expense entries',
  'ledger.f2': 'Custom categories',
  'ledger.f3': 'Recurring entries',
  'ledger.f4': 'Search & filters',
  'ledger.f5': 'JSON & CSV backup',

  'reports.title': 'Reports',
  'reports.subtitle': 'Understand where your money goes.',
  'reports.emptyTitle': 'Charts are on the way',
  'reports.emptyBody':
    'Monthly summaries and animated insights will be unlocked with the ledger.',
  'reports.badge': 'Module 2',
  'reports.f1': 'Monthly summary',
  'reports.f2': 'Animated charts',
  'reports.f3': 'Category breakdown',
  'reports.f4': 'Export reports',

  'settings.title': 'Settings',
  'settings.subtitle': 'Make Amar Taka feel like yours.',
  'settings.language': 'Language',
  'settings.languageHint': 'Switch between Bangla and English instantly.',
  'settings.effects': 'Visual effects',
  'settings.effectsHint':
    'Control blur, motion and glow. Heavy effects downgrade automatically on low-RAM devices or battery saver.',
  'settings.effectsAutoNote':
    'Auto fallback is on. We protect speed and battery on this device.',
  'settings.about': 'About',
  'settings.aboutBody':
    'Amar Taka is a personal income and expense manager built for Bangladesh. Works offline-first and keeps your data on your device.',
  'settings.package': 'Package',
  'settings.developer': 'Developer',
  'settings.version': 'Version',
  'settings.cloud': 'Cloud sync',
  'settings.cloudReady': 'Configured',
  'settings.cloudOff': 'Offline only',
  'settings.privacyTitle': 'Privacy first',
  'settings.privacyBody':
    'No ads, no background tracking. Cloud sync will always be optional.',
  'settings.module': 'Progress',
  'settings.moduleValue': 'Module 1 of 5 · 20%',

  'effects.title': 'Smart visual effects',
  'effects.subtitle': 'Full glass, balanced lite, or maximum battery.',
  'effects.full': 'Full',
  'effects.fullDesc': 'Blur, aurora glow and smooth motion.',
  'effects.lite': 'Lite',
  'effects.liteDesc': 'Reduced blur and lighter transitions.',
  'effects.off': 'Off',
  'effects.offDesc': 'No blur or animation. Best for battery.',
  'effects.current': 'Active mode',
  'effects.autoApplied': 'Auto fallback applied',
  'effects.autoReasonLowRam': 'Low-RAM device detected, so heavy effects were reduced.',
  'effects.autoReasonBattery': 'Battery saver is active, so effects were reduced.',
  'effects.autoReasonMotion':
    'Reduced motion is requested by the system, so effects were reduced.',
  'effects.autoReasonMultiple': 'Device limits detected, so effects were reduced.',
  'effects.manual': 'Chosen manually',

  'footer.madeBy': 'Made by',
  'footer.rights': 'All rights reserved.',
} as const

export type TranslationKey = keyof typeof en

const bn: Record<TranslationKey, string> = {
  'app.name': 'আমার টাকা',
  'app.tagline': 'ব্যক্তিগত আয় ও ব্যয় ব্যবস্থাপনা',
  'app.developer': 'টেকসমাধান',
  'app.version': 'সংস্করণ ১.০.০',
  'app.offline': 'অফলাইন-ফার্স্ট · গোপনীয়তা বান্ধব',

  'common.currency': 'টাকা',
  'common.comingSoon': 'শীঘ্রই আসছে',
  'common.seeAll': 'সব দেখুন',
  'common.auto': 'স্বয়ংক্রিয়',
  'common.active': 'সক্রিয়',

  'nav.home': 'হোম',
  'nav.ledger': 'লেনদেন',
  'nav.reports': 'রিপোর্ট',
  'nav.settings': 'সেটিংস',

  'home.welcome': 'স্বাগতম',
  'home.balance': 'মোট ব্যালেন্স',
  'home.balanceHint': 'সব ওয়ালেট মিলিয়ে',
  'home.thisMonth': 'এই মাসে',
  'home.income': 'আয়',
  'home.expense': 'ব্যয়',
  'home.savings': 'সঞ্চয়',
  'home.quickActions': 'দ্রুত কাজ',
  'home.addIncome': 'আয় যোগ করুন',
  'home.addExpense': 'ব্যয় যোগ করুন',
  'home.recent': 'সাম্প্রতিক লেনদেন',
  'home.emptyTitle': 'এখনো কোনো লেনদেন নেই',
  'home.emptyBody':
    'লেনদেন যুক্ত হলে আপনার আয় ও ব্যয়ের হিসাব এখানে দেখা যাবে।',
  'home.planBadge': 'মডিউল ১ সম্পন্ন',
  'home.planTitle': 'ফাউন্ডেশন প্রস্তুত',
  'home.planBody':
    'দ্বিভাষিক শেল, গ্লাস ডিজাইন সিস্টেম ও স্মার্ট ইফেক্ট চালু হয়েছে। পূর্ণ টাকার হিসাব আসছে মডিউল ২-এ।',
  'home.footer': 'আপনার প্রতিদিনের টাকার যত্নে তৈরি।',

  'ledger.title': 'লেনদেন',
  'ledger.subtitle': 'প্রতিটি টাকা, স্পষ্ট হিসাবে।',
  'ledger.emptyTitle': 'লেনদেন খুলবে মডিউল ২-এ',
  'ledger.emptyBody':
    'আয়, ব্যয়, ক্যাটাগরি, পুনরাবৃত্তি এন্ট্রি ও সার্চ এখানে পাওয়া যাবে।',
  'ledger.badge': 'মডিউল ২',
  'ledger.f1': 'আয়-ব্যয় এন্ট্রি',
  'ledger.f2': 'কাস্টম ক্যাটাগরি',
  'ledger.f3': 'পুনরাবৃত্তি এন্ট্রি',
  'ledger.f4': 'সার্চ ও ফিল্টার',
  'ledger.f5': 'JSON ও CSV ব্যাকআপ',

  'reports.title': 'রিপোর্ট',
  'reports.subtitle': 'জানুন আপনার টাকা কোথায় যাচ্ছে।',
  'reports.emptyTitle': 'চার্ট আসছে শীঘ্রই',
  'reports.emptyBody':
    'মাসিক সারাংশ ও অ্যানিমেটেড ইনসাইট লেনদেনের সাথে চালু হবে।',
  'reports.badge': 'মডিউল ২',
  'reports.f1': 'মাসিক সারাংশ',
  'reports.f2': 'অ্যানিমেটেড চার্ট',
  'reports.f3': 'ক্যাটাগরি বিশ্লেষণ',
  'reports.f4': 'রিপোর্ট এক্সপোর্ট',

  'settings.title': 'সেটিংস',
  'settings.subtitle': 'আমার টাকা-কে আপনার মতো সাজিয়ে নিন।',
  'settings.language': 'ভাষা',
  'settings.languageHint': 'বাংলা ও ইংরেজির মধ্যে সাথে সাথে বদলান।',
  'settings.effects': 'ভিজ্যুয়াল ইফেক্ট',
  'settings.effectsHint':
    'ব্লার, মোশন ও গ্লো নিয়ন্ত্রণ করুন। কম র‍্যাম ডিভাইস বা ব্যাটারি সেভারে ভারী ইফেক্ট স্বয়ংক্রিয়ভাবে কমে যায়।',
  'settings.effectsAutoNote':
    'অটো ফলব্যাক চালু। এই ডিভাইসে গতি ও ব্যাটারি বাঁচানো হচ্ছে।',
  'settings.about': 'পরিচিতি',
  'settings.aboutBody':
    'আমার টাকা বাংলাদেশের জন্য তৈরি ব্যক্তিগত আয়-ব্যয় ব্যবস্থাপক। এটি অফলাইন-ফার্স্ট ও আপনার ডেটা আপনার ডিভাইসেই রাখে।',
  'settings.package': 'প্যাকেজ',
  'settings.developer': 'ডেভেলপার',
  'settings.version': 'সংস্করণ',
  'settings.cloud': 'ক্লাউড সিঙ্ক',
  'settings.cloudReady': 'কনফিগার করা',
  'settings.cloudOff': 'শুধু অফলাইন',
  'settings.privacyTitle': 'গোপনীয়তা প্রথমে',
  'settings.privacyBody':
    'কোনো বিজ্ঞাপন নেই, ব্যাকগ্রাউন্ড ট্র্যাকিং নেই। ক্লাউড সিঙ্ক সবসময় ঐচ্ছিক।',
  'settings.module': 'অগ্রগতি',
  'settings.moduleValue': 'মডিউল ১/৫ · ২০%',

  'effects.title': 'স্মার্ট ভিজ্যুয়াল ইফেক্ট',
  'effects.subtitle': 'পূর্ণ গ্লাস, ভারসাম্যপূর্ণ লাইট, বা সর্বোচ্চ ব্যাটারি।',
  'effects.full': 'পূর্ণ',
  'effects.fullDesc': 'ব্লার, অরোরা গ্লো ও মসৃণ মোশন।',
  'effects.lite': 'লাইট',
  'effects.liteDesc': 'কম ব্লার ও হালকা ট্রানজিশন।',
  'effects.off': 'বন্ধ',
  'effects.offDesc': 'ব্লার বা অ্যানিমেশন নেই। ব্যাটারির জন্য সেরা।',
  'effects.current': 'সক্রিয় মোড',
  'effects.autoApplied': 'অটো ফলব্যাক চালু',
  'effects.autoReasonLowRam': 'কম-র‍্যাম ডিভাইস শনাক্ত হয়েছে, তাই ভারী ইফেক্ট কমানো হয়েছে।',
  'effects.autoReasonBattery': 'ব্যাটারি সেভার চালু, তাই ইফেক্ট কমানো হয়েছে।',
  'effects.autoReasonMotion': 'সিস্টেমে কম মোশন চাওয়া হয়েছে, তাই ইফেক্ট কমানো হয়েছে।',
  'effects.autoReasonMultiple': 'ডিভাইসের সীমাবদ্ধতা পাওয়া গেছে, তাই ইফেক্ট কমানো হয়েছে।',
  'effects.manual': 'ম্যানুয়ালি নির্বাচিত',

  'footer.madeBy': 'নির্মাণে',
  'footer.rights': 'সর্বস্বত্ব সংরক্ষিত।',
}

export const translations = { en, bn } as const

export type Language = keyof typeof translations

export const LANGUAGE_LABELS: Record<Language, string> = {
  bn: 'বাংলা',
  en: 'English',
}
