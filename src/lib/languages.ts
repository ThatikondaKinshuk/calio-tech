// src/lib/languages.ts

export interface Language {
  code: string        // BCP-47
  name: string        // English name
  native: string      // Native script
  flag: string        // Flag emoji
  region: string      // Regional group
  greeting: string    // Colloquial greeting
}

export const LANGUAGES: Language[] = [
  // South Asia
  { code: 'ta-IN', name: 'Tamil',    native: 'தமிழ்',        flag: '🇮🇳', region: 'South Asia',   greeting: 'enna pa, sollu' },
  { code: 'hi-IN', name: 'Hindi',    native: 'हिन्दी',       flag: '🇮🇳', region: 'South Asia',   greeting: 'bol na yaar!' },
  { code: 'bn-BD', name: 'Bengali',  native: 'বাংলা',        flag: '🇧🇩', region: 'South Asia',   greeting: 'ki khobor?' },
  { code: 'pa-IN', name: 'Punjabi',  native: 'ਪੰਜਾਬੀ',      flag: '🇮🇳', region: 'South Asia',   greeting: 'ki haal hai?' },
  { code: 'ur-PK', name: 'Urdu',     native: 'اردو',         flag: '🇵🇰', region: 'South Asia',   greeting: 'kya chal raha hai?' },
  { code: 'mr-IN', name: 'Marathi',  native: 'मराठी',        flag: '🇮🇳', region: 'South Asia',   greeting: 'kay zhala?' },
  { code: 'gu-IN', name: 'Gujarati', native: 'ગુજરાતી',     flag: '🇮🇳', region: 'South Asia',   greeting: 'kem cho?' },
  { code: 'te-IN', name: 'Telugu',   native: 'తెలుగు',       flag: '🇮🇳', region: 'South Asia',   greeting: 'enti visheshalu?' },
  { code: 'kn-IN', name: 'Kannada',  native: 'ಕನ್ನಡ',       flag: '🇮🇳', region: 'South Asia',   greeting: 'enu vishaya?' },
  { code: 'ml-IN', name: 'Malayalam',native: 'മലയാളം',       flag: '🇮🇳', region: 'South Asia',   greeting: 'enthaa vishesham?' },
  { code: 'si-LK', name: 'Sinhala',  native: 'සිංහල',       flag: '🇱🇰', region: 'South Asia',   greeting: 'mokakda jananawa?' },
  { code: 'ne-NP', name: 'Nepali',   native: 'नेपाली',       flag: '🇳🇵', region: 'South Asia',   greeting: "k chha?" },

  // East & Southeast Asia
  { code: 'zh-CN', name: 'Mandarin',         native: '普通话',        flag: '🇨🇳', region: 'East & SE Asia', greeting: '咋啦，说说看！' },
  { code: 'zh-HK', name: 'Cantonese',        native: '廣東話',        flag: '🇭🇰', region: 'East & SE Asia', greeting: '咩事呀？' },
  { code: 'ja-JP', name: 'Japanese',         native: '日本語',        flag: '🇯🇵', region: 'East & SE Asia', greeting: 'どうしたの？' },
  { code: 'ko-KR', name: 'Korean',           native: '한국어',        flag: '🇰🇷', region: 'East & SE Asia', greeting: '어, 말해봐!' },
  { code: 'fil-PH',name: 'Filipino/Taglish', native: 'Filipino',      flag: '🇵🇭', region: 'East & SE Asia', greeting: 'Libre lang!' },
  { code: 'id-ID', name: 'Indonesian',       native: 'Bahasa Indonesia',flag:'🇮🇩',region: 'East & SE Asia', greeting: 'Santai aja ya!' },
  { code: 'vi-VN', name: 'Vietnamese',       native: 'Tiếng Việt',   flag: '🇻🇳', region: 'East & SE Asia', greeting: 'kể nghe đi!' },
  { code: 'th-TH', name: 'Thai',             native: 'ภาษาไทย',      flag: '🇹🇭', region: 'East & SE Asia', greeting: 'เป็นยังไงบ้าง?' },
  { code: 'ms-MY', name: 'Malay',            native: 'Bahasa Melayu', flag: '🇲🇾', region: 'East & SE Asia', greeting: 'apa cerita?' },
  { code: 'my-MM', name: 'Burmese',          native: 'မြန်မာဘာသာ',  flag: '🇲🇲', region: 'East & SE Asia', greeting: 'ဘာဖြစ်လဲ?' },
  { code: 'km-KH', name: 'Khmer',            native: 'ភាសាខ្មែរ',   flag: '🇰🇭', region: 'East & SE Asia', greeting: 'មានរឿងអ្វី?' },

  // Middle East & Central Asia
  { code: 'ar-EG', name: 'Arabic (Egyptian)',  native: 'عربي مصري',   flag: '🇪🇬', region: 'Middle East', greeting: 'إيه اللي في بالك دلوقتي' },
  { code: 'ar-SA', name: 'Arabic (Gulf)',      native: 'عربي خليجي',  flag: '🇸🇦', region: 'Middle East', greeting: 'شو أخبارك؟' },
  { code: 'ar-LB', name: 'Arabic (Levantine)', native: 'عربي شامي',  flag: '🇱🇧', region: 'Middle East', greeting: 'شو في ما في؟' },
  { code: 'fa-IR', name: 'Persian/Farsi',      native: 'فارسی',       flag: '🇮🇷', region: 'Middle East', greeting: 'چی شده؟' },
  { code: 'tr-TR', name: 'Turkish',            native: 'Türkçe',      flag: '🇹🇷', region: 'Middle East', greeting: 'ne haber?' },
  { code: 'kk-KZ', name: 'Kazakh',             native: 'Қазақша',     flag: '🇰🇿', region: 'Middle East', greeting: 'не хабар?' },
  { code: 'az-AZ', name: 'Azerbaijani',        native: 'Azərbaycan',  flag: '🇦🇿', region: 'Middle East', greeting: 'nə var nə yox?' },

  // Africa
  { code: 'sw-KE', name: 'Swahili',   native: 'Kiswahili', flag: '🇰🇪', region: 'Africa', greeting: 'Poa sana!' },
  { code: 'yo-NG', name: 'Yoruba',    native: 'Yorùbá',    flag: '🇳🇬', region: 'Africa', greeting: 'bawo ni?' },
  { code: 'ig-NG', name: 'Igbo',      native: 'Igbo',      flag: '🇳🇬', region: 'Africa', greeting: 'kedu?' },
  { code: 'ha-NG', name: 'Hausa',     native: 'Hausa',     flag: '🇳🇬', region: 'Africa', greeting: 'yaya dai?' },
  { code: 'am-ET', name: 'Amharic',   native: 'አማርኛ',     flag: '🇪🇹', region: 'Africa', greeting: 'ምን ዜና?' },
  { code: 'zu-ZA', name: 'Zulu',      native: 'isiZulu',   flag: '🇿🇦', region: 'Africa', greeting: 'ukunjani?' },
  { code: 'sn-ZW', name: 'Shona',     native: 'Shona',     flag: '🇿🇼', region: 'Africa', greeting: 'makadii?' },
  { code: 'so-SO', name: 'Somali',    native: 'Soomaali',  flag: '🇸🇴', region: 'Africa', greeting: 'maxaa cusub?' },
  { code: 'wo-SN', name: 'Wolof',     native: 'Wolof',     flag: '🇸🇳', region: 'Africa', greeting: 'nanga def?' },
  { code: 'af-ZA', name: 'Afrikaans', native: 'Afrikaans', flag: '🇿🇦', region: 'Africa', greeting: 'hoe gaan dit?' },

  // Europe & Americas
  { code: 'en-US', name: 'English',           native: 'English',    flag: '🇺🇸', region: 'Europe & Americas', greeting: "hey, what's going on?" },
  { code: 'es-MX', name: 'Spanish (LatAm)',   native: 'Español',    flag: '🇲🇽', region: 'Europe & Americas', greeting: '¿qué onda?' },
  { code: 'es-ES', name: 'Spanish (Spain)',   native: 'Español',    flag: '🇪🇸', region: 'Europe & Americas', greeting: '¿qué pasa tío?' },
  { code: 'pt-BR', name: 'Portuguese (BR)',   native: 'Português',  flag: '🇧🇷', region: 'Europe & Americas', greeting: 'e aí, tudo bem?' },
  { code: 'pt-PT', name: 'Portuguese (PT)',   native: 'Português',  flag: '🇵🇹', region: 'Europe & Americas', greeting: 'tudo bem?' },
  { code: 'fr-FR', name: 'French',            native: 'Français',   flag: '🇫🇷', region: 'Europe & Americas', greeting: 'alors, quoi de neuf?' },
  { code: 'de-DE', name: 'German',            native: 'Deutsch',    flag: '🇩🇪', region: 'Europe & Americas', greeting: 'na, was geht?' },
  { code: 'it-IT', name: 'Italian',           native: 'Italiano',   flag: '🇮🇹', region: 'Europe & Americas', greeting: 'allora, come va?' },
  { code: 'ru-RU', name: 'Russian',           native: 'Русский',    flag: '🇷🇺', region: 'Europe & Americas', greeting: 'ну что, как ты?' },
  { code: 'uk-UA', name: 'Ukrainian',         native: 'Українська', flag: '🇺🇦', region: 'Europe & Americas', greeting: 'як ти?' },
  { code: 'pl-PL', name: 'Polish',            native: 'Polski',     flag: '🇵🇱', region: 'Europe & Americas', greeting: 'co słychać?' },
  { code: 'nl-NL', name: 'Dutch',             native: 'Nederlands', flag: '🇳🇱', region: 'Europe & Americas', greeting: 'hoe gaat het?' },
  { code: 'el-GR', name: 'Greek',             native: 'Ελληνικά',  flag: '🇬🇷', region: 'Europe & Americas', greeting: 'τι κάνεις;' },
  { code: 'ro-RO', name: 'Romanian',          native: 'Română',    flag: '🇷🇴', region: 'Europe & Americas', greeting: 'ce mai faci?' },
  { code: 'sv-SE', name: 'Swedish',           native: 'Svenska',   flag: '🇸🇪', region: 'Europe & Americas', greeting: 'hur är läget?' },
  { code: 'hu-HU', name: 'Hungarian',         native: 'Magyar',    flag: '🇭🇺', region: 'Europe & Americas', greeting: 'mi újság?' },
  { code: 'cs-CZ', name: 'Czech',             native: 'Čeština',   flag: '🇨🇿', region: 'Europe & Americas', greeting: 'co je nového?' },
  { code: 'he-IL', name: 'Hebrew',            native: 'עברית',     flag: '🇮🇱', region: 'Europe & Americas', greeting: 'מה נשמע?' },

  // Pacific
  { code: 'haw',   name: 'Hawaiian', native: "ʻŌlelo Hawaiʻi", flag: '🇺🇸', region: 'Pacific', greeting: "pehea ʻoe?" },
  { code: 'mi-NZ', name: 'Māori',    native: 'Te Reo Māori',   flag: '🇳🇿', region: 'Pacific', greeting: 'kei te pēhea koe?' },
  { code: 'sm-WS', name: 'Samoan',   native: 'Gagana Sāmoa',   flag: '🇼🇸', region: 'Pacific', greeting: 'o ā mai oe?' },
]

export const LANGUAGE_MAP = Object.fromEntries(LANGUAGES.map(l => [l.code, l]))

export function getLanguage(code: string): Language {
  return LANGUAGE_MAP[code] || LANGUAGE_MAP['en-US']
}

// Featured 6 languages for onboarding grid
export const FEATURED_LANGUAGES = ['en-US', 'es-MX', 'ta-IN', 'fr-FR', 'de-DE', 'zh-CN']
