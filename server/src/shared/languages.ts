export type LanguageCode =
  | "en"
  | "hi"
  | "bn"
  | "te"
  | "mr"
  | "ta"
  | "gu"
  | "kn"
  | "ml"
  | "pa"
  | "od"
  | "ur";

export type LanguageInfo = {
  code: LanguageCode;
  name: string;
  nativeName: string;
  script: string;
  instruction: string;
};

export const LANGUAGES: Record<LanguageCode, LanguageInfo> = {
  en: {
    code: "en",
    name: "English",
    nativeName: "English",
    script: "Latin",
    instruction: "Write the response in professional English.",
  },
  hi: {
    code: "hi",
    name: "Hindi",
    nativeName: "हिन्दी",
    script: "Devanagari",
    instruction:
      "Write the entire response in Hindi using Devanagari script (हिन्दी). Use formal Hindi.",
  },
  bn: {
    code: "bn",
    name: "Bengali",
    nativeName: "বাংলা",
    script: "Bengali",
    instruction:
      "Write the entire response in Bengali using Bengali script (বাংলা). Use formal Bengali.",
  },
  te: {
    code: "te",
    name: "Telugu",
    nativeName: "తెలుగు",
    script: "Telugu",
    instruction:
      "Write the entire response in Telugu using Telugu script (తెలుగు). Use formal Telugu.",
  },
  mr: {
    code: "mr",
    name: "Marathi",
    nativeName: "मराठी",
    script: "Devanagari",
    instruction:
      "Write the entire response in Marathi using Devanagari script (मराठी). Use formal Marathi.",
  },
  ta: {
    code: "ta",
    name: "Tamil",
    nativeName: "தமிழ்",
    script: "Tamil",
    instruction:
      "Write the entire response in Tamil using Tamil script (தமிழ்). Use formal Tamil.",
  },
  gu: {
    code: "gu",
    name: "Gujarati",
    nativeName: "ગુજરાતી",
    script: "Gujarati",
    instruction:
      "Write the entire response in Gujarati using Gujarati script (ગુજરાતી). Use formal Gujarati.",
  },
  kn: {
    code: "kn",
    name: "Kannada",
    nativeName: "ಕನ್ನಡ",
    script: "Kannada",
    instruction:
      "Write the entire response in Kannada using Kannada script (ಕನ್ನಡ). Use formal Kannada.",
  },
  ml: {
    code: "ml",
    name: "Malayalam",
    nativeName: "മലയാളം",
    script: "Malayalam",
    instruction:
      "Write the entire response in Malayalam using Malayalam script (മലയാളം). Use formal Malayalam.",
  },
  pa: {
    code: "pa",
    name: "Punjabi",
    nativeName: "ਪੰਜਾਬੀ",
    script: "Gurmukhi",
    instruction:
      "Write the entire response in Punjabi using Gurmukhi script (ਪੰਜਾਬੀ). Use formal Punjabi.",
  },
  od: {
    code: "od",
    name: "Odia",
    nativeName: "ଓଡ଼ିଆ",
    script: "Odia",
    instruction:
      "Write the entire response in Odia using Odia script (ଓଡ଼ିଆ). Use formal Odia.",
  },
  ur: {
    code: "ur",
    name: "Urdu",
    nativeName: "اردو",
    script: "Nastaliq",
    instruction:
      "Write the entire response in Urdu using Nastaliq/Arabic script (اردو). Use formal Urdu.",
  },
};

export const LANGUAGE_CODES = Object.keys(LANGUAGES) as LanguageCode[];
