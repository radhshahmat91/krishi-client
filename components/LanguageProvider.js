'use client';

import { createContext, useContext, useEffect, useState } from 'react';

const DICTIONARY = {
  en: {
    home: 'Home', batches: 'Harvest Batches', ai: 'AI Assistant', about: 'About',
    login: 'Login', register: 'Register', dashboard: 'Dashboard', logout: 'Logout',
    heroTitle: 'Pre-order This Season\u2019s Harvest, Straight From the Farmer',
    heroSubtitle: 'Verified farmer groups list their upcoming harvest. You pre-order the kilograms you need, pay securely online, and receive fresh produce after harvest — no middlemen, fair prices for everyone.',
    browseHarvests: 'Browse Harvests', sellHarvest: 'Sell Your Harvest',
    openBatches: 'Open Harvest Batches', howItWorks: 'How KrishiHaat Works',
    cropsInSeason: 'Crops in Season',
  },
  bn: {
    home: 'হোম', batches: 'ফসলের ব্যাচ', ai: 'AI সহকারী', about: 'আমাদের সম্পর্কে',
    login: 'লগইন', register: 'রেজিস্টার', dashboard: 'ড্যাশবোর্ড', logout: 'লগআউট',
    heroTitle: 'এই মৌসুমের ফসল প্রি-অর্ডার করুন, সরাসরি কৃষকের কাছ থেকে',
    heroSubtitle: 'যাচাইকৃত কৃষক দল তাদের আসন্ন ফসল তালিকাভুক্ত করে। আপনি প্রয়োজনীয় কেজি প্রি-অর্ডার করুন, অনলাইনে নিরাপদে পেমেন্ট করুন, আর ফসল তোলার পর পেয়ে যান তাজা পণ্য — মধ্যস্বত্বভোগী ছাড়াই, সবার জন্য ন্যায্য দামে।',
    browseHarvests: 'ফসল দেখুন', sellHarvest: 'আপনার ফসল বিক্রি করুন',
    openBatches: 'চলমান ফসলের ব্যাচ', howItWorks: 'কৃষিহাট যেভাবে কাজ করে',
    cropsInSeason: 'মৌসুমের ফসল',
  },
};

const LanguageContext = createContext({ lang: 'en', t: DICTIONARY.en, toggleLang: () => {} });

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en');
  useEffect(() => {
    const saved = localStorage.getItem('krishihaat-lang');
    if (saved === 'bn' || saved === 'en') setLang(saved);
  }, []);
  const toggleLang = () => {
    setLang((prev) => {
      const next = prev === 'en' ? 'bn' : 'en';
      localStorage.setItem('krishihaat-lang', next);
      return next;
    });
  };
  return (
    <LanguageContext.Provider value={{ lang, t: DICTIONARY[lang], toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
