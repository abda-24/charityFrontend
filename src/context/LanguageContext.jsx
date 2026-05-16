import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

const LanguageContext = createContext(null);

const RTL_LANGS = ['ar'];

export const LanguageProvider = ({ children }) => {
  const { i18n } = useTranslation();
  const [language, setLanguage] = useState(i18n.language?.split('-')[0] || 'ar');

  const isRTL = RTL_LANGS.includes(language);

  useEffect(() => {
    const root = document.documentElement;
    root.dir = isRTL ? 'rtl' : 'ltr';
    root.lang = language;
  }, [language, isRTL]);

  const changeLanguage = useCallback(
    (lang) => {
      i18n.changeLanguage(lang);
      setLanguage(lang);
    },
    [i18n],
  );

  const toggleLanguage = useCallback(() => {
    changeLanguage(language === 'ar' ? 'en' : 'ar');
  }, [language, changeLanguage]);

  useEffect(() => {
    const onLangChange = (lng) => {
      const short = lng.split('-')[0];
      setLanguage(short);
    };
    i18n.on('languageChanged', onLangChange);
    return () => i18n.off('languageChanged', onLangChange);
  }, [i18n]);

  return (
    <LanguageContext.Provider value={{ language, isRTL, changeLanguage, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
};
