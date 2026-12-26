const SUPPORTED_LANGUAGES = [
  {
    code: 'en-US',
    name: 'English (US)',
    nativeName: 'English',
    sampleText: 'Hello! Welcome to the Text-to-Speech application. Convert any written text into natural-sounding speech.',
  },
  {
    code: 'en-GB',
    name: 'English (UK)',
    nativeName: 'English (UK)',
    sampleText: 'Good day! This is a demonstration of natural British English speech synthesis.',
  },
  {
    code: 'en-IN',
    name: 'English (India)',
    nativeName: 'English (IN)',
    sampleText: 'Welcome! This application transforms your text into clear, natural-sounding audio.',
  },
  {
    code: 'hi-IN',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    sampleText: 'नमस्ते! टेक्स्ट-टू-स्पीच एप्लिकेशन में आपका स्वागत है। आप किसी भी टेक्स्ट को आवाज़ में बदल सकते हैं।',
  },
  {
    code: 'gu-IN',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    sampleText: 'નમસ્તે! ટેક્સ્ટ-ટુ-સ્પીચ એપ્લિકેશનમાં આપનું સ્વાગત છે.',
  },
  {
    code: 'mr-IN',
    name: 'Marathi',
    nativeName: 'मराठी',
    sampleText: 'नमस्कार! टेक्स्ट-टू-स्पीच ॲप्लिकेशनमध्ये आपले स्वागत आहे.',
  },
  {
    code: 'es-ES',
    name: 'Spanish',
    nativeName: 'Español',
    sampleText: '¡Hola! Bienvenido a la aplicación de texto a voz. Escribe cualquier texto para escucharlo.',
  },
  {
    code: 'fr-FR',
    name: 'French',
    nativeName: 'Français',
    sampleText: 'Bonjour ! Bienvenue dans l’application de synthèse vocale. Écrivez votre texte pour l’écouter.',
  },
  {
    code: 'de-DE',
    name: 'German',
    nativeName: 'Deutsch',
    sampleText: 'Hallo! Willkommen bei der Text-to-Speech-Anwendung. Geben Sie Ihren Text ein, um ihn anzuhören.',
  },
];

// Each voice includes mappings for Edge Neural (default free), Google Cloud TTS, Azure Speech, and ElevenLabs.
const VOICES = [
  // English (US)
  {
    id: 'en-US-AriaNeural',
    name: 'Aria',
    language: 'en-US',
    gender: 'Female',
    accent: 'American',
    style: 'Warm & Expressive',
    googleVoice: 'en-US-Neural2-F',
    azureVoice: 'en-US-AriaNeural',
  },
  {
    id: 'en-US-GuyNeural',
    name: 'Guy',
    language: 'en-US',
    gender: 'Male',
    accent: 'American',
    style: 'Clear & Natural',
    googleVoice: 'en-US-Neural2-D',
    azureVoice: 'en-US-GuyNeural',
  },
  {
    id: 'en-US-JennyNeural',
    name: 'Jenny',
    language: 'en-US',
    gender: 'Female',
    accent: 'American',
    style: 'Conversational',
    googleVoice: 'en-US-Neural2-C',
    azureVoice: 'en-US-JennyNeural',
  },
  {
    id: 'en-US-ChristopherNeural',
    name: 'Christopher',
    language: 'en-US',
    gender: 'Male',
    accent: 'American',
    style: 'Calm & Professional',
    googleVoice: 'en-US-Neural2-J',
    azureVoice: 'en-US-ChristopherNeural',
  },
  // English (UK)
  {
    id: 'en-GB-SoniaNeural',
    name: 'Sonia',
    language: 'en-GB',
    gender: 'Female',
    accent: 'British',
    style: 'Polished & Clear',
    googleVoice: 'en-GB-Neural2-A',
    azureVoice: 'en-GB-SoniaNeural',
  },
  {
    id: 'en-GB-RyanNeural',
    name: 'Ryan',
    language: 'en-GB',
    gender: 'Male',
    accent: 'British',
    style: 'Natural & Friendly',
    googleVoice: 'en-GB-Neural2-B',
    azureVoice: 'en-GB-RyanNeural',
  },
  // English (India)
  {
    id: 'en-IN-NeerjaNeural',
    name: 'Neerja',
    language: 'en-IN',
    gender: 'Female',
    accent: 'Indian',
    style: 'Expressive & Clear',
    googleVoice: 'en-IN-Neural2-A',
    azureVoice: 'en-IN-NeerjaNeural',
  },
  {
    id: 'en-IN-PrabhatNeural',
    name: 'Prabhat',
    language: 'en-IN',
    gender: 'Male',
    accent: 'Indian',
    style: 'Professional & Warm',
    googleVoice: 'en-IN-Neural2-B',
    azureVoice: 'en-IN-PrabhatNeural',
  },
  // Hindi
  {
    id: 'hi-IN-SwaraNeural',
    name: 'Swara',
    language: 'hi-IN',
    gender: 'Female',
    accent: 'Indian',
    style: 'Natural & Clear',
    googleVoice: 'hi-IN-Neural2-A',
    azureVoice: 'hi-IN-SwaraNeural',
  },
  {
    id: 'hi-IN-MadhurNeural',
    name: 'Madhur',
    language: 'hi-IN',
    gender: 'Male',
    accent: 'Indian',
    style: 'Calm & Clear',
    googleVoice: 'hi-IN-Neural2-B',
    azureVoice: 'hi-IN-MadhurNeural',
  },
  // Gujarati
  {
    id: 'gu-IN-DhwaniNeural',
    name: 'Dhwani',
    language: 'gu-IN',
    gender: 'Female',
    accent: 'Indian',
    style: 'Natural & Warm',
    googleVoice: 'gu-IN-Standard-A',
    azureVoice: 'gu-IN-DhwaniNeural',
  },
  {
    id: 'gu-IN-NiranjanNeural',
    name: 'Niranjan',
    language: 'gu-IN',
    gender: 'Male',
    accent: 'Indian',
    style: 'Clear & Steady',
    googleVoice: 'gu-IN-Standard-B',
    azureVoice: 'gu-IN-NiranjanNeural',
  },
  // Marathi
  {
    id: 'mr-IN-AarohiNeural',
    name: 'Aarohi',
    language: 'mr-IN',
    gender: 'Female',
    accent: 'Indian',
    style: 'Natural & Expressive',
    googleVoice: 'mr-IN-Standard-A',
    azureVoice: 'mr-IN-AarohiNeural',
  },
  {
    id: 'mr-IN-ManoharNeural',
    name: 'Manohar',
    language: 'mr-IN',
    gender: 'Male',
    accent: 'Indian',
    style: 'Clear & Warm',
    googleVoice: 'mr-IN-Standard-B',
    azureVoice: 'mr-IN-ManoharNeural',
  },
  // Spanish
  {
    id: 'es-ES-ElviraNeural',
    name: 'Elvira',
    language: 'es-ES',
    gender: 'Female',
    accent: 'Castilian',
    style: 'Bright & Natural',
    googleVoice: 'es-ES-Neural2-A',
    azureVoice: 'es-ES-ElviraNeural',
  },
  {
    id: 'es-ES-AlvaroNeural',
    name: 'Alvaro',
    language: 'es-ES',
    gender: 'Male',
    accent: 'Castilian',
    style: 'Confident & Clear',
    googleVoice: 'es-ES-Neural2-B',
    azureVoice: 'es-ES-AlvaroNeural',
  },
  // French
  {
    id: 'fr-FR-DeniseNeural',
    name: 'Denise',
    language: 'fr-FR',
    gender: 'Female',
    accent: 'Parisian',
    style: 'Warm & Articulate',
    googleVoice: 'fr-FR-Neural2-A',
    azureVoice: 'fr-FR-DeniseNeural',
  },
  {
    id: 'fr-FR-HenriNeural',
    name: 'Henri',
    language: 'fr-FR',
    gender: 'Male',
    accent: 'Parisian',
    style: 'Clear & Natural',
    googleVoice: 'fr-FR-Neural2-B',
    azureVoice: 'fr-FR-HenriNeural',
  },
  // German
  {
    id: 'de-DE-KatjaNeural',
    name: 'Katja',
    language: 'de-DE',
    gender: 'Female',
    accent: 'Standard',
    style: 'Crisp & Friendly',
    googleVoice: 'de-DE-Neural2-A',
    azureVoice: 'de-DE-KatjaNeural',
  },
  {
    id: 'de-DE-ConradNeural',
    name: 'Conrad',
    language: 'de-DE',
    gender: 'Male',
    accent: 'Standard',
    style: 'Deep & Clear',
    googleVoice: 'de-DE-Neural2-B',
    azureVoice: 'de-DE-ConradNeural',
  },
];

function getLanguages() {
  return SUPPORTED_LANGUAGES;
}

function getVoices(languageCode) {
  if (!languageCode) return VOICES;
  return VOICES.filter((v) => v.language === languageCode);
}

function findLanguage(languageCode) {
  return SUPPORTED_LANGUAGES.find((l) => l.code === languageCode) || null;
}

function findVoice(voiceId) {
  return VOICES.find((v) => v.id === voiceId || v.name.toLowerCase() === String(voiceId).toLowerCase()) || null;
}

module.exports = {
  SUPPORTED_LANGUAGES,
  VOICES,
  getLanguages,
  getVoices,
  findLanguage,
  findVoice,
};
