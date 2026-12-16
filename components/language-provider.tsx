'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type SiteLanguage = 'en' | 'hi';

type LanguageContextValue = {
  language: SiteLanguage;
  setLanguage: (language: SiteLanguage) => void;
  toggleLanguage: () => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

let hindi: Record<string, string> = {};

let hindiLoading: Promise<void> | null = null;

export function ensureHindi() {
  hindiLoading ??= import('./hindi-copy').then((mod) => {
    hindi = mod.hindi;
  });
  return hindiLoading;
}

const hindiMonths: Record<string, string> = {
  jan: 'जनवरी', january: 'जनवरी', feb: 'फ़रवरी', february: 'फ़रवरी', mar: 'मार्च', march: 'मार्च',
  apr: 'अप्रैल', april: 'अप्रैल', may: 'मई', jun: 'जून', june: 'जून', jul: 'जुलाई', july: 'जुलाई',
  aug: 'अगस्त', august: 'अगस्त', sep: 'सितंबर', sept: 'सितंबर', september: 'सितंबर', oct: 'अक्टूबर', october: 'अक्टूबर',
  nov: 'नवंबर', november: 'नवंबर', dec: 'दिसंबर', december: 'दिसंबर',
};

const patterns: Array<[RegExp, (...parts: string[]) => string]> = [
  [/^Step (\d+) of (\d+)$/, (_all, step, total) => `चरण ${step}, कुल ${total}`],
  [/^Step (\d+) of (\d+), (.+)$/, (_all, step, total, label) => `चरण ${step}, कुल ${total}: ${translateText(label)}`],
  [/^(\d+) days$/, (_all, count) => `${count} दिन`],
  [/^Use (.+)$/, (_all, name) => `${name} चुनें`],
  [/^Pay by (.+) · transaction (.+)$/, (_all, method, id) => `${translateText(method)} से भुगतान · लेनदेन ${id}`],
  [/^(\d+) \/ 3,000 characters.*$/, (_all, count) => `${count} / 3,000 अक्षर`],
  [/^(\d+) required items remaining$/, (_all, count) => `${count} आवश्यक जानकारी शेष`],
  [/^(\d+) days left$/, (_all, count) => `${count} दिन शेष`],
  [/^(\d+) days overdue$/, (_all, count) => `${count} दिन विलंब`],
  [/^Attached: (.+)$/, (_all, file) => `संलग्न: ${file}`],
  [/^Enter security code (.+)$/, (_all, code) => `सुरक्षा कोड ${code} दर्ज करें`],
  [/^(\d{1,2}) ([A-Za-z]+) (\d{4})$/, (_all, day, month, year) => `${day} ${hindiMonths[month.toLowerCase()] || month} ${year}`],
];

export function translateText(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return value;
  const direct = hindi[trimmed];
  let translated = direct;
  if (!translated) {
    for (const [pattern, replacement] of patterns) {
      const match = trimmed.match(pattern);
      if (match) {
        translated = replacement(...match);
        break;
      }
    }
  }
  if (!translated) return value;
  return value.replace(trimmed, translated);
}

const textOriginal = new WeakMap<Text, string>();
const attributeOriginal = new WeakMap<Element, Map<string, string>>();

function translateDocument(language: SiteLanguage) {
  const root = document.body;
  if (!root) return;
  let applying = false;

  const applyText = (node: Text) => {
    const current = node.nodeValue || '';
    const previousOriginal = textOriginal.get(node);
    if (language === 'en') {
      if (previousOriginal != null && current === translateText(previousOriginal) && current !== previousOriginal) node.nodeValue = previousOriginal;
      else textOriginal.set(node, current);
      return;
    }
    if (node.parentElement?.closest('script, style, [data-no-translate]')) return;
    const previousTranslation = previousOriginal == null ? null : translateText(previousOriginal);
    const source = previousOriginal != null && current === previousTranslation ? previousOriginal : current;
    textOriginal.set(node, source);
    const next = translateText(source);
    if (next !== current) node.nodeValue = next;
  };

  const applyAttributes = (element: Element) => {
    if (element.closest('[data-no-translate]')) return;
    const names = ['placeholder', 'aria-label', 'title'];
    const originals = attributeOriginal.get(element) || new Map<string, string>();
    names.forEach((name) => {
      const current = element.getAttribute(name);
      if (current == null) return;
      const previous = originals.get(name);
      if (language === 'en') {
        if (previous != null && current === translateText(previous) && current !== previous) element.setAttribute(name, previous);
        else originals.set(name, current);
        return;
      }
      const previousTranslation = previous == null ? null : translateText(previous);
      const source = previous != null && current === previousTranslation ? previous : current;
      originals.set(name, source);
      const next = translateText(source);
      if (next !== current) element.setAttribute(name, next);
    });
    attributeOriginal.set(element, originals);
  };

  const applyTree = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) applyText(node as Text);
    if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as Element;
      applyAttributes(element);
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let child = walker.nextNode();
      while (child) {
        if (child.nodeType === Node.TEXT_NODE) applyText(child as Text);
        else applyAttributes(child as Element);
        child = walker.nextNode();
      }
    }
  };

  applying = true;
  applyTree(root);
  applying = false;
  const observer = new MutationObserver((mutations) => {
    if (applying) return;
    applying = true;
    mutations.forEach((mutation) => {
      if (mutation.type === 'characterData') applyText(mutation.target as Text);
      mutation.addedNodes.forEach(applyTree);
      if (mutation.type === 'attributes') applyAttributes(mutation.target as Element);
    });
    applying = false;
  });
  observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title'] });
  return () => observer.disconnect();
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<SiteLanguage>('en');

  useEffect(() => {
    const saved = window.localStorage.getItem('rti-gov-language');
    if (saved !== 'hi') return;
    const frame = window.requestAnimationFrame(() => setLanguage('hi'));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let disconnect = () => {};
    (async () => {
      if (language === 'hi') {
        try { await ensureHindi(); }
        catch { if (!cancelled) setLanguage('en'); return; }
      }
      if (cancelled) return;
      document.documentElement.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      document.documentElement.dataset.language = language;
      window.localStorage.setItem('rti-gov-language', language);
      const stop = translateDocument(language);
      if (stop) disconnect = stop;
    })();
    return () => {
      cancelled = true;
      disconnect();
    };
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => ({
    language,
    setLanguage,
    toggleLanguage: () => setLanguage((current) => current === 'en' ? 'hi' : 'en'),
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used within LanguageProvider');
  return value;
}
