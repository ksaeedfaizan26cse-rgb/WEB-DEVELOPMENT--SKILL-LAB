import { FeatureId, IntentType, LanguageCode } from '../types';

export const HERO_IMAGE_URL = '/src/assets/images/hero_senior_guide_1797741958218.jpg';
export const SCHEMES_IMAGE_URL = '/src/assets/images/schemes_card_visual_1797741959686.jpg';
export const HEALTH_IMAGE_URL = '/src/assets/images/health_wellbeing_visual_1797741960730.jpg';

export const LANGUAGE_OPTIONS: Array<{
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  bcp47: string;
}> = [
  { code: 'en', label: 'English', nativeLabel: 'English', bcp47: 'en-IN' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', bcp47: 'kn-IN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', bcp47: 'hi-IN' },
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi (NCT)',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const INCOME_CATEGORIES = [
  'Below Poverty Line (BPL / Antyodaya)',
  'Low Income (Under ₹2.5 Lakh / year)',
  'Middle Income (₹2.5 – ₹8 Lakh / year)',
  'Pensioner / Retired Government Staff',
  'Above ₹8 Lakh / year',
  'Prefer not to say',
];

export const SPECIAL_CATEGORIES = [
  'Rural / Village Resident',
  'Urban / City Resident',
  'Widow / Single Senior',
  'Differently-Abled (PwD)',
  'Farmer / Agricultural Household',
  'No Family Support / Living Alone',
];

export const INTENT_META: Record<
  IntentType,
  {
    label: string;
    targetFeature: FeatureId;
    targetLabel: string;
    description: string;
    bgClass: string;
    borderClass: string;
    textClass: string;
    barClass: string;
  }
> = {
  government_schemes: {
    label: 'Government Schemes',
    targetFeature: 'schemes',
    targetLabel: 'Scheme Finder',
    description: 'Pensions, health cards, savings, and senior citizen welfare benefits.',
    bgClass: 'bg-blue-50',
    borderClass: 'border-blue-200',
    textClass: 'text-blue-900',
    barClass: 'bg-blue-700',
  },
  general_assistance: {
    label: 'General Assistance',
    targetFeature: 'assistant',
    targetLabel: 'AI Assistant',
    description: 'Everyday guidance, banking basics, phone safety, and daily wellbeing.',
    bgClass: 'bg-slate-50',
    borderClass: 'border-slate-300',
    textClass: 'text-slate-900',
    barClass: 'bg-slate-700',
  },
  health_information: {
    label: 'Health Information',
    targetFeature: 'health',
    targetLabel: 'Health Guide',
    description: 'General health education and plain-language medical term explanations.',
    bgClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
    textClass: 'text-emerald-900',
    barClass: 'bg-emerald-700',
  },
  emergency: {
    label: 'Emergency Alert',
    targetFeature: 'health',
    targetLabel: 'Emergency Help',
    description: 'Urgent medical or personal safety warning requiring immediate services.',
    bgClass: 'bg-red-50',
    borderClass: 'border-red-300',
    textClass: 'text-red-900',
    barClass: 'bg-red-700',
  },
};

export const EMERGENCY_HELPLINES = [
  {
    number: '112',
    name: 'National Emergency',
    desc: 'Police, Fire & Ambulance (24×7)',
  },
  {
    number: '108',
    name: 'Medical Ambulance',
    desc: 'Urgent medical transport & care',
  },
  {
    number: '14567',
    name: 'Elderline India',
    desc: 'Toll-free senior citizen helpline (8 AM–8 PM)',
  },
];

export const OFFICIAL_PORTALS_DIRECTORY = [
  { name: 'myScheme Portal (Govt. of India)', url: 'https://www.myscheme.gov.in/' },
  { name: 'NSAP Pension Portal', url: 'https://nsap.nic.in/' },
  { name: 'Ayushman Bharat (PM-JAY)', url: 'https://pmjay.gov.in/' },
  { name: 'Jeevan Pramaan (Life Certificate)', url: 'https://jeevanpramaan.gov.in/' },
  { name: 'Elderline Senior Helpline', url: 'https://elderline.dosje.gov.in/' },
  { name: 'Karnataka Seva Sindhu', url: 'https://sevasindhu.karnataka.gov.in/' },
];

export const DEMO_SCHEME_PROFILES = [
  {
    id: 'ka-bpl',
    title: '72 yr · Karnataka · BPL',
    subtitle: 'Rural widow seeking pension & healthcare',
    age: 72,
    state: 'Karnataka',
    incomeCategory: 'Below Poverty Line (BPL / Antyodaya)',
    categories: ['Rural / Village Resident', 'Widow / Single Senior'],
    customNeed: 'Monthly old age pension, free hospital care, and bus travel concession.',
  },
  {
    id: 'mh-mid',
    title: '66 yr · Maharashtra · Middle Income',
    subtitle: 'Urban retired citizen looking at savings & health cover',
    age: 66,
    state: 'Maharashtra',
    incomeCategory: 'Middle Income (₹2.5 – ₹8 Lakh / year)',
    categories: ['Urban / City Resident'],
    customNeed: 'Safe senior citizen savings interest options, tax relief, and senior health insurance.',
  },
  {
    id: 'up-farmer',
    title: '64 yr · Uttar Pradesh · Low Income',
    subtitle: 'Agricultural household exploring central & state support',
    age: 64,
    state: 'Uttar Pradesh',
    incomeCategory: 'Low Income (Under ₹2.5 Lakh / year)',
    categories: ['Farmer / Agricultural Household', 'Rural / Village Resident'],
    customNeed: 'Farmer pension scheme, Ayushman health card, and subsidized medicines.',
  },
];

export const SIMPLIFIER_SAMPLES = [
  {
    id: 'discharge',
    label: 'Hospital Discharge Note',
    text: 'Patient is a 68-year-old male admitted for acute exacerbation of benign essential hypertension with mild postural orthostatic hypotension. Serial CBC, RFT, and lipid profile revealed elevated LDL cholesterol and borderline HbA1c of 6.4%. Advised strict adherence to prescribed antihypertensive regimen, low-sodium DASH diet, daily ambulatory BP log, and ophthalmology fundus review prior to follow-up consultation in 14 days. Return to emergency triage immediately for syncope, dyspnea, or retrosternal discomfort.',
  },
  {
    id: 'insurance',
    label: 'Health Insurance Clause',
    text: 'Cashless hospitalization under this indemnity policy shall be admissible subject to pre-authorization approval by the Third-Party Administrator (TPA) at least 48 hours prior to planned admission. A mandatory co-payment of 20% of the admissible claim amount applies to policyholders aged 65 years and above. Pre-existing diseases (PED) are subject to a 36-month waiting period from the date of policy inception, and sub-limits apply on cataract procedures up to ₹40,000 per eye per policy year.',
  },
  {
    id: 'pension',
    label: 'Bank Pension Circular',
    text: 'All Central Government pensioners are hereby notified that submission of the Annual Life Certificate (Jeevan Pramaan) is mandatory between November 1 and November 30 each calendar year to ensure uninterrupted pension disbursement. Super senior pensioners aged 80 years and above may avail themselves of early submission starting October 1. Digital Life Certificate (DLC) authentication may be completed via biometric/face authentication at any Pension Disbursing Bank branch, Common Service Centre (CSC), or through Doorstep Banking services.',
  },
];

export const INTENT_DEMO_SAMPLES: Array<{ label: string; lang: LanguageCode; text: string }> = [
  {
    label: 'Scheme (English)',
    lang: 'en',
    text: 'I am 70 years old living in Karnataka. Am I eligible for monthly old age pension or Ayushman Bharat card?',
  },
  {
    label: 'Health Term (English)',
    lang: 'en',
    text: 'My blood test report says HbA1c is 6.8% and high triglycerides. What do those words mean in simple English?',
  },
  {
    label: 'Emergency (English)',
    lang: 'en',
    text: 'I am having sudden tightness in my chest, sweating heavily, and feeling dizzy right now.',
  },
  {
    label: 'Daily Help (Kannada)',
    lang: 'kn',
    text: 'ನನಗೆ OTP ಕೇಳಿ ಫೋನ್ ಬರುತ್ತಿದೆ, ಇದು ಮೋಸವೇ? ಸುರಕ್ಷಿತವಾಗಿರಲು ನಾನು ಏನು ಮಾಡಬೇಕು?',
  },
  {
    label: 'Scheme (Kannada)',
    lang: 'kn',
    text: 'ಕರ್ನಾಟಕದಲ್ಲಿ 65 ವರ್ಷದ ಹಿರಿಯ ನಾಗರಿಕರಿಗೆ ಸರ್ಕಾರಿ ಪಿಂಚಣಿ ಮತ್ತು ಆರೋಗ್ಯ ಯೋಜನೆಗಳು ಯಾವುವು?',
  },
  {
    label: 'Health (Hindi)',
    lang: 'hi',
    text: 'बुजुर्गों के लिए सुबह टहलने और घुटनों का दर्द कम करने के सामान्य स्वास्थ्य सुझाव क्या हैं?',
  },
  {
    label: 'Emergency (Hindi)',
    lang: 'hi',
    text: 'मेरे पिताजी अचानक गिर गए हैं और उन्हें बोलने में तकलीफ हो रही है, तुरंत क्या करूँ?',
  },
];

export const ASSISTANT_STARTERS: Record<LanguageCode, string[]> = {
  en: [
    'How can I spot a fake OTP or UPI scam phone call?',
    'How do I submit my Jeevan Pramaan life certificate from home?',
    'What are safe daily habits to stay active and connected at age 70?',
    'What documents should I keep ready in an emergency folder?',
  ],
  kn: [
    'ನಕಲಿ OTP ಅಥವಾ ಬ್ಯಾಂಕ್ ಮೋಸದ ಕರೆಗಳನ್ನು ಗುರುತಿಸುವುದು ಹೇಗೆ?',
    'ಮನೆಯಿಂದಲೇ ಜೀವನ್ ಪ್ರಮಾಣ್ (ಲೈಫ್ ಸರ್ಟಿಫಿಕೇಟ್) ಸಲ್ಲಿಸುವುದು ಹೇಗೆ?',
    '70 ವರ್ಷದ ನಂತರ ಆರೋಗ್ಯಕರವಾಗಿ ಮತ್ತು ಸಂತೋಷವಾಗಿರಲು ದೈನಂದಿನ ಸಲಹೆಗಳು?',
    'ತುರ್ತು ಪರಿಸ್ಥಿತಿಗೆ ಯಾವ ದಾಖಲೆಗಳನ್ನು ಸಿದ್ಧವಾಗಿಟ್ಟುಕೊಳ್ಳಬೇಕು?',
  ],
  hi: [
    'नकली OTP या बैंक ठगी वाले फोन कॉल को कैसे पहचानें?',
    'घर बैठे जीवन प्रमाण (लाइफ सर्टिफिकेट) कैसे जमा करें?',
    '70 वर्ष की उम्र में सक्रिय और खुश रहने की सुरक्षित दैनिक आदतें क्या हैं?',
    'आपातकालीन स्थिति के लिए कौन से ज़रूरी दस्तावेज़ तैयार रखें?',
  ],
};

export const HEALTH_STARTERS: Record<LanguageCode, { question: string[]; term: string[] }> = {
  en: {
    question: [
      'Why is drinking enough water extra important after age 65?',
      'What gentle exercises support balance and help prevent falls?',
      'How can seniors manage sleep changes naturally?',
      'I have sudden chest pain and shortness of breath',
    ],
    term: [
      'HbA1c (Glycated Hemoglobin)',
      'Postural Orthostatic Hypotension',
      'Osteoarthritis and Cartilage Wear',
      'Creatinine and eGFR on a kidney test',
    ],
  },
  kn: {
    question: [
      '65 ವರ್ಷದ ನಂತರ ಸಾಕಷ್ಟು ನೀರು ಕುಡಿಯುವುದು ಏಕೆ ಮುಖ್ಯ?',
      'ಸಮತೋಲನ ಕಾಪಾಡಲು ಮತ್ತು ಬೀಳುವುದನ್ನು ತಪ್ಪಿಸಲು ಸುಲಭ ವ್ಯಾಯಾಮಗಳು?',
      'ವಯಸ್ಸಾದಂತೆ ನಿದ್ರೆಯ ಗುಣಮಟ್ಟವನ್ನು ಸುಧಾರಿಸುವುದು ಹೇಗೆ?',
    ],
    term: [
      'HbA1c (ರಕ್ತದ ಸಕ್ಕರೆ ಸರಾಸರಿ ಪರೀಕ್ಷೆ)',
      'Hypertension (ಅಧಿಕ ರಕ್ತದೊತ್ತಡ)',
      'Cholesterol ಮತ್ತು Triglycerides',
    ],
  },
  hi: {
    question: [
      '65 वर्ष के बाद पर्याप्त पानी पीना क्यों ज़्यादा ज़रूरी है?',
      'संतुलन बेहतर करने और गिरने से बचने के लिए हल्के व्यायाम क्या हैं?',
      'बुज़ुर्गों में नींद की गुणवत्ता सुधारने के सामान्य उपाय क्या हैं?',
    ],
    term: [
      'HbA1c (तीन महीने की शुगर जांच)',
      'Hypertension (उच्च रक्तचाप)',
      'Cholesterol और LDL का सरल अर्थ',
    ],
  },
};

export const UI_COPY: Record<
  LanguageCode,
  {
    appName: string;
    navOverview: string;
    navAssistant: string;
    navSchemes: string;
    navSimplifier: string;
    navHealth: string;
    navIntent: string;
    heroTitle: string;
    heroSubtitle: string;
    askPlaceholder: string;
    analyzeButton: string;
    emergencyHeading: string;
  }
> = {
  en: {
    appName: 'Senior Citizen Helper Guide',
    navOverview: 'Dashboard',
    navAssistant: 'AI Assistant',
    navSchemes: 'Scheme Finder',
    navSimplifier: 'Text Simplifier',
    navHealth: 'Health Guide',
    navIntent: 'Intent Lab',
    heroTitle: 'Helpful AI guidance designed for clarity, dignity, and ease.',
    heroSubtitle:
      'Ask a question in English, Kannada, or Hindi—by typing or speaking. Our AI recognizes what you need and guides you straight to the right tool.',
    askPlaceholder: 'Type or speak any question… e.g., "Am I eligible for old age pension in Karnataka?"',
    analyzeButton: 'Find Best Help',
    emergencyHeading: 'Emergency & Senior Helplines (India)',
  },
  kn: {
    appName: 'ಹಿರಿಯ ನಾಗರಿಕರ ಸಹಾಯಕ',
    navOverview: 'ಮುಖಪುಟ',
    navAssistant: 'AI ಸಹಾಯಕ',
    navSchemes: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
    navSimplifier: 'ಪಠ್ಯ ಸರಳೀಕರಣ',
    navHealth: 'ಆರೋಗ್ಯ ಮಾರ್ಗದರ್ಶಿ',
    navIntent: 'ಉದ್ದೇಶ ಗುರುತಿಸುವಿಕೆ',
    heroTitle: 'ಸ್ಪಷ್ಟ, ಸರಳ ಮತ್ತು ವಿಶ್ವಾಸಾರ್ಹ AI ಮಾರ್ಗದರ್ಶನ.',
    heroSubtitle:
      'ಇಂಗ್ಲಿಷ್, ಕನ್ನಡ ಅಥವಾ ಹಿಂದಿಯಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಿ ಪ್ರಶ್ನೆ ಕೇಳಿ. ನಿಮ್ಮ ಅಗತ್ಯವನ್ನು AI ಗುರುತಿಸಿ ಸರಿಯಾದ ಸೇವೆಗೆ ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತದೆ.',
    askPlaceholder: 'ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ…',
    analyzeButton: 'ಸಹಾಯ ಹುಡುಕಿ',
    emergencyHeading: 'ತುರ್ತು ಮತ್ತು ಹಿರಿಯ ನಾಗರಿಕ ಸಹಾಯವಾಣಿಗಳು (ಭಾರತ)',
  },
  hi: {
    appName: 'वरिष्ठ नागरिक सहायक गाइड',
    navOverview: 'डैशबोर्ड',
    navAssistant: 'AI सहायक',
    navSchemes: 'सरकारी योजनाएं',
    navSimplifier: 'सरल पाठ',
    navHealth: 'स्वास्थ्य गाइड',
    navIntent: 'इरादा पहचान',
    heroTitle: 'सरल, स्पष्ट और सम्मानजनक AI मार्गदर्शन।',
    heroSubtitle:
      'अंग्रेज़ी, कन्नड़ या हिंदी में लिखकर या बोलकर प्रश्न पूछें। हमारा AI आपकी ज़रूरत पहचानकर आपको सही सुविधा तक ले जाता है।',
    askPlaceholder: 'अपना प्रश्न लिखें या माइक दबाकर बोलें… जैसे "बुजुर्गों के लिए सरकारी पेंशन योजना क्या है?"',
    analyzeButton: 'सही मदद खोजें',
    emergencyHeading: 'आपातकालीन और वरिष्ठ नागरिक हेल्पलाइन (भारत)',
  },
};
