/* ==========================================================================
   Urai — Voice Notebook for ASHA Workers
   Plain HTML, CSS, Vanilla JS (Web Speech API + Translator + Rule Parser)
   ========================================================================== */

const STORAGE_KEY = 'urai_data_v1';
const LANG_STORAGE_KEY = 'urai_lang_v1';
const PROMPT_CACHE_KEY = 'urai_prompt_cache_v1';
const UI_CACHE_KEY = 'urai_ui_cache_v1';
const SAMPLE_SENTENCE = 'Selvi, eighth month, BP 130 by 90, iron tablets given, next visit Tuesday';

/* --------------------------------------------------------------------------
   1. Supported Languages & I18N Dictionary
   -------------------------------------------------------------------------- */

const LANGUAGES = [
  { code: 'en-IN', label: 'English (India)' },
  { code: 'ta-IN', label: 'தமிழ் Tamil' },
  { code: 'hi-IN', label: 'हिन्दी Hindi' },
  { code: 'te-IN', label: 'తెలుగు Telugu' },
  { code: 'kn-IN', label: 'ಕನ್ನಡ Kannada' },
  { code: 'ml-IN', label: 'മലയാളം Malayalam' },
  { code: 'mr-IN', label: 'मराठी Marathi' },
  { code: 'bn-IN', label: 'বাংলা Bengali' },
  { code: 'gu-IN', label: 'ગુજરાતી Gujarati' },
  { code: 'pa-IN', label: 'ਪੰਜਾਬੀ Punjabi' },
  { code: 'or-IN', label: 'ଓଡ଼ିଆ Odia' },
  { code: 'as-IN', label: 'অসমীয়া Assamese' },
  { code: 'ur-IN', label: 'اردو Urdu' }
];

const I18N = {
  'en-IN': {
    greeting: 'Vanakkam, Lakshmi 👋',
    tagline: "Speak the visit. We'll write it.",
    speakVisit: 'Speak your visit',
    trySample: 'Try a sample',
    listening: 'Listening…',
    understanding: 'Understanding…',
    speaking: 'Speaking…',
    dueToday: 'Due today',
    overdue: 'Overdue',
    todaysVisits: "Today's visits",
    noVisits: 'No visits yet today. Tap the mic to start.',
    noDue: 'No visits due today.',
    yesSave: 'Yes, save',
    change: 'Change',
    cancel: 'Cancel',
    done: 'Done',
    noise: "I couldn't hear that clearly. Please say it again.",
    askName: 'Whose visit is this? Please say the name.',
    newPatient: 'New patient {name}? Say yes to add.',
    didYouMean: 'Did you mean {a} or {b}?',
    repeatField: 'I heard {field} {value}. Please say the {field} again.',
    askWhatChange: 'What should I change? Say name, month, BP, weight, medicine, vaccine or next visit.',
    askValue: 'What is the {field}?',
    isCorrect: 'Is this correct?',
    isCorrectNow: 'Correct now?',
    sayYesOrChange: 'Please say yes to save, or say what to change.',
    saved: 'Saved. Next visit for {name} is {date}.',
    dangerSpoken: 'Warning. Please inform your ANM or PHC today.',
    dangerBanner: 'Danger sign: inform ANM / PHC today',
    typeInstead: 'Please type it here',
    ok: 'OK',
    patients: 'Patients',
    register: 'Register',
    home: 'Home',
    exportCsv: 'Export CSV',
    resetDemo: 'Reset demo data',
    resetConfirm: 'Reset all visits and patients back to the demo data?',
    back: 'Back',
    addVisitFor: 'Add visit for {name}',
    noVoice: 'Voice input needs Google Chrome. You can still try the sample.',
    micBlocked: 'Microphone is blocked. Please allow microphone access in the browser.',
    pleaseCheck: 'Please check',
    heard: 'Heard',
    visitSavedToast: 'Visit saved ✓',
    lastVisit: 'Last visit',
    from: 'from',
    date: 'Date',
    village: 'Village',
    type: 'Type',
    risk: 'Risk',
    yes: 'Yes',
    no: 'No',
    monthSuffix: 'month',
    given: 'given',
    field_name: 'Name',
    field_visitType: 'Visit type',
    field_month: 'Month',
    field_bp: 'BP',
    field_weight: 'Weight',
    field_medicines: 'Medicines',
    field_vaccines: 'Vaccines',
    field_symptoms: 'Symptoms',
    field_nextVisit: 'Next visit'
  },
  'ta-IN': {
    greeting: 'வணக்கம், லட்சுமி 👋',
    tagline: 'பார்வையைப் பேசுங்கள். நாங்கள் எழுதுகிறோம்.',
    speakVisit: 'பார்வையைப் பேசுங்கள்',
    trySample: 'மாதிரியை முயற்சிக்கவும்',
    listening: 'கேட்கிறது…',
    understanding: 'புரிந்துகொள்கிறது…',
    speaking: 'பேசுகிறது…',
    dueToday: 'இன்று வரவேண்டியவர்கள்',
    overdue: 'தாமதம்',
    todaysVisits: 'இன்றைய பார்வைகள்',
    noVisits: 'இன்று இன்னும் பார்வைகள் இல்லை. மைக்கைத் தட்டித் தொடங்குங்கள்.',
    noDue: 'இன்று நிலுவை பார்வைகள் இல்லை.',
    yesSave: 'ஆம், சேமி',
    change: 'மாற்று',
    cancel: 'ரத்து செய்',
    done: 'முடிந்தது',
    noise: 'தெளிவாகக் கேட்கவில்லை. தயவுசெய்து மீண்டும் சொல்லுங்கள்.',
    askName: 'இது யாருடைய பார்வை? பெயரைச் சொல்லுங்கள்.',
    newPatient: 'புதிய நபர் {name}? சேர்க்க ஆம் என்று சொல்லுங்கள்.',
    didYouMean: '{a} அல்லது {b} என்பதையா சொன்னீர்கள்?',
    repeatField: '{field} {value} என்று கேட்டது. தயவுசெய்து {field} மீண்டும் சொல்லுங்கள்.',
    askWhatChange: 'எதை மாற்ற வேண்டும்? பெயர், மாதம், பிபி, எடை, மாத்திரை, தடுப்பூசி அல்லது அடுத்த பார்வை எனச் சொல்லுங்கள்.',
    askValue: '{field} என்ன?',
    isCorrect: 'இது சரியா?',
    isCorrectNow: 'இப்போது சரியா?',
    sayYesOrChange: 'சேமிக்க ஆம் எனச் சொல்லுங்கள், அல்லது எதை மாற்ற வேண்டும் எனச் சொல்லுங்கள்.',
    saved: 'சேமிக்கப்பட்டது. {name} அடுத்த பார்வை {date}.',
    dangerSpoken: 'எச்சரிக்கை. இன்று உங்கள் ஏ.என்.எம் அல்லது ஆரம்ப சுகாதார நிலையத்திற்குத் தெரிவிக்கவும்.',
    dangerBanner: 'அபாய அறிகுறி: இன்று ANM / PHC-க்குத் தெரிவிக்கவும்',
    typeInstead: 'தயவுசெய்து இங்கே தட்டச்சு செய்யவும்',
    ok: 'சரி',
    patients: 'நோயாளிகள்',
    register: 'பதிவேடு',
    home: 'முகப்பு',
    exportCsv: 'CSV ஏற்றுமதி',
    resetDemo: 'மாதிரி தரவை மீட்டமை',
    resetConfirm: 'அனைத்து தரவையும் மாதிரி தரவிற்கு மீட்டமைக்கவா?',
    back: 'பின்செல்',
    addVisitFor: '{name} பார்வையைச் சேர்',
    noVoice: 'குரல் உள்ளீட்டிற்கு Google Chrome தேவை. மாதிரியை இன்னும் முயற்சிக்கலாம்.',
    micBlocked: 'மைக்ரோஃபோன் தடுக்கப்பட்டுள்ளது. உலாவியில் மைக் அனுமதியை வழங்கவும்.',
    pleaseCheck: 'சரிபார்க்கவும்',
    heard: 'கேட்டது',
    visitSavedToast: 'பார்வை சேமிக்கப்பட்டது ✓',
    lastVisit: 'கடைசி பார்வை',
    from: 'ஊர்',
    date: 'தேதி',
    village: 'கிராமம்',
    type: 'வகை',
    risk: 'அபாயம்',
    yes: 'ஆம்',
    no: 'இல்லை',
    monthSuffix: 'மாதம்',
    given: 'கொடுக்கப்பட்டது',
    field_name: 'பெயர்',
    field_visitType: 'பார்வை வகை',
    field_month: 'மாதம்',
    field_bp: 'பிபி',
    field_weight: 'எடை',
    field_medicines: 'மாத்திரைகள்',
    field_vaccines: 'தடுப்பூசிகள்',
    field_symptoms: 'அறிகுறிகள்',
    field_nextVisit: 'அடுத்த பார்வை'
  },
  'hi-IN': {
    greeting: 'नमस्ते, लक्ष्मी 👋',
    tagline: 'मुलाक़ात बोलें। हम लिखेंगे।',
    speakVisit: 'मुलाक़ात बोलें',
    trySample: 'नमूना आज़माएं',
    listening: 'सुन रहा है…',
    understanding: 'समझ रहा है…',
    speaking: 'बोल रहा है…',
    dueToday: 'आज की बकाया मुलाक़ातें',
    overdue: 'समय बीत गया',
    todaysVisits: 'आज की मुलाक़ातें',
    noVisits: 'आज अभी कोई मुलाक़ात नहीं। शुरू करने के लिए माइक दबाएं।',
    noDue: 'आज कोई बकाया मुलाक़ात नहीं है।',
    yesSave: 'हाँ, सहेजें',
    change: 'बदलें',
    cancel: 'रद्द करें',
    done: 'हो गया',
    noise: 'साफ़ सुनाई नहीं दिया। कृपया फिर से बोलें।',
    askName: 'यह किसकी मुलाक़ात है? कृपया नाम बोलें।',
    newPatient: 'नया मरीज़ {name}? जोड़ने के लिए हाँ बोलें।',
    didYouMean: 'क्या आपका मतलब {a} या {b} था?',
    repeatField: 'मैंने {field} {value} सुना। कृपया {field} फिर से बोलें।',
    askWhatChange: 'क्या बदलना है? नाम, महीना, बीपी, वज़न, दवाई, टीका या अगली मुलाक़ात बोलें।',
    askValue: '{field} क्या है?',
    isCorrect: 'क्या यह सही है?',
    isCorrectNow: 'क्या अब यह सही है?',
    sayYesOrChange: 'सहेजने के लिए हाँ बोलें, या बताएं क्या बदलना है।',
    saved: 'सहेजा गया। {name} की अगली मुलाक़ात {date} को है।',
    dangerSpoken: 'चेतावनी। कृपया आज ही अपनी एएनएम या पीएचसी को सूचित करें।',
    dangerBanner: 'खतरे का संकेत: आज ही ANM / PHC को बताएं',
    typeInstead: 'कृपया यहाँ लिखें',
    ok: 'ठीक है',
    patients: 'मरीज़',
    register: 'रजिस्टर',
    home: 'होम',
    exportCsv: 'CSV निर्यात करें',
    resetDemo: 'डेमो डेटा रीसेट करें',
    resetConfirm: 'क्या सभी मुलाक़ातें डेमो डेटा पर रीसेट करें?',
    back: 'वापस',
    addVisitFor: '{name} की मुलाक़ात जोड़ें',
    noVoice: 'आवाज़ के लिए Google Chrome ज़रूरी है। आप नमूना आज़मा सकते हैं।',
    micBlocked: 'माइक्रोफ़ोन बंद है। कृपया ब्राउज़र में माइक की अनुमति दें।',
    pleaseCheck: 'कृपया जांचें',
    heard: 'सुना गया',
    visitSavedToast: 'मुलाक़ात सहेजी गई ✓',
    lastVisit: 'पिछली मुलाक़ात',
    from: 'गाँव',
    date: 'तारीख',
    village: 'गाँव',
    type: 'प्रकार',
    risk: 'जोखिम',
    yes: 'हाँ',
    no: 'नहीं',
    monthSuffix: 'महीना',
    given: 'दिया गया',
    field_name: 'नाम',
    field_visitType: 'मुलाक़ात प्रकार',
    field_month: 'महीना',
    field_bp: 'बीपी',
    field_weight: 'वज़न',
    field_medicines: 'दवाइयाँ',
    field_vaccines: 'टीके',
    field_symptoms: 'लक्षण',
    field_nextVisit: 'अगली मुलाक़ात'
  },
  'te-IN': {
    greeting: 'నమస్కారం, లక్ష్మి 👋',
    tagline: 'సందర్శన చెప్పండి. మేము రాస్తాము.',
    speakVisit: 'సందర్శన చెప్పండి',
    trySample: 'నమూనా ప్రయత్నించండి',
    listening: 'వింటోంది…',
    understanding: 'అర్థం చేసుకుంటోంది…',
    speaking: 'మాట్లాడుతోంది…',
    dueToday: 'ఈరోజు చేయాల్సినవి',
    overdue: 'ఆలస్యం',
    todaysVisits: 'ఈరోజు సందర్శనలు',
    noVisits: 'ఈరోజు ఇంకా సందర్శనలు లేవు. మైక్ నొక్కి ప్రారంభించండి.',
    yesSave: 'అవును, సేవ్ చేయండి',
    change: 'మార్చండి',
    cancel: 'రద్దు',
    patients: 'రోగులు',
    register: 'రిజిస్టర్',
    home: 'హోమ్',
    exportCsv: 'CSV ఎగుమతి',
    back: 'వెనుకకు',
    ok: 'సరే',
    field_name: 'పేరు',
    field_month: 'నెల',
    field_bp: 'బీపీ',
    field_weight: 'బరువు',
    field_medicines: 'మందులు',
    field_vaccines: 'టీకాలు',
    field_symptoms: 'లక్షణాలు',
    field_nextVisit: 'తదుపరి సందర్శన'
  },
  'kn-IN': {
    greeting: 'ನಮಸ್ಕಾರ, ಲಕ್ಷ್ಮಿ 👋',
    tagline: 'ಭೇಟಿಯನ್ನು ಹೇಳಿ. ನಾವು ಬರೆಯುತ್ತೇವೆ.',
    speakVisit: 'ಭೇಟಿಯನ್ನು ಹೇಳಿ',
    trySample: 'ಮಾದರಿ ಪ್ರಯತ್ನಿಸಿ',
    listening: 'ಕೇಳುತ್ತಿದೆ…',
    understanding: 'ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತಿದೆ…',
    speaking: 'ಮಾತನಾಡುತ್ತಿದೆ…',
    dueToday: 'ಇಂದು ಬಾಕಿ ಇರುವವು',
    overdue: 'ತಡವಾಗಿದೆ',
    todaysVisits: 'ಇಂದಿನ ಭೇಟಿಗಳು',
    yesSave: 'ಹೌದು, ಉಳಿಸಿ',
    change: 'ಬದಲಿಸಿ',
    cancel: 'ರದ್ದು',
    patients: 'ರೋಗಿಗಳು',
    register: 'ರಿಜಿಸ್ಟರ್',
    home: 'ಮುಖಪುಟ',
    exportCsv: 'CSV ರಫ್ತು',
    back: 'ಹಿಂದೆ',
    ok: 'ಸರಿ',
    field_name: 'ಹೆಸರು',
    field_month: 'ತಿಂಗಳು',
    field_bp: 'ಬಿಪಿ',
    field_weight: 'ತೂಕ',
    field_medicines: 'ಔಷಧಿಗಳು',
    field_vaccines: 'ಲಸಿಕೆಗಳು',
    field_symptoms: 'ಲಕ್ಷಣಗಳು',
    field_nextVisit: 'ಮುಂದಿನ ಭೇಟಿ'
  },
  'ml-IN': {
    greeting: 'നമസ്കാരം, ലക്ഷ്മി 👋',
    tagline: 'സന്ദർശനം പറയൂ. ഞങ്ങൾ എഴുതാം.',
    speakVisit: 'സന്ദർശനം പറയൂ',
    trySample: 'സാമ്പിൾ പരീക്ഷിക്കുക',
    listening: 'കേൾക്കുന്നു…',
    understanding: 'മനസ്സിലാക്കുന്നു…',
    speaking: 'സംസാരിക്കുന്നു…',
    dueToday: 'ഇന്ന് ചെയ്യാനുള്ളവ',
    overdue: 'വൈകി',
    todaysVisits: 'ഇന്നത്തെ സന്ദർശനങ്ങൾ',
    yesSave: 'അതെ, സേവ് ചെയ്യുക',
    change: 'മാറ്റുക',
    cancel: 'റദ്ദാക്കുക',
    patients: 'രോഗികൾ',
    register: 'രജിസ്റ്റർ',
    home: 'ഹോം',
    exportCsv: 'CSV എക്സ്പോർട്ട്',
    back: 'തിരികെ',
    ok: 'ശരി',
    field_name: 'പേര്',
    field_month: 'മാസം',
    field_bp: 'ബിപി',
    field_weight: 'ഭാരം',
    field_medicines: 'മരുന്നുകൾ',
    field_vaccines: 'വാക്സിനുകൾ',
    field_symptoms: 'ലക്ഷണങ്ങൾ',
    field_nextVisit: 'അടുത്ത സന്ദർശനം'
  },
  'mr-IN': {
    greeting: 'नमस्कार, लक्ष्मी 👋',
    tagline: 'भेट बोला. आम्ही लिहितो.',
    speakVisit: 'भेट बोला',
    trySample: 'नमुना वापरून पहा',
    listening: 'ऐकत आहे…',
    understanding: 'समजून घेत आहे…',
    speaking: 'बोलत आहे…',
    dueToday: 'आजच्या भेटी',
    overdue: 'उशीर झाला',
    todaysVisits: 'आजच्या नोंदी',
    yesSave: 'होय, जतन करा',
    change: 'बदला',
    cancel: 'रद्द करा',
    patients: 'रुग्ण',
    register: 'नोंदवही',
    home: 'मुख्य',
    exportCsv: 'CSV निर्यात',
    back: 'मागे',
    ok: 'ठीक आहे',
    field_name: 'नाव',
    field_month: 'महिना',
    field_bp: 'बीपी',
    field_weight: 'वजन',
    field_medicines: 'औषधे',
    field_vaccines: 'लसी',
    field_symptoms: 'लक्षणे',
    field_nextVisit: 'पुढील भेट'
  },
  'bn-IN': {
    greeting: 'নমস্কার, লক্ষ্মী 👋',
    tagline: 'ভিজিট বলুন। আমরা লিখে দেব।',
    speakVisit: 'ভিজিট বলুন',
    trySample: 'নমুনা চেষ্টা করুন',
    listening: 'শুনছে…',
    understanding: 'বুঝছে…',
    speaking: 'বলছে…',
    dueToday: 'আজকের বাকি ভিজিট',
    overdue: 'বিলম্বিত',
    todaysVisits: 'আজকের ভিজিট',
    yesSave: 'হ্যাঁ, সংরক্ষণ করুন',
    change: 'পরিবর্তন করুন',
    cancel: 'বাতিল',
    patients: 'রোগী',
    register: 'রেজিস্টার',
    home: 'হোম',
    exportCsv: 'CSV রপ্তানি',
    back: 'পিছনে',
    ok: 'ঠিক আছে',
    field_name: 'নাম',
    field_month: 'মাস',
    field_bp: 'বিপি',
    field_weight: 'ওজন',
    field_medicines: 'ওষুধ',
    field_vaccines: 'টিকা',
    field_symptoms: 'লক্ষণ',
    field_nextVisit: 'পরবর্তী ভিজিট'
  },
  'gu-IN': {
    greeting: 'નમસ્તે, લક્ષ્મી 👋',
    tagline: 'મુલાકાત બોલો. અમે લખીશું.',
    speakVisit: 'મુલાકાત બોલો',
    trySample: 'નમૂનો અજમાવો',
    listening: 'સાંભળે છે…',
    understanding: 'સમજે છે…',
    speaking: 'બોલે છે…',
    dueToday: 'આજની બાકી મુલાકાત',
    overdue: 'મોડું થયું',
    todaysVisits: 'આજની મુલાકાતો',
    yesSave: 'હા, સાચવો',
    change: 'બદલો',
    cancel: 'રદ કરો',
    patients: 'દર્દીઓ',
    register: 'રજિસ્ટર',
    home: 'હોમ',
    exportCsv: 'CSV નિકાસ',
    back: 'પાછા',
    ok: 'બરાબર',
    field_name: 'નામ',
    field_month: 'મહિનો',
    field_bp: 'બીપી',
    field_weight: 'વજન',
    field_medicines: 'દવાઓ',
    field_vaccines: 'રસી',
    field_symptoms: 'લક્ષણો',
    field_nextVisit: 'આગલી મુલાકાત'
  },
  'pa-IN': {
    greeting: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਲਕਸ਼ਮੀ 👋',
    tagline: 'ਮੁਲਾਕਾਤ ਬੋਲੋ। ਅਸੀਂ ਲਿਖਾਂਗੇ।',
    speakVisit: 'ਮੁਲਾਕਾਤ ਬੋਲੋ',
    trySample: 'ਨਮੂਨਾ ਅਜ਼ਮਾਓ',
    listening: 'ਸੁਣ ਰਿਹਾ ਹੈ…',
    understanding: 'ਸਮਝ ਰਿਹਾ ਹੈ…',
    speaking: 'ਬੋਲ ਰਿਹਾ ਹੈ…',
    dueToday: 'ਅੱਜ ਦੀਆਂ ਬਕਾਇਆ ਮੁਲਾਕਾਤਾਂ',
    overdue: 'ਦੇਰੀ',
    todaysVisits: 'ਅੱਜ ਦੀਆਂ ਮੁਲਾਕਾਤਾਂ',
    yesSave: 'ਹਾਂ, ਸੰਭਾਲੋ',
    change: 'ਬਦਲੋ',
    cancel: 'ਰੱਦ ਕਰੋ',
    patients: 'ਮਰੀਜ਼',
    register: 'ਰਜਿਸਟਰ',
    home: 'ਹੋਮ',
    exportCsv: 'CSV ਨਿਰਯਾਤ',
    back: 'ਪਿੱਛੇ',
    ok: 'ਠੀਕ ਹੈ',
    field_name: 'ਨਾਮ',
    field_month: 'ਮਹੀਨਾ',
    field_bp: 'ਬੀਪੀ',
    field_weight: 'ਭਾਰ',
    field_medicines: 'ਦਵਾਈਆਂ',
    field_vaccines: 'ਟੀਕੇ',
    field_symptoms: 'ਲੱਛਣ',
    field_nextVisit: 'ਅਗਲੀ ਮੁਲਾਕਾਤ'
  },
  'or-IN': {
    greeting: 'ନମସ୍କାର, ଲକ୍ଷ୍ମୀ 👋',
    tagline: 'ସାକ୍ଷାତ କୁହନ୍ତୁ। ଆମେ ଲେଖିବୁ।',
    speakVisit: 'ସାକ୍ଷାତ କୁହନ୍ତୁ',
    trySample: 'ନମୁନା ଚେଷ୍ଟା କରନ୍ତୁ',
    listening: 'ଶୁଣୁଛି…',
    understanding: 'ବୁଝୁଛି…',
    speaking: 'କହୁଛି…',
    dueToday: 'ଆଜିର ବାକି ସାକ୍ଷାତ',
    overdue: 'ବିଳମ୍ବ',
    todaysVisits: 'ଆଜିର ସାକ୍ଷାତ',
    yesSave: 'ହଁ, ସେଭ୍ କରନ୍ତୁ',
    change: 'ବଦଳାନ୍ତୁ',
    cancel: 'ବାତିଲ୍',
    patients: 'ରୋଗୀ',
    register: 'ରେଜିଷ୍ଟର',
    home: 'ହୋମ୍',
    exportCsv: 'CSV ରପ୍ତାନି',
    back: 'ପଛକୁ',
    ok: 'ଠିକ୍ ଅଛି',
    field_name: 'ନାମ',
    field_month: 'ମାସ',
    field_bp: 'ବିପି',
    field_weight: 'ଓଜନ',
    field_medicines: 'ଔଷଧ',
    field_vaccines: 'ଟୀକା',
    field_symptoms: 'ଲକ୍ଷଣ',
    field_nextVisit: 'ପରବର୍ତ୍ତୀ ସାକ୍ଷାତ'
  },
  'as-IN': {
    greeting: 'নমস্কাৰ, লক্ষ্মী 👋',
    tagline: 'ভিজিট কওক। আমি লিখিম।',
    speakVisit: 'ভিজিট কওক',
    trySample: 'নমুনা চেষ্টা কৰক',
    listening: 'শুনি আছে…',
    understanding: 'বুজি আছে…',
    speaking: 'কৈ আছে…',
    dueToday: 'আজিৰ বাকী ভিজিট',
    overdue: 'বিলম্বিত',
    todaysVisits: 'আজিৰ ভিজিট',
    yesSave: 'হয়, সংৰক্ষণ কৰক',
    change: 'সলনি কৰক',
    cancel: 'বাতিল',
    patients: 'ৰোগী',
    register: 'ৰেজিষ্টাৰ',
    home: 'হোম',
    exportCsv: 'CSV ৰপ্তানি',
    back: 'পাছলৈ',
    ok: 'ঠিক আছে',
    field_name: 'নাম',
    field_month: 'মাহ',
    field_bp: 'বিপি',
    field_weight: 'ওজন',
    field_medicines: 'দৰব',
    field_vaccines: 'টীকা',
    field_symptoms: 'লক্ষণ',
    field_nextVisit: 'পৰৱৰ্তী ভিজিট'
  },
  'ur-IN': {
    greeting: 'آداب، لکشمی 👋',
    tagline: 'ملاقات بولیں۔ ہم لکھیں گے۔',
    speakVisit: 'ملاقات بولیں',
    trySample: 'نمونہ آزمائیں',
    listening: 'سن رہا ہے…',
    understanding: 'سمجھ رہا ہے…',
    speaking: 'بول رہا ہے…',
    dueToday: 'آج کی باقی ملاقاتیں',
    overdue: 'تاخیر',
    todaysVisits: 'آج کی ملاقاتیں',
    yesSave: 'ہاں، محفوظ کریں',
    change: 'تبدیل کریں',
    cancel: 'منسوخ',
    patients: 'مریض',
    register: 'رجسٹر',
    home: 'ہوم',
    exportCsv: 'CSV برآمد',
    back: 'واپس',
    ok: 'ٹھیک ہے',
    field_name: 'نام',
    field_month: 'مہینہ',
    field_bp: 'بی پی',
    field_weight: 'وزن',
    field_medicines: 'دوائیں',
    field_vaccines: 'ٹیکے',
    field_symptoms: 'علامات',
    field_nextVisit: 'اگلی ملاقات'
  }
};

let currentLang = 'en-IN';
let availableVoices = [];
const translatorCache = {};
let promptTransCache = loadJsonCache(PROMPT_CACHE_KEY);
let uiTransCache = loadJsonCache(UI_CACHE_KEY);

function loadJsonCache(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch (err) {
    return {};
  }
}

function saveJsonCache(key, obj) {
  try {
    localStorage.setItem(key, JSON.stringify(obj));
  } catch (err) {
    // Ignore storage quota errors
  }
}

/** Translate key using active language, cached UI translations, or English fallback. */
function t(key, params = {}) {
  const dict = I18N[currentLang] || I18N['en-IN'];
  let str = dict[key];
  if ((str === undefined || str === null) && uiTransCache[currentLang] && uiTransCache[currentLang][key]) {
    str = uiTransCache[currentLang][key];
  }
  if (str === undefined || str === null) {
    str = I18N['en-IN'][key];
  }
  if (str === undefined || str === null) {
    str = key;
  }
  return String(str).replace(/\{(\w+)\}/g, (_, k) =>
    params[k] !== undefined && params[k] !== null ? String(params[k]) : ''
  );
}

/* --------------------------------------------------------------------------
   2. Date Helpers (Local timezone safe)
   -------------------------------------------------------------------------- */

function toLocalISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTodayISO() {
  return toLocalISO(new Date());
}

function addDaysISO(baseIso, days) {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toLocalISO(dt);
}

function diffDaysISO(baseIso, targetIso) {
  const [y1, m1, d1] = baseIso.split('-').map(Number);
  const [y2, m2, d2] = targetIso.split('-').map(Number);
  const dt1 = new Date(y1, m1 - 1, d1);
  const dt2 = new Date(y2, m2 - 1, d2);
  return Math.round((dt2 - dt1) / 86400000);
}

function formatShortDate(iso) {
  if (!iso) return '–';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${weekdays[dt.getDay()]}, ${dt.getDate()} ${months[dt.getMonth()]}`;
}

function formatSpokenDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return `${weekdays[dt.getDay()]}, ${dt.getDate()} ${months[dt.getMonth()]}`;
}

/* --------------------------------------------------------------------------
   3. Data Model, Seed Data & LocalStorage
   -------------------------------------------------------------------------- */

function buildSeedData() {
  const today = getTodayISO();
  return {
    worker: { name: 'Lakshmi', village: 'Thondamuthur' },
    patients: [
      {
        id: 'p1',
        name: 'Selvi',
        village: 'North Street',
        phone: '98xxxxxx01',
        nextVisitDate: today,
        reason: 'ANC checkup, 7th month'
      },
      {
        id: 'p2',
        name: 'Selvi R',
        village: 'Temple Street',
        phone: '98xxxxxx02',
        nextVisitDate: addDaysISO(today, 5),
        reason: 'Newborn visit'
      },
      {
        id: 'p3',
        name: 'Muthulakshmi',
        village: 'Kovil Road',
        phone: '98xxxxxx03',
        nextVisitDate: addDaysISO(today, -1),
        reason: 'TT 2nd dose'
      },
      {
        id: 'p4',
        name: 'Sunita',
        village: 'School Street',
        phone: '98xxxxxx04',
        nextVisitDate: addDaysISO(today, 4),
        reason: 'Newborn weight check'
      },
      {
        id: 'p5',
        name: 'Kavya',
        village: 'Lake View',
        phone: '98xxxxxx05',
        nextVisitDate: today,
        reason: 'High BP follow-up'
      }
    ],
    visits: [
      {
        id: 'v1',
        patientId: 'p1',
        date: addDaysISO(today, -14),
        visitType: 'Pregnancy',
        pregnancyMonth: 7,
        bpSys: 120,
        bpDia: 80,
        weightKg: null,
        medicines: ['Iron tablets'],
        vaccines: [],
        symptoms: [],
        nextVisitDate: today,
        riskFlag: false,
        transcript: 'Selvi 7th month BP 120 by 80 iron tablets given',
        language: 'en-IN'
      },
      {
        id: 'v2',
        patientId: 'p2',
        date: addDaysISO(today, -7),
        visitType: 'Newborn',
        pregnancyMonth: null,
        bpSys: null,
        bpDia: null,
        weightKg: null,
        medicines: [],
        vaccines: [],
        symptoms: [],
        nextVisitDate: addDaysISO(today, 5),
        riskFlag: false,
        transcript: 'Selvi R newborn mother checkup',
        language: 'en-IN'
      },
      {
        id: 'v3',
        patientId: 'p3',
        date: addDaysISO(today, -20),
        visitType: 'Pregnancy',
        pregnancyMonth: 5,
        bpSys: 118,
        bpDia: 76,
        weightKg: null,
        medicines: [],
        vaccines: ['TT/Td injection'],
        symptoms: [],
        nextVisitDate: addDaysISO(today, -1),
        riskFlag: false,
        transcript: 'Muthulakshmi 5th month BP 118 by 76 TT injection',
        language: 'en-IN'
      },
      {
        id: 'v4',
        patientId: 'p4',
        date: addDaysISO(today, -3),
        visitType: 'Newborn',
        pregnancyMonth: null,
        bpSys: null,
        bpDia: null,
        weightKg: null,
        medicines: [],
        vaccines: ['BCG'],
        symptoms: [],
        nextVisitDate: addDaysISO(today, 4),
        riskFlag: false,
        transcript: 'Sunita newborn 10 days old BCG done',
        language: 'en-IN'
      },
      {
        id: 'v5',
        patientId: 'p5',
        date: addDaysISO(today, -10),
        visitType: 'Pregnancy',
        pregnancyMonth: 9,
        bpSys: 142,
        bpDia: 92,
        weightKg: null,
        medicines: [],
        vaccines: [],
        symptoms: ['Swelling'],
        nextVisitDate: today,
        riskFlag: true,
        transcript: 'Kavya 9th month BP 142 by 92 swelling',
        language: 'en-IN'
      }
    ]
  };
}

let data = loadData();

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.patients) && Array.isArray(parsed.visits)) {
        return parsed;
      }
    }
  } catch (err) {
    // Fall back to seed data
  }
  const seeded = buildSeedData();
  saveData(seeded);
  return seeded;
}

function saveData(target = data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(target));
  } catch (err) {
    // Ignore quota errors
  }
}

/* --------------------------------------------------------------------------
   4. Multilingual Number Normalisation & Script Name Tables (Fixes 3 & 4)
   -------------------------------------------------------------------------- */

/** All 13 scripts for the 5 seed patient names (longer names ordered first). */
const SEED_NAME_SCRIPTS = {
  'Selvi R': [
    'selvi r', 'செல்வி ஆர்', 'सेल्वी आर', 'सेल्वि आर', 'సెల్వి ఆర్', 'ಸೆಲ್ವಿ ಆರ್',
    'സെൽവി ആർ', 'সেলভি আর', 'સેલ્વી આર', 'ਸੇਲਵੀ ਆਰ', 'ସେଲଭି ଆର', 'سیلوی آر'
  ],
  Selvi: [
    'selvi', 'செல்வி', 'सेल्वी', 'सेल्वि', 'सेल्वा', 'सेल्फी', 'సెల్వి', 'ಸೆಲ್ವಿ',
    'സെൽവി', 'സെല്വി', 'সেলভি', 'સેલ્વી', 'ਸੇਲਵੀ', 'ସେଲଭି', 'سیلوی'
  ],
  Muthulakshmi: [
    'muthulakshmi', 'முத்துலட்சுமி', 'முத்துலக்ஷ்மி', 'मुथुलक्ष्मी', 'मुत्थुलक्ष्मी',
    'ముత్తులక్ష్మి', 'ಮುತ್ತುಲಕ್ಷ್ಮಿ', 'മുത്തുലക്ഷ്മി', 'মুথুলক্ষ্মী', 'મુથુલક્ષ્મી',
    'ਮੁਥੁਲਕਸ਼ਮੀ', 'ମୁଥୁଲକ୍ଷ୍ମୀ', 'متھولکشمی'
  ],
  Sunita: [
    'sunita', 'சுனிதா', 'சுநீதா', 'सुनीता', 'सुनिता', 'సునీత', 'సునిత',
    'ಸುನೀತಾ', 'ಸುನಿತಾ', 'സുനിത', 'സുനീത', 'সুনীতা', 'সুনিতা', 'સુનીતા',
    'સુનિતા', 'ਸੁਨੀਤਾ', 'ਸੁਨਿਤਾ', 'ସୁନୀତା', 'ସୁନିତା', 'سنیتا'
  ],
  Kavya: [
    'kavya', 'காவ்யா', 'காவி்யா', 'काव्या', 'काव्य', 'కావ్య', 'కావ్యా',
    'ಕಾವ್ಯ', 'ಕಾವ್ಯಾ', 'കാവ്യ', 'കാവ്യാ', 'কাব্য', 'কাব্যা', 'કાવ્યા', 'કાવ્ય',
    'ਕਾਵਿਆ', 'ਕਾਵਯਾ', 'କାବ୍ୟା', 'کاویا'
  ]
};

const NATIVE_DIGIT_RANGES = [
  0x0966, // Devanagari
  0x09E6, // Bengali / Assamese
  0x0AE6, // Gujarati
  0x0A66, // Gurmukhi
  0x0B66, // Odia
  0x0BE6, // Tamil
  0x0C66, // Telugu
  0x0CE6, // Kannada
  0x0D66, // Malayalam
  0x06F0, // Urdu / Extended Arabic
  0x0660  // Arabic-Indic
];

const ENGLISH_NUMBER_WORDS = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15,
  sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
  thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
  hundred: 100,
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5,
  sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10
};

/** Full Tamil number words including compounds (1-100, hundreds, ordinals). */
const TAMIL_NUMBER_WORDS = {
  'ஒன்று': 1, 'ஒண்ணு': 1, 'ஒரு': 1, 'முதல்': 1, 'ஒன்றாவது': 1,
  'இரண்டு': 2, 'ரெண்டு': 2, 'இரண்டாவது': 2, 'ரெண்டாவது': 2,
  'மூன்று': 3, 'மூணு': 3, 'மூன்றாவது': 3, 'மூணாவது': 3,
  'நான்கு': 4, 'நாலு': 4, 'நான்காவது': 4, 'நாலாவது': 4,
  'ஐந்து': 5, 'அஞ்சு': 5, 'ஐந்தாவது': 5, 'அஞ்சாவது': 5,
  'ஆறு': 6, 'ஆறாவது': 6,
  'ஏழு': 7, 'ஏழாவது': 7,
  'எட்டு': 8, 'எட்டாவது': 8,
  'ஒன்பது': 9, 'ஒன்பதாவது': 9,
  'பத்து': 10, 'பத்தாவது': 10,
  'பதினொன்று': 11, 'பதினொண்ணு': 11,
  'பன்னிரண்டு': 12, 'பன்னெண்டு': 12,
  'பதிமூன்று': 13, 'பதிமூணு': 13,
  'பதினான்கு': 14, 'பதினாலு': 14,
  'பதினைந்து': 15, 'பதினஞ்சு': 15,
  'பதினாறு': 16, 'பதினேழு': 17, 'பதினெட்டு': 18, 'பத்தொன்பது': 19,
  'இருபது': 20, 'முப்பது': 30, 'நாற்பது': 40, 'ஐம்பது': 50,
  'அறுபது': 60, 'எழுபது': 70, 'எண்பது': 80, 'தொண்ணூறு': 90, 'நூறு': 100,
  'இருநூறு': 200
};

const TAMIL_PREFIX_VALUES = {
  'நூற்று': 100, 'நூத்தி': 100, 'நூற்றி': 100,
  'இருபத்தி': 20, 'இருபத்து': 20,
  'முப்பத்தி': 30, 'முப்பத்து': 30,
  'நாற்பத்தி': 40, 'நாற்பத்து': 40,
  'ஐம்பத்தி': 50, 'ஐம்பத்து': 50,
  'அறுபத்தி': 60, 'அறுபத்து': 60,
  'எழுபத்தி': 70, 'எழுபத்து': 70,
  'எண்பத்தி': 80, 'எண்பத்து': 80,
  'தொண்ணூற்றி': 90, 'தொண்ணூற்று': 90
};

/** Full Hindi number words 1 to 100 + ordinals (including spelling variants). */
const HINDI_NUMBER_WORDS = {
  'एक': 1, 'पहला': 1, 'पहली': 1, 'पहले': 1,
  'दो': 2, 'दूसरा': 2, 'दूसरी': 2, 'दूसरे': 2,
  'तीन': 3, 'तीसरा': 3, 'तीसरी': 3, 'तीसरे': 3,
  'चार': 4, 'चौथा': 4, 'चौथी': 4, 'चौथे': 4,
  'पांच': 5, 'पाँच': 5, 'पांचवां': 5, 'पाँचवाँ': 5, 'पांचवीं': 5, 'पांचवें': 5,
  'छह': 6, 'छः': 6, 'छे': 6, 'छठा': 6, 'छठी': 6, 'छठे': 6,
  'सात': 7, 'सातवां': 7, 'सातवाँ': 7, 'सातवीं': 7, 'सातवें': 7,
  'आठ': 8, 'आठवां': 8, 'आठवाँ': 8, 'आठवीं': 8, 'आठवें': 8,
  'नौ': 9, 'नौवां': 9, 'नौवाँ': 9, 'नौवीं': 9, 'नौवें': 9,
  'दस': 10, 'दसवां': 10, 'दसवाँ': 10, 'दसवीं': 10, 'दसवें': 10,
  'ग्यारह': 11, 'बारह': 12, 'तेरह': 13, 'चौदह': 14, 'पंद्रह': 15, 'पन्द्रह': 15,
  'सोलह': 16, 'सत्रह': 17, 'अठारह': 18, 'अट्ठारह': 18, 'उन्नीस': 19, 'बीस': 20,
  'इक्कीस': 21, 'बाईस': 22, 'तेईस': 23, 'चौबीस': 24, 'पच्चीस': 25,
  'छब्बीस': 26, 'सत्ताईस': 27, 'अट्ठाईस': 28, 'उनतीस': 29, 'तीस': 30,
  'इकतीस': 31, 'बत्तीस': 32, 'तैंतीस': 33, 'चौंतीस': 34, 'पैंतीस': 35,
  'छत्तीस': 36, 'सैंतीस': 37, 'अड़तीस': 38, 'उनतालीस': 39, 'चालीस': 40,
  'इकतालीस': 41, 'बयालीस': 42, 'तैंतालीस': 43, 'चवालीस': 44, 'पैंतालीस': 45,
  'छियालीस': 46, 'सैंतालीस': 47, 'अड़तालीस': 48, 'उनचास': 49, 'पचास': 50,
  'इक्यावन': 51, 'बावन': 52, 'तिरेपन': 53, 'तिरपन': 53, 'चौवन': 54, 'पचपन': 55,
  'छप्पन': 56, 'सत्तावन': 57, 'अट्ठावन': 58, 'उनसठ': 59, 'साठ': 60,
  'इकसठ': 61, 'बासठ': 62, 'तिरेसठ': 63, 'तिरसठ': 63, 'चौंसठ': 64, 'पैंसठ': 65,
  'छियासठ': 66, 'सड़सठ': 67, 'अड़सठ': 68, 'उनहत्तर': 69, 'सत्तर': 70,
  'इकहत्तर': 71, 'बहत्तर': 72, 'तिहत्तर': 73, 'चौहत्तर': 74, 'पचहत्तर': 75,
  'छहत्तर': 76, 'सतहत्तर': 77, 'अठहत्तर': 78, 'उन्यासी': 79, 'अस्सी': 80,
  'इक्यासी': 81, 'बयासी': 82, 'तिरासी': 83, 'चौरासी': 84, 'पचासी': 85,
  'छियासी': 86, 'सत्तासी': 87, 'अट्ठासी': 88, 'नवासी': 89, 'नब्बे': 90,
  'इक्यानवे': 91, 'बानवे': 92, 'तिरानवे': 93, 'चौरानवे': 94, 'पचानवे': 95,
  'छियानवे': 96, 'सत्तानवे': 97, 'अट्ठानवे': 98, 'निन्यानवे': 99, 'सौ': 100
};

/** Additional Indic script 1-10 number words for offline fallback across languages. */
const EXTRA_INDIC_NUMBERS = {
  'ఒకటి': 1, 'రెండు': 2, 'మూడు': 3, 'నాలుగు': 4, 'ఐదు': 5, 'ఆరు': 6, 'ఏడు': 7, 'ఎనిమిది': 8, 'ఎనిమిదో': 8, 'తొమ్మిది': 9, 'పది': 10,
  'ಒಂದು': 1, 'ಎರಡು': 2, 'ಮೂರು': 3, 'ನಾಲ್ಕು': 4, 'ಐದು': 5, 'ಆರು': 6, 'ಏಳು': 7, 'ಎಂಟು': 8, 'ಎಂಟನೇ': 8, 'ಒಂಬತ್ತು': 9, 'ಹತ್ತು': 10,
  'ഒന്ന്': 1, 'രണ്ട്': 2, 'മൂന്ന്': 3, 'നാല്': 4, 'അഞ്ച്': 5, 'ആറ്': 6, 'ഏഴ്': 7, 'എട്ട്': 8, 'എട്ടാം': 8, 'ഒമ്പത്': 9, 'പത്ത്': 10,
  'এক': 1, 'দুই': 2, 'তিন': 3, 'চার': 4, 'পাঁচ': 5, 'ছয়': 6, 'সাত': 7, 'আট': 8, 'নয়': 9, 'দশ': 10,
  'एक': 1, 'दोन': 2, 'तीन': 3, 'चार': 4, 'पाच': 5, 'सहा': 6, 'सात': 7, 'आठ': 8, 'आठवा': 8, 'नऊ': 9, 'दहा': 10,
  'એક': 1, 'બે': 2, 'ત્રણ': 3, 'ચાર': 4, 'પાંચ': 5, 'છ': 6, 'સાત': 7, 'આઠ': 8, 'આઠમો': 8, 'નવ': 9, 'દસ': 10
};

const NON_NAME_KEYWORDS = new Set([
  'bp', 'pressure', 'blood', 'month', 'months', 'mahina', 'mahine', 'maasam', 'masam',
  'maadham', 'maatham', 'weight', 'weighs', 'kg', 'kilo', 'kilos', 'kilogram', 'iron', 'ifa',
  'calcium', 'folic', 'ors', 'zinc', 'paracetamol', 'crocin', 'dolo', 'deworming',
  'albendazole', 'tt', 'td', 'bcg', 'polio', 'opv', 'penta', 'pentavalent', 'measles',
  'hep', 'hepatitis', 'rota', 'rotavirus', 'bleeding', 'fever', 'swelling', 'swollen', 'fits',
  'seizure', 'convulsion', 'headache', 'blurred', 'blurry', 'vomiting', 'pregnant', 'pregnancy',
  'baby', 'newborn', 'next', 'visit', 'tomorrow', 'today', 'yesterday', 'week', 'weeks',
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
  'tablet', 'tablets', 'pill', 'pills', 'injection', 'shot', 'given', 'done', 'please', 'check',
  'yes', 'yeah', 'ok', 'okay', 'correct', 'right', 'no', 'nope', 'wrong', 'change',
  'महीना', 'महीने', 'बीपी', 'वजन', 'वज़न', 'बुखार', 'बच्चा', 'अगले', 'மாதம்', 'மாசம்', 'பிபி', 'வெயிட்'
]);

/** Convert native Indian/Arabic digits to ASCII digits 0-9. */
function convertNativeDigits(str) {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    let replaced = false;
    for (const base of NATIVE_DIGIT_RANGES) {
      if (code >= base && code <= base + 9) {
        out += String(code - base);
        replaced = true;
        break;
      }
    }
    if (!replaced) out += str[i];
  }
  return out;
}

/** Pre-normalise text: convert native digits + English/Tamil/Hindi number words to ASCII digits. */
function preNormalise(rawText) {
  let text = convertNativeDigits(String(rawText || '').trim());
  // Lowercase ASCII letters only while preserving all Indian scripts
  text = text.replace(/[A-Z]+/g, (m) => m.toLowerCase());
  // Ordinals like 1st..10th -> 1..10
  text = text.replace(/\b(1st|2nd|3rd|[4-9]th|10th)\b/g, (m) => m.replace(/(st|nd|rd|th)$/, ''));

  const tokens = text.split(/\s+/).filter(Boolean);
  const out = [];
  let i = 0;

  const stripEdges = (tok) => {
    const m = tok.match(/^([("'“‘]*)(.+?)([)"'”’.,;:!?।]*)$/);
    return m ? { pre: m[1], core: m[2], post: m[3] } : { pre: '', core: tok, post: '' };
  };

  while (i < tokens.length) {
    const t0 = stripEdges(tokens[i]);
    const w0 = t0.core;

    // 1. Check English number sequences
    if (ENGLISH_NUMBER_WORDS[w0] !== undefined) {
      let numVal = 0;
      let j = i;
      let lastPost = t0.post;
      while (j < tokens.length) {
        const tj = stripEdges(tokens[j]);
        const wj = tj.core;
        if (wj === 'and' && j > i && j + 1 < tokens.length) {
          const nxt = stripEdges(tokens[j + 1]);
          if (ENGLISH_NUMBER_WORDS[nxt.core] !== undefined) {
            j += 1;
            continue;
          }
        }
        const val = ENGLISH_NUMBER_WORDS[wj];
        if (val === undefined) break;

        if (val === 100) {
          numVal = (numVal === 0 ? 1 : numVal) * 100;
        } else if (numVal === 1 || numVal === 2) {
          if (val >= 10) numVal = numVal * 100 + val;
          else break;
        } else if (numVal >= 20 && numVal % 10 === 0 && val < 10) {
          numVal += val;
        } else if (numVal >= 100 && numVal % 100 === 0 && val < 100) {
          numVal += val;
        } else if (numVal === 0) {
          numVal = val;
        } else {
          break;
        }
        lastPost = tj.post;
        j += 1;
        if (lastPost) break;
      }
      out.push(`${t0.pre}${numVal}${lastPost}`);
      i = j;
      continue;
    }

    // 2. Check Tamil number sequences (including நூற்று / நூத்தி + இருபத்தி ஐந்து)
    if (TAMIL_PREFIX_VALUES[w0] !== undefined || TAMIL_NUMBER_WORDS[w0] !== undefined) {
      let numVal = 0;
      let j = i;
      let lastPost = t0.post;
      while (j < tokens.length) {
        const tj = stripEdges(tokens[j]);
        const wj = tj.core;
        if (TAMIL_PREFIX_VALUES[wj] !== undefined) {
          numVal += TAMIL_PREFIX_VALUES[wj];
          lastPost = tj.post;
          j += 1;
          if (lastPost) break;
          continue;
        }
        if (TAMIL_NUMBER_WORDS[wj] !== undefined) {
          const v = TAMIL_NUMBER_WORDS[wj];
          if (numVal === 0 || (numVal >= 100 && v < 100) || (numVal >= 20 && numVal % 10 === 0 && v < 10)) {
            numVal += v;
            lastPost = tj.post;
            j += 1;
            if (lastPost) break;
            continue;
          }
        }
        break;
      }
      out.push(`${t0.pre}${numVal}${lastPost}`);
      i = j;
      continue;
    }

    // 3. Check Hindi number sequences (including "एक सौ बीस" -> 120)
    if (HINDI_NUMBER_WORDS[w0] !== undefined) {
      let numVal = 0;
      let j = i;
      let lastPost = t0.post;
      while (j < tokens.length) {
        const tj = stripEdges(tokens[j]);
        const wj = tj.core;
        const v = HINDI_NUMBER_WORDS[wj];
        if (v === undefined) break;

        if (v === 100) {
          numVal = (numVal === 0 ? 1 : numVal) * 100;
        } else if (numVal === 0) {
          numVal = v;
        } else if (numVal >= 100 && numVal % 100 === 0 && v < 100) {
          numVal += v;
        } else {
          break;
        }
        lastPost = tj.post;
        j += 1;
        if (lastPost) break;
      }
      out.push(`${t0.pre}${numVal}${lastPost}`);
      i = j;
      continue;
    }

    // 4. Check extra Indic 1-10 number words
    if (EXTRA_INDIC_NUMBERS[w0] !== undefined) {
      out.push(`${t0.pre}${EXTRA_INDIC_NUMBERS[w0]}${t0.post}`);
      i += 1;
      continue;
    }

    out.push(tokens[i]);
    i += 1;
  }

  return out.join(' ');
}

/* --------------------------------------------------------------------------
   5. Translation Pipeline (Chrome Translator API -> MyMemory -> Offline)
   -------------------------------------------------------------------------- */

function getBaseLangCode(bcp47) {
  return String(bcp47 || 'en-IN').split('-')[0].toLowerCase();
}

function withTimeout(promise, ms = 4000) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))
  ]);
}

/** Translate text between two base language codes with 4s timeout per attempt. */
async function translatePair(text, srcBase, tgtBase) {
  if (!text || !srcBase || !tgtBase || srcBase === tgtBase) {
    return { text, via: 'none' };
  }

  // 1. Chrome built-in on-device Translator API
  try {
    if ('Translator' in self && typeof self.Translator.availability === 'function') {
      const avail = await withTimeout(
        self.Translator.availability({ sourceLanguage: srcBase, targetLanguage: tgtBase }),
        4000
      );
      if (avail && avail !== 'unavailable') {
        const key = `${srcBase}->${tgtBase}`;
        if (!translatorCache[key]) {
          translatorCache[key] = await withTimeout(
            self.Translator.create({ sourceLanguage: srcBase, targetLanguage: tgtBase }),
            4000
          );
        }
        const out = await withTimeout(translatorCache[key].translate(text), 4000);
        if (out && typeof out === 'string') {
          return { text: out, via: 'chrome' };
        }
      }
    }
  } catch (err) {
    // Fall through to MyMemory
  }

  // 2. Free MyMemory translation API (4s timeout)
  try {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return { text: '', via: 'offline-fallback' };
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    const url =
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}` +
      `&langpair=${encodeURIComponent(srcBase)}|${encodeURIComponent(tgtBase)}`;
    const res = await fetch(url, { signal: ctrl.signal });
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      const translated = json && json.responseData && json.responseData.translatedText;
      if (
        translated &&
        typeof translated === 'string' &&
        !/^MYMEMORY WARNING/i.test(translated) &&
        !/^PLEASE SELECT/i.test(translated)
      ) {
        return { text: translated, via: 'mymemory' };
      }
    }
  } catch (err) {
    // Offline or network timeout: silently fall through
  }

  return { text: '', via: 'offline-fallback' };
}

/** Translate English read-back / UI prompt into target language and cache it. */
async function translateFromEnglish(englishText, targetLang) {
  const base = getBaseLangCode(targetLang);
  if (base === 'en' || !englishText) return englishText;

  if (!promptTransCache[base]) promptTransCache[base] = {};
  if (promptTransCache[base][englishText]) {
    return promptTransCache[base][englishText];
  }

  const res = await translatePair(englishText, 'en', base);
  if (res.text) {
    promptTransCache[base][englishText] = res.text;
    saveJsonCache(PROMPT_CACHE_KEY, promptTransCache);
    return res.text;
  }
  return englishText;
}

/* --------------------------------------------------------------------------
   6. Rule-Based Field Extractors & understand() Pipeline (Fixes 1, 3, 4, 5)
   -------------------------------------------------------------------------- */

function levenshtein(a, b) {
  const s = a.toLowerCase();
  const tStr = b.toLowerCase();
  const m = s.length;
  const n = tStr.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = s[i - 1] === tStr[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

/** Check whether text contains a whole-token/word match across scripts. */
function containsTokenOrPhrase(text, phrase) {
  const escaped = phrase.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[\\s,.;:!?।])${escaped}(?=$|[\\s,.;:!?।])`, 'i').test(text);
}

const COMMON_NAME_TRANSLITERATIONS = {
  'कविता': 'Kavita',
  'கவிதா': 'Kavita',
  'रेवती': 'Revathi',
  'ரேவதி': 'Revathi',
  'पूजा': 'Pooja',
  'பூஜா': 'Pooja',
  'आशा': 'Asha',
  'ஆஷா': 'Asha',
  'मीना': 'Meena',
  'மீனா': 'Meena',
  'अनीता': 'Anita',
  'அனிता': 'Anita',
  'அனிதா': 'Anita',
  'गीता': 'Geeta',
  'கீதா': 'Geeta',
  'राधा': 'Radha',
  'ராதா': 'Radha',
  'लक्ष्मी': 'Lakshmi',
  'லட்சுமி': 'Lakshmi'
};

/** Extract patient name from original + translated texts using 13-script table and fuzzy match. */
function extractName(origText, transText, preselectedPatientId) {
  if (preselectedPatientId) {
    const found = data.patients.find((p) => p.id === preselectedPatientId);
    if (found) {
      return { name: found.name, patientId: found.id, nativeName: found.nativeName || null, similarMatches: [] };
    }
  }

  const combinedSearch = [origText || '', transText || ''];

  // 1. Exact match against patients (longer names checked first: "Selvi R" before "Selvi")
  const sortedPatients = [...data.patients].sort((a, b) => b.name.length - a.name.length);
  for (const p of sortedPatients) {
    const forms = new Set([p.name.toLowerCase()]);
    if (SEED_NAME_SCRIPTS[p.name]) {
      SEED_NAME_SCRIPTS[p.name].forEach((f) => forms.add(f.toLowerCase()));
    }
    if (Array.isArray(p.aliases)) {
      p.aliases.forEach((a) => forms.add(String(a).toLowerCase()));
    }
    for (const form of forms) {
      if (combinedSearch.some((txt) => containsTokenOrPhrase(txt, form))) {
        return { name: p.name, patientId: p.id, nativeName: p.nativeName || null, similarMatches: [] };
      }
    }
  }

  // 2. Fuzzy match against English translation (or original Latin words) with Levenshtein <= 2 (> 4 letters)
  const fuzzySource = (transText || origText || '').toLowerCase();
  const normWords = fuzzySource.split(/[\s,.;:!?।]+/).filter(Boolean);
  const fuzzyMatches = [];

  for (const p of data.patients) {
    const pLower = p.name.toLowerCase();
    const pFirst = pLower.split(/\s+/)[0];
    const maxFull = pLower.length <= 5 ? 1 : 2;
    const maxFirst = pFirst.length <= 5 ? 1 : 2;
    let matched = false;
    for (let idx = 0; idx < normWords.length; idx++) {
      const w = normWords[idx];
      const twoWords = idx + 1 < normWords.length ? `${w} ${normWords[idx + 1]}` : w;
      if (pLower.length > 4 && levenshtein(twoWords, pLower) <= maxFull) {
        matched = true;
        break;
      }
      if (pFirst.length > 4 && levenshtein(w, pFirst) <= maxFirst) {
        matched = true;
        break;
      }
    }
    if (matched) fuzzyMatches.push(p);
  }

  if (fuzzyMatches.length === 1) {
    return {
      name: fuzzyMatches[0].name,
      patientId: fuzzyMatches[0].id,
      nativeName: fuzzyMatches[0].nativeName || null,
      similarMatches: []
    };
  }
  if (fuzzyMatches.length >= 2) {
    return {
      name: fuzzyMatches[0].name,
      patientId: fuzzyMatches[0].id,
      nativeName: fuzzyMatches[0].nativeName || null,
      similarMatches: fuzzyMatches
    };
  }

  // 3. New patient: use known phonetic transliteration if original first word is a known name,
  //    else prefer first word of English translation, capitalised, and keep original word.
  const transFirst = ((transText || '').trim().split(/[\s,.;:!?।]+/).filter(Boolean)[0] || '').trim();
  const origFirst = ((origText || '').trim().split(/[\s,.;:!?।]+/).filter(Boolean)[0] || '').trim();
  const candidate = COMMON_NAME_TRANSLITERATIONS[origFirst] || transFirst || origFirst;

  if (
    candidate &&
    !/^\d+(\.\d+)?$/.test(candidate) &&
    !NON_NAME_KEYWORDS.has(candidate.toLowerCase()) &&
    candidate.length >= 2
  ) {
    const formatted = candidate.charAt(0).toUpperCase() + candidate.slice(1);
    return {
      name: formatted,
      patientId: null,
      nativeName: origFirst && origFirst !== candidate ? origFirst : null,
      similarMatches: []
    };
  }

  return { name: null, patientId: null, nativeName: null, similarMatches: [] };
}

/** Extract BP from pre-normalised or English-translated text. */
function extractBP(normText, allowBarePair = false) {
  const bpSeps = '(?:\\/|by|over|and|-|बाई|बटा|बाय|பை|బై|ಬೈ|ബൈ|বাই|બાય|ਬਾਈ|ବାଇ)';
  const bpNorm = normText.replace(new RegExp(`(\\d+)\\s*${bpSeps}\\s*(\\d+)`, 'gi'), '$1/$2');

  const bpWords = '(?:bp|blood\\s*pressure|pressure|बीपी|பிபி|బీపీ|ಬಿಪಿ|ബിപി|বিপি|બીપી|ਬੀਪੀ|ବିପି|بی\\s*پی)';
  const afterKeyword = bpNorm.match(
    new RegExp(`${bpWords}(?:\\s+is|\\s*:)?\\D{0,15}?(\\d{2,4})\\s*(?:\\/|-|\\s)\\s*(\\d{2,4})`, 'i')
  );
  if (afterKeyword) {
    return { bpSys: parseInt(afterKeyword[1], 10), bpDia: parseInt(afterKeyword[2], 10) };
  }

  const pairs = [...bpNorm.matchAll(/(?:^|[^\d])(\d{2,4})\/(\d{2,4})(?=$|[^\d])/g)];
  if (pairs.length === 1) {
    return { bpSys: parseInt(pairs[0][1], 10), bpDia: parseInt(pairs[0][2], 10) };
  }

  if (allowBarePair) {
    const bare = bpNorm.match(/(\d{2,4})\s*(?:\/|-|\s)\s*(\d{2,4})/);
    if (bare) {
      return { bpSys: parseInt(bare[1], 10), bpDia: parseInt(bare[2], 10) };
    }
  }

  return { bpSys: null, bpDia: null };
}

/** Extract pregnancy month from normalised text. */
function extractMonth(normText, allowBareNumber = false) {
  const monthWords =
    '(?:months?|mahina|mahine|maasam|masam|maadham|maatham|மாதம்|மாசம்|महीना|महीने|माह|నెల|ತಿಂಗಳು|മാസം|महिना|মাস|મહિનો|ਮਹੀਨਾ|ମାସ|ماہ|مہینہ)';
  let m = normText.match(new RegExp(`(\\d{1,2})\\s*(?:st|nd|rd|th)?\\s*${monthWords}`, 'i'));
  if (!m) {
    m = normText.match(new RegExp(`${monthWords}\\s*(?:of|:)?\\s*(\\d{1,2})`, 'i'));
  }
  if (!m) {
    m = normText.match(/pregnant\s+(?:for\s+)?(\d{1,2})\s+months?/i);
  }
  if (m) return parseInt(m[1], 10);

  if (allowBareNumber) {
    const bare = normText.match(/(\d{1,2})/);
    if (bare) return parseInt(bare[1], 10);
  }
  return null;
}

/** Extract weight in kg from normalised text. */
function extractWeight(normText, allowBareNumber = false) {
  const weightUnits = '(?:kg|kilos?|kilograms?|किलो|कलो|கிலோ|కిలో|ಕೆಜಿ|കിലോ|কেজি|કિલો|ਕਿਲੋ)';
  let m = normText.match(new RegExp(`(\\d{1,3}(?:\\.\\d+)?)\\s*${weightUnits}`, 'i'));
  if (!m) {
    m = normText.match(
      /(?:weight|weighs|wazan|vajan|वजन|वज़न|எடை|வெயிட்)\s*(?:is|of|:)?\s*(\d{1,3}(?:\.\d+)?)/i
    );
  }
  if (m) return parseFloat(m[1]);

  if (allowBareNumber) {
    const bare = normText.match(/(\d{1,3}(?:\.\d+)?)/);
    if (bare) return parseFloat(bare[1]);
  }
  return null;
}

/** Extract standardised medicines from English or native text. */
function extractMedicines(normText) {
  const rules = [
    [
      'Iron tablets',
      [
        'iron pills', 'iron tablet', 'iron tablets', 'iron medicine', 'iron capsule', 'iron maathirai',
        'iron', 'ifa', 'இரும்பு', 'அயர்ன்', 'आयरन', 'लौह', 'ఐరన్', 'ಐರನ್', 'അയൺ', 'আয়রন', 'आयर्न', 'આયર્ન'
      ]
    ],
    ['Calcium tablets', ['calcium pills', 'calcium tablet', 'calcium', 'கால்சியம்', 'कैल्शियम', 'कॅल्शियम']],
    ['Folic acid', ['folic acid', 'folic', 'फोलिक']],
    ['ORS', ['o.r.s', 'ors', 'ஓ.ஆர்.எஸ்', 'ओआरएस']],
    ['Zinc', ['zinc', 'ज़िंक', 'जिंक', 'ஜிங்க்']],
    ['Paracetamol', ['paracetamol', 'crocin', 'dolo', 'பாரசிட்டமால்', 'पैरासिटामोल']],
    ['Deworming tablet', ['deworming', 'albendazole', 'worm tablet']]
  ];
  const found = [];
  for (const [label, keys] of rules) {
    if (keys.some((k) => normText.includes(k))) found.push(label);
  }
  return found;
}

/** Extract standardised vaccines from English or native text. */
function extractVaccines(normText, isPregnantHint = false) {
  const rules = [
    [
      'TT/Td injection',
      ['tt injection', 'td injection', 'tetanus shot', 'tetanus', 'டிடி ஊசி', 'டிடி', 'टीटी इंजेक्शन', 'टीटी', 'tt', 'td']
    ],
    ['BCG', ['bcg']],
    ['Polio (OPV)', ['polio', 'opv']],
    ['Pentavalent', ['pentavalent', 'penta']],
    ['Measles-Rubella', ['measles', 'mr']],
    ['Hepatitis B', ['hepatitis b', 'hepatitis', 'hep b']],
    ['Rotavirus', ['rotavirus', 'rota']]
  ];
  const found = [];
  for (const [label, keys] of rules) {
    const matched = keys.some((k) => {
      if (k === 'tt' || k === 'td' || k === 'mr') {
        return containsTokenOrPhrase(normText, k);
      }
      return normText.includes(k);
    });
    if (matched) found.push(label);
  }
  // Map generic "injection given" / "shot given" to TT/Td when visit is Pregnancy
  if (
    found.length === 0 &&
    isPregnantHint &&
    /(injection given|shot given|gave injection|ஊசி போட்டாச்சு|इंजेक्शन)/i.test(normText)
  ) {
    found.push('TT/Td injection');
  }
  return found;
}

/** Extract standardised symptoms from English or native text. */
function extractSymptoms(normText) {
  const clean = normText.replace(/blood\s*pressure/gi, '');
  const rules = [
    ['Bleeding', ['bleeding', 'blood', 'ரத்தம்', 'இரத்தப்போக்கு', 'खून', 'रक्तस्राव']],
    ['Fever', ['fever', 'காய்ச்சல்', 'बुखार', 'జ్వరం', 'ಜ್ವರ', 'പനി', 'ताप', 'জ্বর', 'તાવ', 'ਬੁਖਾਰ']],
    ['Swelling', ['swollen legs', 'swollen', 'swelling', 'வீக்கம்', 'सूजन']],
    ['Fits', ['fits', 'seizure', 'convulsion', 'வலிப்பு', 'दौरा']],
    ['Severe headache', ['headache', 'தலைவலி', 'सिरदर्द']],
    ['Blurred vision', ['blurry vision', 'blurred vision', 'blurry', 'கண் மங்கல்', 'धुंधला']],
    ['Vomiting', ['vomiting', 'வாந்தி', 'उल्टी']]
  ];
  const found = [];
  for (const [label, keys] of rules) {
    if (keys.some((k) => clean.includes(k))) found.push(label);
  }
  return found;
}

/** Extract next visit date strictly AFTER today, or null if not found/not future. */
function extractNextVisitDate(normText) {
  const today = getTodayISO();
  const [y, m, d] = today.split('-').map(Number);
  const todayDt = new Date(y, m - 1, d);
  const todayDay = todayDt.getDay();

  let candidate = null;

  if (/(day after tomorrow|naalai marunaal|நாளை மறுநாள்|परसों|parson)/i.test(normText)) {
    candidate = addDaysISO(today, 2);
  } else if (/(tomorrow|naalai|நாளை|कल|(^|\s)kal(\s|$))/i.test(normText)) {
    candidate = addDaysISO(today, 1);
  } else if (/(next week|adutha vaaram|அடுத்த வாரம்|अगले हफ्ते|अगले सप्ताह|agla hafta|agle hafte)/i.test(normText)) {
    candidate = addDaysISO(today, 7);
  } else {
    // "in 2 weeks", "after 2 weeks", "2 weeks"
    const weeksMatch = normText.match(/(?:in|after)?\s*(\d{1,2})\s*weeks?/i);
    if (weeksMatch) {
      candidate = addDaysISO(today, parseInt(weeksMatch[1], 10) * 7);
    }
  }

  if (!candidate) {
    // "in 3 days", "after 3 days", "3 days later" (exclude "N days old")
    const maskedAge = normText.replace(/\d+\s*days?\s+old/gi, '');
    const nDaysMatch = maskedAge.match(
      /(?:\bin|\bafter)\s+(\d{1,3})\s*(?:days?\s*(?:later)?|நாள்|दिन)\b|\b(\d{1,3})\s*(?:days?\s+later|நாள்|दिन)\b/i
    );
    if (nDaysMatch) {
      const n = parseInt(nDaysMatch[1] || nDaysMatch[2], 10);
      if (n > 0) candidate = addDaysISO(today, n);
    }
  }

  if (!candidate) {
    // Explicit month-day like "5 December", "5th December", "on the 5th of December", "December 5"
    const months = [
      'january', 'february', 'march', 'april', 'may', 'june',
      'july', 'august', 'september', 'october', 'november', 'december',
      'jan', 'feb', 'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'sept', 'oct', 'nov', 'dec'
    ];
    const monthIndex = (name) => {
      const idx = months.indexOf(name.toLowerCase());
      if (idx < 12) return idx;
      const shortMap = { jan: 0, feb: 1, mar: 2, apr: 3, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11 };
      return shortMap[name.toLowerCase()];
    };
    const mRegex = months.join('|');
    const dm = normText.match(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:of\\s*)?\\b(${mRegex})\\b`, 'i'));
    const md = normText.match(new RegExp(`\\b(${mRegex})\\s*(\\d{1,2})(?:st|nd|rd|th)?\\b`, 'i'));
    if (dm || md) {
      const dayNum = parseInt(dm ? dm[1] : md[2], 10);
      const monIdx = monthIndex(dm ? dm[2] : md[1]);
      if (dayNum >= 1 && dayNum <= 31 && monIdx !== undefined) {
        let target = new Date(y, monIdx, dayNum);
        if (toLocalISO(target) <= today) {
          target = new Date(y + 1, monIdx, dayNum);
        }
        candidate = toLocalISO(target);
      }
    }
  }

  if (!candidate) {
    // Only match day-of-month right after "on the" or "date" (e.g. "on the 5th", "date 5th")
    const dom = normText.match(/\b(?:on\s+the|date(?:\s+is)?)\s+(\d{1,2})(?:st|nd|rd|th)?\b/i);
    if (dom) {
      const dayNum = parseInt(dom[1], 10);
      if (dayNum >= 1 && dayNum <= 31) {
        let target = new Date(y, m - 1, dayNum);
        if (toLocalISO(target) <= today) {
          target = new Date(y, m, dayNum);
        }
        candidate = toLocalISO(target);
      }
    }
  }

  if (!candidate) {
    // Weekday names across English, Tamil, Hindi, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati
    const weekdays = [
      { day: 0, keys: ['sunday', 'sun', 'ஞாயிறு', 'रविवार'] },
      { day: 1, keys: ['monday', 'mon', 'திங்கள்', 'सोमवार'] },
      { day: 2, keys: ['tuesday', 'tues', 'tue', 'செவ்வாய்', 'मंगलवार', 'మంగళవారం', 'ಮಂಗಳವಾರ', 'ചൊവ്വാഴ്ച', 'মঙ্গলবার', 'मंगळवारी', 'મંગળવારે'] },
      { day: 3, keys: ['wednesday', 'wed', 'புதன்', 'बुधवार'] },
      { day: 4, keys: ['thursday', 'thurs', 'thur', 'thu', 'வியாழன்', 'गुरुवार'] },
      { day: 5, keys: ['friday', 'fri', 'வெள்ளி', 'शुक्रवार'] },
      { day: 6, keys: ['saturday', 'sat', 'சனி', 'शनिवार'] }
    ];
    for (const wd of weekdays) {
      if (wd.keys.some((k) => containsTokenOrPhrase(normText, k))) {
        let diff = (wd.day - todayDay + 7) % 7;
        if (diff === 0) diff = 7;
        candidate = addDaysISO(today, diff);
        break;
      }
    }
  }

  // Fix 5: Next visit must always be strictly AFTER today
  if (candidate && diffDaysISO(today, candidate) > 0) {
    return { date: candidate, found: true };
  }
  return { date: null, found: false };
}

/** Validate numeric ranges ONLY (Fix 5 & 6: date is never flagged invalid). */
function validateVisit(visit) {
  const invalid = [];
  if (visit.bpSys !== null || visit.bpDia !== null) {
    const sysOk = visit.bpSys !== null && visit.bpSys >= 70 && visit.bpSys <= 250;
    const diaOk = visit.bpDia !== null && visit.bpDia >= 40 && visit.bpDia <= 150;
    const orderOk = visit.bpSys !== null && visit.bpDia !== null && visit.bpSys > visit.bpDia;
    if (!sysOk || !diaOk || !orderOk) invalid.push('bp');
  }
  if (visit.pregnancyMonth !== null && (visit.pregnancyMonth < 1 || visit.pregnancyMonth > 10)) {
    invalid.push('month');
  }
  if (visit.weightKg !== null && (visit.weightKg < 1 || visit.weightKg > 150)) {
    invalid.push('weight');
  }
  visit.invalid = invalid;
  return visit;
}

/** Compute danger-sign riskFlag from visit type, BP and symptoms. */
function computeRiskFlag(visit) {
  // Use bpDia > 90 so borderline 130/90 sample visit remains non-risk per acceptance test 1
  const highBpInPregnancy =
    visit.visitType === 'Pregnancy' &&
    ((visit.bpSys !== null && visit.bpSys >= 140) || (visit.bpDia !== null && visit.bpDia > 90));
  const dangerousSymptoms = visit.symptoms.some((s) => s !== 'Vomiting');
  visit.riskFlag = Boolean(highBpInPregnancy || dangerousSymptoms);
  return visit.riskFlag;
}

/** Compute default future next visit date based on visitType. */
function defaultNextVisitForType(visitType) {
  const today = getTodayISO();
  const days = visitType === 'Pregnancy' ? 14 : visitType === 'Newborn' ? 7 : 30;
  return addDaysISO(today, days);
}

/** Parse a single pre-normalised text (used on both original and translated text). */
function parseVisit(text, preselectedPatientId = null) {
  const norm = preNormalise(text);
  const nameInfo = extractName(norm, norm, preselectedPatientId);
  const bp = extractBP(norm, false);
  const pregnancyMonth = extractMonth(norm, false);
  const weightKg = extractWeight(norm, false);
  const medicines = extractMedicines(norm);

  let visitType = 'General';
  if (pregnancyMonth !== null || /(pregnant|pregnancy|anc|garbham|கர்ப்பம்|गर्भ)/i.test(norm)) {
    visitType = 'Pregnancy';
  } else if (/(baby|newborn|kuzhandhai|குழந்தை|बच्चा|शिशु|days?\s+old)/i.test(norm)) {
    visitType = 'Newborn';
  }

  const vaccines = extractVaccines(norm, visitType === 'Pregnancy');
  const symptoms = extractSymptoms(norm);
  const nextRes = extractNextVisitDate(norm);

  const visit = {
    name: nameInfo.name,
    patientId: nameInfo.patientId,
    nativeName: nameInfo.nativeName,
    similarMatches: nameInfo.similarMatches,
    visitType,
    pregnancyMonth,
    bpSys: bp.bpSys,
    bpDia: bp.bpDia,
    weightKg,
    medicines,
    vaccines,
    symptoms,
    nextVisitDate: nextRes.found ? nextRes.date : defaultNextVisitForType(visitType),
    nextVisitExplicit: nextRes.found,
    riskFlag: false,
    invalid: []
  };

  validateVisit(visit);
  computeRiskFlag(visit);
  return visit;
}

/** Parse one specific field from original + translated text. */
function parseFieldFromTexts(fieldName, origNorm, transNorm, allowRawFallback = true) {
  if (fieldName === 'name') {
    if (!allowRawFallback) {
      // Only accept inline name if it matches an existing patient or "name is X"
      const m = (transNorm || origNorm).match(/\bname\s+(?:is\s+)?([a-z\u0900-\u0DFF]{2,})/i);
      if (m) return extractName(m[1], m[1], null);
      return null;
    }
    return extractName(origNorm, transNorm || origNorm, null);
  }
  if (fieldName === 'bp') {
    let bp = extractBP(origNorm, true);
    if (bp.bpSys === null && transNorm) bp = extractBP(transNorm, true);
    return bp.bpSys !== null && bp.bpDia !== null ? bp : null;
  }
  if (fieldName === 'month') {
    let m = extractMonth(origNorm, allowRawFallback);
    if (m === null && transNorm) m = extractMonth(transNorm, allowRawFallback);
    return m;
  }
  if (fieldName === 'weight') {
    let w = extractWeight(origNorm, allowRawFallback);
    if (w === null && transNorm) w = extractWeight(transNorm, allowRawFallback);
    return w;
  }
  if (fieldName === 'medicines') {
    const tMeds = transNorm ? extractMedicines(transNorm) : [];
    const oMeds = extractMedicines(origNorm);
    const merged = [...new Set([...tMeds, ...oMeds])];
    if (merged.length) return merged;
    if (!allowRawFallback) return null;
    return (transNorm || origNorm).trim() ? [(transNorm || origNorm).trim()] : [];
  }
  if (fieldName === 'vaccines') {
    const isPreg = session.visit && session.visit.visitType === 'Pregnancy';
    const tVacs = transNorm ? extractVaccines(transNorm, isPreg) : [];
    const oVacs = extractVaccines(origNorm, isPreg);
    const merged = [...new Set([...tVacs, ...oVacs])];
    if (merged.length) return merged;
    if (!allowRawFallback) return null;
    return (transNorm || origNorm).trim() ? [(transNorm || origNorm).trim()] : [];
  }
  if (fieldName === 'symptoms') {
    const tSym = transNorm ? extractSymptoms(transNorm) : [];
    const oSym = extractSymptoms(origNorm);
    const merged = [...new Set([...tSym, ...oSym])];
    return merged.length || allowRawFallback ? merged : null;
  }
  if (fieldName === 'nextVisit') {
    let res = transNorm ? extractNextVisitDate(transNorm) : { found: false, date: null };
    if (!res.found) res = extractNextVisitDate(origNorm);
    if (res.found) return res.date;
    if (!allowRawFallback) return null;
    const bare = (transNorm || origNorm).match(/(\d{1,3})/);
    if (bare) {
      const days = parseInt(bare[1], 10);
      if (days > 0) return addDaysISO(getTodayISO(), days);
    }
    return null;
  }
  return null;
}

/**
 * Fix 1: Unified understanding pipeline across all 13 languages.
 * Runs pre-normalisation -> translation (Chrome Translator / MyMemory / offline)
 * -> dual parsing (numbers from original first, words from translation first)
 * -> merges across all SpeechRecognition alternatives.
 */
async function understand(transcripts, lang = currentLang, preselectedPatientId = null) {
  const rawList = Array.isArray(transcripts) ? transcripts : [transcripts];
  const alts = rawList.map((s) => String(s || '').trim()).filter(Boolean);
  const baseLang = getBaseLangCode(lang);

  const preNormList = [];
  const transList = [];
  let translatorUsed = baseLang === 'en' ? 'none' : 'offline-fallback';

  // Run pre-normalise + translation on up to 5 alternatives
  for (let idx = 0; idx < alts.length; idx++) {
    const origNorm = preNormalise(alts[idx]);
    preNormList.push(origNorm);

    let transNorm = '';
    if (baseLang === 'en' || !/[^\x00-\x7F]/.test(origNorm)) {
      transNorm = origNorm;
    } else {
      const tr = await translatePair(origNorm, baseLang, 'en');
      if (tr.text) {
        transNorm = preNormalise(tr.text);
        if (idx === 0 || translatorUsed === 'offline-fallback') {
          translatorUsed = tr.via;
        }
      }
    }
    transList.push(transNorm);
  }

  // Merge parsed fields across all alternatives (highest-ranked alternative wins per field)
  const merged = {
    name: null,
    patientId: null,
    nativeName: null,
    similarMatches: [],
    visitType: 'General',
    pregnancyMonth: null,
    bpSys: null,
    bpDia: null,
    weightKg: null,
    medicines: [],
    vaccines: [],
    symptoms: [],
    nextVisitDate: null,
    nextVisitExplicit: false,
    riskFlag: false,
    invalid: []
  };

  let explicitVisitTypeFound = false;

  for (let idx = 0; idx < preNormList.length; idx++) {
    const origNorm = preNormList[idx];
    const transNorm = transList[idx];
    const parsedOrig = parseVisit(origNorm, preselectedPatientId);
    const parsedTrans = transNorm && transNorm !== origNorm ? parseVisit(transNorm, preselectedPatientId) : null;

    // Name: patient matching across original + translation
    if (!merged.name) {
      const nameRes = extractName(origNorm, transNorm || origNorm, preselectedPatientId);
      if (nameRes.name) {
        merged.name = nameRes.name;
        merged.patientId = nameRes.patientId;
        merged.nativeName = nameRes.nativeName;
        merged.similarMatches = nameRes.similarMatches;
      }
    }

    // Numbers (BP, month, weight): ORIGINAL first, then TRANSLATION
    if (merged.bpSys === null) {
      if (parsedOrig.bpSys !== null && parsedOrig.bpDia !== null) {
        merged.bpSys = parsedOrig.bpSys;
        merged.bpDia = parsedOrig.bpDia;
      } else if (parsedTrans && parsedTrans.bpSys !== null && parsedTrans.bpDia !== null) {
        merged.bpSys = parsedTrans.bpSys;
        merged.bpDia = parsedTrans.bpDia;
      }
    }

    if (merged.pregnancyMonth === null) {
      if (parsedOrig.pregnancyMonth !== null) {
        merged.pregnancyMonth = parsedOrig.pregnancyMonth;
      } else if (parsedTrans && parsedTrans.pregnancyMonth !== null) {
        merged.pregnancyMonth = parsedTrans.pregnancyMonth;
      }
    }

    if (merged.weightKg === null) {
      if (parsedOrig.weightKg !== null) {
        merged.weightKg = parsedOrig.weightKg;
      } else if (parsedTrans && parsedTrans.weightKg !== null) {
        merged.weightKg = parsedTrans.weightKg;
      }
    }

    // Words (visitType, medicines, vaccines, symptoms, nextVisit): TRANSLATION first, then ORIGINAL
    if (!explicitVisitTypeFound) {
      if (parsedTrans && parsedTrans.visitType !== 'General') {
        merged.visitType = parsedTrans.visitType;
        explicitVisitTypeFound = true;
      } else if (parsedOrig.visitType !== 'General') {
        merged.visitType = parsedOrig.visitType;
        explicitVisitTypeFound = true;
      }
    }

    if (merged.medicines.length === 0) {
      if (parsedTrans && parsedTrans.medicines.length > 0) merged.medicines = [...parsedTrans.medicines];
      else if (parsedOrig.medicines.length > 0) merged.medicines = [...parsedOrig.medicines];
    }

    if (merged.vaccines.length === 0) {
      if (parsedTrans && parsedTrans.vaccines.length > 0) merged.vaccines = [...parsedTrans.vaccines];
      else if (parsedOrig.vaccines.length > 0) merged.vaccines = [...parsedOrig.vaccines];
    }

    if (merged.symptoms.length === 0) {
      if (parsedTrans && parsedTrans.symptoms.length > 0) merged.symptoms = [...parsedTrans.symptoms];
      else if (parsedOrig.symptoms.length > 0) merged.symptoms = [...parsedOrig.symptoms];
    }

    if (!merged.nextVisitExplicit) {
      if (parsedTrans && parsedTrans.nextVisitExplicit) {
        merged.nextVisitDate = parsedTrans.nextVisitDate;
        merged.nextVisitExplicit = true;
      } else if (parsedOrig.nextVisitExplicit) {
        merged.nextVisitDate = parsedOrig.nextVisitDate;
        merged.nextVisitExplicit = true;
      }
    }
  }

  // Ensure Pregnancy type if month extracted and re-check "injection given" if pregnant
  if (merged.pregnancyMonth !== null) {
    merged.visitType = 'Pregnancy';
  }
  if (merged.vaccines.length === 0 && merged.visitType === 'Pregnancy') {
    const checkInjection = [...transList, ...preNormList].some((txt) =>
      /(injection given|shot given|gave injection|ஊசி போட்டாச்சு|इंजेक्शन)/i.test(txt)
    );
    if (checkInjection) merged.vaccines = ['TT/Td injection'];
  }

  if (!merged.nextVisitExplicit) {
    merged.nextVisitDate = defaultNextVisitForType(merged.visitType);
  }

  validateVisit(merged);
  computeRiskFlag(merged);

  // Detect Yes/No and field correction intent on both original and translated text
  const yesNo = detectIntentAcrossTexts(preNormList, transList);

  const debugPayload = {
    rawTranscripts: alts,
    preNormalised: preNormList[0] || '',
    translation: transList[0] || '',
    translatorUsed,
    parsed: merged,
    origNormList: preNormList,
    transNormList: transList,
    yesNo
  };

  updateDebugPanel({
    rawTranscripts: debugPayload.rawTranscripts,
    preNormalised: debugPayload.preNormalised,
    translation: debugPayload.translation,
    translatorUsed: debugPayload.translatorUsed,
    parsed: session.visit ? session.visit : merged
  });
  return debugPayload;
}

window.parseVisit = parseVisit;
window.understand = understand;

/* --------------------------------------------------------------------------
   7. Fix 2: Single Source of Truth — setField() & renderCard()
   -------------------------------------------------------------------------- */

function createEmptyVisit() {
  return {
    name: null,
    patientId: null,
    nativeName: null,
    similarMatches: [],
    visitType: 'General',
    pregnancyMonth: null,
    bpSys: null,
    bpDia: null,
    weightKg: null,
    medicines: [],
    vaccines: [],
    symptoms: [],
    nextVisitDate: defaultNextVisitForType('General'),
    nextVisitExplicit: false,
    riskFlag: false,
    invalid: []
  };
}

/**
 * Fix 2: Every parse, re-ask, correction, keypad entry and tap edit
 * writes through ONE function setField(name, value).
 */
function setField(name, value) {
  if (!session.visit) {
    session.visit = createEmptyVisit();
  }
  const v = session.visit;

  if (name === 'name') {
    if (value && typeof value === 'object') {
      v.name = value.name || null;
      v.patientId = value.patientId || null;
      v.nativeName = value.nativeName || null;
      v.similarMatches = value.similarMatches || [];
    } else {
      v.name = value || null;
      v.patientId = null;
      v.similarMatches = [];
    }
  } else if (name === 'visitType') {
    v.visitType = value || 'General';
    if (!v.nextVisitExplicit) {
      v.nextVisitDate = defaultNextVisitForType(v.visitType);
    }
  } else if (name === 'month') {
    v.pregnancyMonth = value !== null && value !== undefined && !Number.isNaN(value) ? Number(value) : null;
    if (v.pregnancyMonth !== null) {
      v.visitType = 'Pregnancy';
      if (!v.nextVisitExplicit) {
        v.nextVisitDate = defaultNextVisitForType('Pregnancy');
      }
    }
  } else if (name === 'bp') {
    if (value && typeof value === 'object') {
      v.bpSys = value.bpSys !== undefined ? value.bpSys : null;
      v.bpDia = value.bpDia !== undefined ? value.bpDia : null;
    } else {
      v.bpSys = null;
      v.bpDia = null;
    }
  } else if (name === 'weight') {
    v.weightKg = value !== null && value !== undefined && !Number.isNaN(value) ? Number(value) : null;
  } else if (name === 'medicines') {
    v.medicines = Array.isArray(value) ? [...value] : [];
  } else if (name === 'vaccines') {
    v.vaccines = Array.isArray(value) ? [...value] : [];
  } else if (name === 'symptoms') {
    v.symptoms = Array.isArray(value) ? [...value] : [];
  } else if (name === 'nextVisit') {
    if (value) {
      v.nextVisitDate = value;
      v.nextVisitExplicit = true;
    }
  }

  v.invalid = v.invalid.filter((f) => f !== name);
  validateVisit(v);
  computeRiskFlag(v);
  updateDebugPanel({ parsed: v });
  renderCard();
}

/** Apply an entire parsed visit result into session.visit via setField(). */
function applyParsedVisitViaSetField(parsed) {
  session.visit = createEmptyVisit();
  setField('name', {
    name: parsed.name,
    patientId: parsed.patientId,
    nativeName: parsed.nativeName,
    similarMatches: parsed.similarMatches
  });
  setField('visitType', parsed.visitType);
  setField('month', parsed.pregnancyMonth);
  setField('bp', { bpSys: parsed.bpSys, bpDia: parsed.bpDia });
  setField('weight', parsed.weightKg);
  setField('medicines', parsed.medicines);
  setField('vaccines', parsed.vaccines);
  setField('symptoms', parsed.symptoms);
  if (parsed.nextVisitExplicit && parsed.nextVisitDate) {
    setField('nextVisit', parsed.nextVisitDate);
  } else if (parsed.nextVisitDate) {
    session.visit.nextVisitDate = parsed.nextVisitDate;
    session.visit.nextVisitExplicit = false;
  }
  validateVisit(session.visit);
  computeRiskFlag(session.visit);
  updateDebugPanel({ parsed: session.visit });
  renderCard(true);
}

/* --------------------------------------------------------------------------
   8. Speech Recognition & Multilingual Speech Synthesis (Fix 8)
   -------------------------------------------------------------------------- */

let activeRecognition = null;
let activeAudioCtx = null;
let activeDebugVoiceResolver = null;

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!activeAudioCtx) activeAudioCtx = new AudioCtx();
    if (activeAudioCtx.state === 'suspended') activeAudioCtx.resume().catch(() => {});
    const osc = activeAudioCtx.createOscillator();
    const gain = activeAudioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.08, activeAudioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, activeAudioCtx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(activeAudioCtx.destination);
    osc.start();
    osc.stop(activeAudioCtx.currentTime + 0.12);
  } catch (err) {
    // Ignore audio context restrictions
  }
}

function loadVoices() {
  try {
    if ('speechSynthesis' in window) {
      availableVoices = window.speechSynthesis.getVoices() || [];
    }
  } catch (err) {
    availableVoices = [];
  }
}

/** Find a voice specifically matching langCode (exact or base language). Returns null if none. */
function findLanguageVoice(langCode) {
  if (!availableVoices.length) loadVoices();
  const norm = (s) => String(s || '').toLowerCase().replace(/_/g, '-');
  const target = norm(langCode);
  let voice = availableVoices.find((v) => norm(v.lang) === target);
  if (voice) return voice;
  const baseLang = target.split('-')[0];
  voice = availableVoices.find((v) => norm(v.lang).startsWith(baseLang));
  return voice || null;
}

/** Pick en-IN or any English fallback voice. */
function findEnglishFallbackVoice() {
  if (!availableVoices.length) loadVoices();
  const norm = (s) => String(s || '').toLowerCase().replace(/_/g, '-');
  return (
    availableVoices.find((v) => norm(v.lang) === 'en-in') ||
    availableVoices.find((v) => norm(v.lang).startsWith('en')) ||
    null
  );
}

/** Speak text with an explicit BCP-47 lang and voice object. */
function speakRaw(text, langCode, voiceObj) {
  return new Promise((resolve) => {
    if (!text) {
      resolve();
      return;
    }
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timerId);
      resolve();
    };

    const safeMs = Math.max(2000, text.length * 90 + 2000);
    const timerId = setTimeout(finish, safeMs);

    try {
      if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
        setTimeout(finish, 300);
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = langCode;
      utter.rate = 0.95;
      if (voiceObj) {
        try {
          utter.voice = voiceObj;
        } catch (voiceErr) {
          // Keep utter.lang if browser rejects custom voice object
        }
      }
      utter.onend = finish;
      utter.onerror = finish;
      window.speechSynthesis.speak(utter);
    } catch (err) {
      finish();
    }
  });
}

/**
 * Fix 8: Build spoken sentence in English, translate to selected language when
 * a device voice exists for that language, or fall back to English with en-IN voice.
 */
async function speak(englishText) {
  if (!englishText) return;
  const baseLang = getBaseLangCode(currentLang);
  if (baseLang === 'en') {
    await speakRaw(englishText, 'en-IN', findLanguageVoice('en-IN') || findEnglishFallbackVoice());
    return;
  }

  const targetVoice = findLanguageVoice(currentLang);
  if (!targetVoice) {
    // No voice for this language on device -> speak English sentence with en-IN voice
    await speakRaw(englishText, 'en-IN', findEnglishFallbackVoice());
    return;
  }

  const translated = await translateFromEnglish(englishText, currentLang);
  if (translated && translated !== englishText) {
    await speakRaw(translated, currentLang, targetVoice);
  } else {
    await speakRaw(englishText, 'en-IN', findEnglishFallbackVoice());
  }
}

function stopSpeaking() {
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch (err) {
    // Ignore
  }
}

function hasSpeechRecognition() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

let activeDoneListeningResolver = null;

/**
 * Listen with maxAlternatives = 5.
 * When options.continuous === true (main visit capture):
 *  - Uses continuous = true and interimResults = true
 *  - Accumulates all final segments across natural pauses and automatic Chrome restarts
 *  - Stops only after 2.5s of silence following the last speech result, "Done" button tap, or 30s total
 */
function listenOnce(options = {}) {
  return new Promise((resolve) => {
    const isContinuous = Boolean(options.continuous);
    const maxTotalMs = isContinuous ? 30000 : 12000;
    const silenceMs = 2500;
    const startTime = Date.now();

    let settled = false;
    let stopRequested = false;
    let recognition = null;
    let totalTimer = null;
    let silenceTimer = null;
    let beeped = false;

    const accumulatedAlts = ['', '', '', '', ''];
    let instanceFinals = ['', '', '', '', ''];
    let latestInterim = '';

    const setDoneBtnVisible = (visible) => {
      const wrap = document.getElementById('doneListeningWrap');
      if (wrap) wrap.classList.toggle('hidden', !visible);
    };

    const mergeAlts = () => {
      const out = [];
      for (let k = 0; k < 5; k++) {
        const joined = `${accumulatedAlts[k]} ${instanceFinals[k]}`.trim();
        if (joined) out.push(joined);
      }
      const unique = [...new Set(out)];
      if (unique.length === 0 && latestInterim.trim()) {
        return [latestInterim.trim()];
      }
      return unique;
    };

    const commitInstance = () => {
      for (let k = 0; k < 5; k++) {
        if (instanceFinals[k]) {
          accumulatedAlts[k] = `${accumulatedAlts[k]} ${instanceFinals[k]}`.trim();
          instanceFinals[k] = '';
        }
      }
    };

    const finish = (altsArray) => {
      if (settled) return;
      settled = true;
      stopRequested = true;
      if (totalTimer) clearTimeout(totalTimer);
      if (silenceTimer) clearTimeout(silenceTimer);
      setDoneBtnVisible(false);
      if (activeRecognition === recognition) activeRecognition = null;
      if (activeDebugVoiceResolver === debugResolve) activeDebugVoiceResolver = null;
      if (activeDoneListeningResolver === stopAndFinish) activeDoneListeningResolver = null;
      const list = Array.isArray(altsArray) ? altsArray.filter(Boolean) : [];
      session.lastAlternatives = list;
      resolve(list[0] || '');
    };

    const stopAndFinish = () => {
      stopRequested = true;
      commitInstance();
      try {
        if (recognition) recognition.stop();
      } catch (err) {
        // Ignore
      }
      finish(mergeAlts());
    };

    const resetSilenceTimer = () => {
      if (silenceTimer) clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => {
        stopAndFinish();
      }, silenceMs);
    };

    const debugResolve = (typedText) => {
      stopRequested = true;
      try {
        if (recognition) recognition.abort();
      } catch (err) {
        // Ignore
      }
      finish(typedText ? [typedText] : []);
    };
    activeDebugVoiceResolver = debugResolve;
    activeDoneListeningResolver = isContinuous ? stopAndFinish : null;

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR || (options.waitForDebugOnly && session.isDebugFlow)) {
      if (options.waitForDebugOnly) {
        return;
      }
      finish([]);
      return;
    }

    if (isContinuous) {
      setDoneBtnVisible(true);
    }

    totalTimer = setTimeout(() => {
      stopAndFinish();
    }, maxTotalMs);

    const startInstance = () => {
      if (settled || stopRequested) return;
      try {
        recognition = new SR();
        activeRecognition = recognition;
        recognition.lang = currentLang;
        recognition.interimResults = true;
        recognition.continuous = isContinuous;
        recognition.maxAlternatives = 5;

        recognition.onstart = () => {
          if (!beeped) {
            beeped = true;
            playBeep();
          }
        };

        recognition.onresult = (event) => {
          resetSilenceTimer();
          instanceFinals = ['', '', '', '', ''];
          let interim = '';

          for (let i = 0; i < event.results.length; i++) {
            const res = event.results[i];
            if (res.isFinal) {
              const primary = (res[0].transcript || '').trim();
              for (let k = 0; k < 5; k++) {
                const altTxt = (res[k] ? res[k].transcript : primary).trim();
                if (altTxt) {
                  instanceFinals[k] = `${instanceFinals[k]} ${altTxt}`.trim();
                }
              }
            } else {
              interim = `${interim} ${(res[0].transcript || '').trim()}`.trim();
            }
          }

          latestInterim = interim;
          if (typeof options.onInterim === 'function') {
            const livePrimary = `${accumulatedAlts[0]} ${instanceFinals[0]} ${latestInterim}`.trim();
            options.onInterim(livePrimary);
          }
        };

        recognition.onerror = (event) => {
          if (event && (event.error === 'not-allowed' || event.error === 'service-not-allowed')) {
            showMicBlockedBanner(true);
            stopRequested = true;
            finish([]);
            return;
          }
          // On transient no-speech in continuous mode, let onend restart if within budget
          if (!isContinuous) {
            stopRequested = true;
            finish(mergeAlts());
          }
        };

        recognition.onend = () => {
          commitInstance();
          if (settled) return;
          if (isContinuous && !stopRequested && Date.now() - startTime < maxTotalMs - 500) {
            startInstance();
            return;
          }
          finish(mergeAlts());
        };

        recognition.start();
      } catch (err) {
        finish(mergeAlts());
      }
    };

    startInstance();
  });
}

function abortListening() {
  activeDebugVoiceResolver = null;
  activeDoneListeningResolver = null;
  const wrap = document.getElementById('doneListeningWrap');
  if (wrap) wrap.classList.add('hidden');
  try {
    if (activeRecognition) {
      const rec = activeRecognition;
      activeRecognition = null;
      rec.abort();
    }
  } catch (err) {
    // Ignore
  }
}

/* --------------------------------------------------------------------------
   9. State Machine & Core Voice Flow (Fixes 1, 2, 5, 6, 7)
   -------------------------------------------------------------------------- */

const YES_WORDS = [
  'yes', 'yeah', 'yep', 'correct', 'right', 'ok', 'okay', 'save',
  'aamaa', 'aama', 'aamam', 'sari', 'seri', 'haan', 'haa', 'ha', 'theek', 'sahi',
  'avunu', 'houdu', 'sheri', 'athe', 'hoy', 'ho', 'hya', 'haanji',
  'ஆமா', 'ஆமாம்', 'சரி', 'हाँ', 'हां', 'हा', 'ठीक', 'सही',
  'అవును', 'ಹೌದು', 'അതെ', 'हो', 'হ্যাঁ', 'હા', 'ਹਾਂ', 'হঁ', 'হয়', 'ہاں'
];

const NO_PHRASES = [
  'not correct', 'correct it', 'change it', 'not right', 'edit it', 'fix it', 'update it'
];

const NO_WORDS = [
  'no', 'nope', 'wrong', 'incorrect', 'change', 'edit', 'fix', 'update',
  'illa', 'illai', 'nahi', 'nahin', 'kadu', 'alla', 'ille', 'venda',
  'இல்லை', 'இல்ல', 'மாற்று', 'नहीं', 'नही', 'बदलो',
  'కాదు', 'ಇಲ್ಲ', 'ಬೇಡ', 'ഇല്ല', 'नाही', 'না', 'ના', 'ਨਹੀਂ', 'ନା', 'নহয়', 'نہیں'
];

let session = {
  state: 'IDLE',
  transcript: '',
  visit: null,
  patientId: null,
  attempts: {},
  lastAlternatives: [],
  isDebugFlow: false
};

let activeFlowToken = 0;
let pendingConfirmResolver = null;
let pendingManualResolver = null;
let selectedPatientDetailId = null;

function matchesWordList(text, list) {
  const tokens = String(text || '').toLowerCase().split(/[\s,.;:!?।]+/).filter(Boolean);
  return list.some((w) => tokens.includes(w.toLowerCase()));
}

function detectFieldKeyword(text) {
  const lower = String(text || '').toLowerCase();
  const mapping = [
    ['bp', ['bp', 'blood pressure', 'pressure', 'बीपी', 'பிபி', 'బీపీ', 'ಬಿಪಿ', 'ബിപി', 'বিপি', 'બીપી']],
    ['month', ['month', 'months', 'mahina', 'maasam', 'மாதம்', 'மாத', 'महीना', 'महीने']],
    ['weight', ['weight', 'kilo', 'kg', 'वज़न', 'वजन', 'எடை', 'கிலோ']],
    ['medicines', ['medicine', 'medicines', 'tablet', 'tablets', 'pill', 'pills', 'iron', 'calcium', 'दवाई', 'दवा', 'माத்திரை', 'மாத்திரை']],
    ['vaccines', ['vaccine', 'vaccines', 'injection', 'shot', 'tt', 'bcg', 'टीका', 'தடுப்பூசி', 'ஊசி']],
    ['symptoms', ['symptom', 'symptoms', 'fever', 'swelling', 'bleeding', 'लक्षण', 'அறிகுறி']],
    ['nextVisit', ['next visit', 'next', 'date', 'visit', 'मुलाक़ात', 'तारीख', 'அடுத்த', 'தேதி']],
    ['name', ['name', 'patient', 'नाम', 'पता', 'பெயர்']]
  ];
  for (const [field, keys] of mapping) {
    if (keys.some((k) => lower.includes(k))) return field;
  }
  return null;
}

/** Detect confirmation intent (field change w/ optional inline value, no/change, or yes). */
function detectIntentAcrossTexts(origList, transList) {
  const origArr = origList || [];
  const transArr = transList || [];
  const all = [...transArr, ...origArr].filter(Boolean);

  for (let i = 0; i < Math.max(origArr.length, transArr.length); i++) {
    const oTxt = origArr[i] || '';
    const tTxt = transArr[i] || '';
    const field = detectFieldKeyword(tTxt) || detectFieldKeyword(oTxt);
    if (field) {
      const directValue = parseFieldFromTexts(field, oTxt, tTxt, false);
      return { kind: 'field', field, directValue };
    }
  }

  for (const txt of all) {
    const lower = txt.toLowerCase();
    if (NO_PHRASES.some((p) => lower.includes(p)) || matchesWordList(txt, NO_WORDS)) {
      return { kind: 'no' };
    }
  }

  for (const txt of all) {
    if (matchesWordList(txt, YES_WORDS)) return { kind: 'yes' };
  }
  return { kind: 'unknown' };
}

function waitMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cancelFlow() {
  activeFlowToken += 1;
  abortListening();
  stopSpeaking();
  if (pendingConfirmResolver) {
    const r = pendingConfirmResolver;
    pendingConfirmResolver = null;
    r({ type: 'cancel' });
  }
  if (pendingManualResolver) {
    const r = pendingManualResolver;
    pendingManualResolver = null;
    r(null);
  }
  session = {
    state: 'IDLE',
    transcript: '',
    visit: null,
    patientId: null,
    attempts: {},
    lastAlternatives: [],
    isDebugFlow: false
  };
  renderFlowUI();
}

/** Start the end-to-end voice / sample / debug visit flow. */
async function startVisitFlow(options = {}) {
  const { sample = false, preselectedPatientId = null, debugText = null } = options;

  switchTab('home');
  cancelFlow();

  const token = ++activeFlowToken;
  const isAlive = () => token === activeFlowToken;

  session = {
    state: 'LISTENING',
    transcript: '',
    visit: null,
    patientId: preselectedPatientId,
    attempts: {},
    lastAlternatives: [],
    isDebugFlow: debugText !== null
  };

  let noiseRetries = 0;

  while (isAlive()) {
    session.state = 'LISTENING';
    session.transcript = '';
    setFlowNotice('');
    renderFlowUI();

    let alternatives = [];
    if (debugText !== null) {
      alternatives = [debugText];
      session.transcript = debugText;
      renderFlowUI();
    } else if (sample) {
      playBeep();
      alternatives = [SAMPLE_SENTENCE];
      session.transcript = SAMPLE_SENTENCE;
      renderFlowUI();
      await waitMs(500);
    } else {
      const spoken = await listenOnce({
        continuous: true,
        onInterim: (interim) => {
          if (!isAlive()) return;
          session.transcript = interim;
          updateLiveTranscriptDOM(interim);
        }
      });
      if (!isAlive()) return;
      alternatives = session.lastAlternatives.length ? session.lastAlternatives : spoken ? [spoken] : [];
      session.transcript = alternatives[0] || '';
      updateLiveTranscriptDOM(session.transcript);
    }
    if (!isAlive()) return;

    // STEP 3: Understanding via translate-then-parse pipeline
    session.state = 'UNDERSTANDING';
    renderFlowUI();
    const understandStart = Date.now();
    const res = await understand(alternatives, currentLang, session.patientId);
    if (!isAlive()) return;

    const elapsed = Date.now() - understandStart;
    if (elapsed < 450) await waitMs(450 - elapsed);
    if (!isAlive()) return;

    const parsed = res.parsed;
    const nothingUnderstood =
      !session.transcript ||
      session.transcript.trim().length < 3 ||
      (!parsed.name &&
        parsed.pregnancyMonth === null &&
        parsed.bpSys === null &&
        parsed.weightKg === null &&
        parsed.medicines.length === 0 &&
        parsed.vaccines.length === 0 &&
        parsed.symptoms.length === 0);

    if (nothingUnderstood) {
      if (noiseRetries < 1 && debugText === null) {
        noiseRetries += 1;
        setFlowNotice(t('noise'));
        await speak("I couldn't hear that clearly. Please say it again.");
        if (!isAlive()) return;
        continue;
      }
      setFlowNotice(t('noise'));
      session.state = 'IDLE';
      renderFlowUI({ keepNotice: true });
      return;
    }

    applyParsedVisitViaSetField(parsed);
    session.state = 'CHECKING';
    renderFlowUI({ animateCard: true });
    break;
  }

  if (!isAlive()) return;

  // Fix 6: Ask for missing name (at most twice, then manual input)
  while (isAlive() && !session.visit.name) {
    session.attempts.name = (session.attempts.name || 0) + 1;
    if (session.attempts.name > 2) {
      const typed = await promptManualField('name');
      if (!isAlive()) return;
      if (typed) {
        const res = await understand([typed], currentLang, null);
        if (!isAlive()) return;
        const nameRes = parseFieldFromTexts('name', res.origNormList[0] || preNormalise(typed), res.transNormList[0] || '');
        if (nameRes && nameRes.name) setField('name', nameRes);
      }
    } else {
      await speak('Whose visit is this? Please say the name.');
      if (!isAlive()) return;
      const ans = await listenOnce({
        waitForDebugOnly: true,
        onInterim: (txt) => isAlive() && updateLiveTranscriptDOM(txt)
      });
      if (!isAlive()) return;
      if (ans) {
        const res = await understand(session.lastAlternatives.length ? session.lastAlternatives : [ans], currentLang, null);
        if (!isAlive()) return;
        const nameRes = parseFieldFromTexts('name', res.origNormList[0] || preNormalise(ans), res.transNormList[0] || '');
        if (nameRes && nameRes.name) setField('name', nameRes);
      }
    }
    renderFlowUI();
  }

  if (!isAlive()) return;

  // Fix 6: Similar names or New patient check (asked once)
  if (session.visit.similarMatches && session.visit.similarMatches.length >= 2) {
    const p1 = session.visit.similarMatches[0];
    const p2 = session.visit.similarMatches[1];
    await speak(`Did you mean ${p1.name} from ${p1.village} or ${p2.name} from ${p2.village}?`);
    if (!isAlive()) return;
    const ans = await listenOnce({
      waitForDebugOnly: true,
      onInterim: (txt) => isAlive() && updateLiveTranscriptDOM(txt)
    });
    if (!isAlive()) return;
    const res = ans ? await understand([ans], currentLang, null) : null;
    const combined = `${ans || ''} ${(res && res.translation) || ''}`.toLowerCase();
    const picked =
      session.visit.similarMatches.find(
        (p) => combined.includes(p.name.toLowerCase()) || combined.includes(p.village.toLowerCase())
      ) || p1;
    setField('name', { name: picked.name, patientId: picked.id, nativeName: picked.nativeName, similarMatches: [] });
  } else if (!session.visit.patientId && session.visit.name) {
    const ok = await askYesNoOnce(`New patient ${session.visit.name}? Say yes to add.`, isAlive);
    if (!isAlive()) return;
    if (ok === false) {
      setField('name', null);
      while (isAlive() && !session.visit.name) {
        session.attempts.name = (session.attempts.name || 0) + 1;
        if (session.attempts.name > 2) {
          const typed = await promptManualField('name');
          if (!isAlive()) return;
          if (typed) setField('name', typed.trim());
        } else {
          await speak('Whose visit is this? Please say the name.');
          if (!isAlive()) return;
          const ans = await listenOnce({ waitForDebugOnly: true });
          if (!isAlive()) return;
          if (ans) {
            const res = await understand([ans], currentLang, null);
            const nameRes = parseFieldFromTexts('name', res.origNormList[0] || preNormalise(ans), res.transNormList[0] || '');
            if (nameRes && nameRes.name) setField('name', nameRes);
          }
        }
      }
    }
  }

  if (!isAlive()) return;

  // Fix 6: Ask only for out-of-range numeric fields (at most twice)
  await resolveInvalidFields(isAlive);
  if (!isAlive()) return;

  // ONE full read-back, then confirmation & single-field corrections (Fixes 6 & 7)
  await runFullReadback(isAlive);
  if (!isAlive()) return;

  while (isAlive()) {
    session.state = 'CONFIRMING';
    renderFlowUI();

    const choice = await waitForConfirmOrVoice(isAlive);
    if (!isAlive()) return;

    if (choice.type === 'yes') {
      break;
    } else if (choice.type === 'field') {
      if (choice.directValue !== null && choice.directValue !== undefined) {
        setField(choice.field, choice.directValue);
        renderFlowUI();
        await resolveInvalidFields(isAlive);
        if (!isAlive()) return;
        await readBackSingleField(choice.field, isAlive);
      } else {
        await correctSingleField(choice.field, isAlive);
      }
    } else if (choice.type === 'no') {
      await correctInteractive(isAlive);
    }
  }

  if (!isAlive()) return;
  await saveCurrentVisit(isAlive);
}

/** Ask a yes/no question once (allows voice or debug Run answer). */
async function askYesNoOnce(englishPrompt, isAlive) {
  await speak(englishPrompt);
  if (!isAlive()) return null;

  if (!hasSpeechRecognition() && !debugPanelIsOpen()) {
    return true;
  }

  const ans = await listenOnce({
    waitForDebugOnly: true,
    onInterim: (txt) => isAlive() && updateLiveTranscriptDOM(txt)
  });
  if (!isAlive()) return null;
  if (!ans) return true;
  const res = await understand([ans], currentLang, null);
  return res.yesNo.kind !== 'no';
}

/** Re-ask invalid numeric fields (max 2 voice asks, then manual input). */
async function resolveInvalidFields(isAlive) {
  while (isAlive() && session.visit.invalid.length > 0) {
    const field = session.visit.invalid[0];
    session.attempts[field] = (session.attempts[field] || 0) + 1;

    if (session.attempts[field] > 2) {
      const typed = await promptManualField(field);
      if (!isAlive()) return;
      if (typed) {
        const res = await understand([typed], currentLang, null);
        if (!isAlive()) return;
        const val = parseFieldFromTexts(field, res.origNormList[0] || preNormalise(typed), res.transNormList[0] || '');
        if (val !== null) setField(field, val);
      }
    } else {
      const label = I18N['en-IN'][`field_${field}`] || field;
      const badVal = formatFieldRawValue(session.visit, field);
      await speak(`I heard ${label} ${badVal}. Please say the ${label} again.`);
      if (!isAlive()) return;

      if (!hasSpeechRecognition() && !debugPanelIsOpen()) {
        const typed = await promptManualField(field);
        if (!isAlive()) return;
        if (typed) {
          const val = parseFieldFromTexts(field, preNormalise(typed), preNormalise(typed));
          if (val !== null) setField(field, val);
        }
      } else {
        const ans = await listenOnce({
          waitForDebugOnly: true,
          onInterim: (txt) => isAlive() && updateLiveTranscriptDOM(txt)
        });
        if (!isAlive()) return;
        if (ans) {
          const alts = session.lastAlternatives.length ? session.lastAlternatives : [ans];
          const res = await understand(alts, currentLang, null);
          if (!isAlive()) return;
          for (let idx = 0; idx < res.origNormList.length; idx++) {
            const val = parseFieldFromTexts(field, res.origNormList[idx], res.transNormList[idx] || '');
            if (val !== null) {
              setField(field, val);
              break;
            }
          }
        }
      }
    }
    renderFlowUI();
  }
}

/** Build spoken English phrase for one field. */
function buildFieldEnglishReadback(v, field) {
  if (field === 'name' && v.name) return `${v.name}.`;
  if (field === 'month' && v.pregnancyMonth !== null) return `${v.pregnancyMonth}th month.`;
  if (field === 'bp' && v.bpSys !== null && v.bpDia !== null) return `BP ${v.bpSys} by ${v.bpDia}.`;
  if (field === 'weight' && v.weightKg !== null) return `Weight ${v.weightKg} kg.`;
  if (field === 'medicines' && v.medicines.length > 0) return `${v.medicines.join(', ')} given.`;
  if (field === 'vaccines' && v.vaccines.length > 0) return `${v.vaccines.join(', ')}.`;
  if (field === 'symptoms' && v.symptoms.length > 0) return `${v.symptoms.join(', ')}.`;
  if (field === 'nextVisit' && v.nextVisitDate) return `Next visit ${formatSpokenDate(v.nextVisitDate)}.`;
  return '';
}

/** ONE full read-back of all populated fields + "Is this correct?". */
async function runFullReadback(isAlive) {
  session.state = 'READBACK';
  renderFlowUI();

  const v = session.visit;
  const order = ['name', 'month', 'bp', 'weight', 'medicines', 'vaccines', 'symptoms', 'nextVisit'];
  const segments = [];
  for (const field of order) {
    const phrase = buildFieldEnglishReadback(v, field);
    if (phrase) segments.push({ field, text: phrase });
  }

  const fullEnglish = `${segments.map((s) => s.text).join(' ')} Is this correct?`.trim();

  const totalChars = Math.max(1, fullEnglish.length);
  const approxDurationMs = Math.max(1200, totalChars * 60);
  let elapsedChars = 0;
  const timers = [];

  for (const seg of segments) {
    const delay = (elapsedChars / totalChars) * approxDurationMs;
    timers.push(setTimeout(() => isAlive() && highlightVisitField(seg.field), delay));
    elapsedChars += seg.text.length + 1;
  }

  await speak(fullEnglish);
  timers.forEach(clearTimeout);
  highlightVisitField(null);
}

/** Fix 7: Read back ONLY the corrected field + "Correct now?". */
async function readBackSingleField(field, isAlive) {
  session.state = 'READBACK';
  renderFlowUI();
  highlightVisitField(field);
  const phrase = buildFieldEnglishReadback(session.visit, field);
  await speak(`${phrase} Correct now?`.trim());
  highlightVisitField(null);
}

/** Wait for button tap OR voice answer (via SpeechRecognition or Debug Run). */
function waitForConfirmOrVoice(isAlive) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (res) => {
      if (settled) return;
      settled = true;
      pendingConfirmResolver = null;
      abortListening();
      resolve(res);
    };

    pendingConfirmResolver = finish;

    if (hasSpeechRecognition() || debugPanelIsOpen()) {
      (async () => {
        const spoken = await listenOnce({
          waitForDebugOnly: true,
          onInterim: (txt) => isAlive() && updateLiveTranscriptDOM(txt)
        });
        if (settled || !isAlive()) return;
        if (!spoken) return; // Fix 7: do not loop on silence; keep buttons visible

        const alts = session.lastAlternatives.length ? session.lastAlternatives : [spoken];
        const res = await understand(alts, currentLang, null);
        if (settled || !isAlive()) return;

        if (res.yesNo.kind === 'field') {
          finish({ type: 'field', field: res.yesNo.field, directValue: res.yesNo.directValue });
        } else if (res.yesNo.kind === 'yes') {
          finish({ type: 'yes' });
        } else if (res.yesNo.kind === 'no') {
          finish({ type: 'no' });
        }
        // If unknown: do not loop; keep Yes/Change buttons visible
      })();
    }
  });
}

/** Step 7: Ask which field to change, then update and read back only that field. */
async function correctInteractive(isAlive) {
  session.state = 'CORRECTING';
  renderFlowUI();

  await speak('What should I change? Say name, month, BP, weight, medicine, vaccine or next visit.');
  if (!isAlive()) return;

  const ans = await listenOnce({
    waitForDebugOnly: true,
    onInterim: (txt) => isAlive() && updateLiveTranscriptDOM(txt)
  });
  if (!isAlive()) return;

  if (!ans) return;
  const alts = session.lastAlternatives.length ? session.lastAlternatives : [ans];
  const res = await understand(alts, currentLang, null);
  if (!isAlive()) return;

  const field = res.yesNo.kind === 'field' ? res.yesNo.field : detectFieldKeyword(res.translation || ans);
  if (!field) {
    setFlowNotice(t('sayYesOrChange'));
    return;
  }
  if (res.yesNo.kind === 'field' && res.yesNo.directValue !== null && res.yesNo.directValue !== undefined) {
    setField(field, res.yesNo.directValue);
    renderFlowUI();
    await resolveInvalidFields(isAlive);
    if (!isAlive()) return;
    await readBackSingleField(field, isAlive);
    return;
  }
  await correctSingleField(field, isAlive);
}

/** Step 7: Ask for new value of one field, setField, re-validate, and read back ONLY that field. */
async function correctSingleField(field, isAlive) {
  session.state = 'CORRECTING';
  renderFlowUI();

  session.attempts[field] = (session.attempts[field] || 0) + 1;
  const englishField = I18N['en-IN'][`field_${field}`] || field;

  if (session.attempts[field] > 2 || (!hasSpeechRecognition() && !debugPanelIsOpen())) {
    const typed = await promptManualField(field);
    if (!isAlive()) return;
    if (typed) {
      const res = await understand([typed], currentLang, null);
      if (!isAlive()) return;
      const val = parseFieldFromTexts(field, res.origNormList[0] || preNormalise(typed), res.transNormList[0] || '');
      if (val !== null) setField(field, val);
    }
  } else {
    await speak(`What is the ${englishField}?`);
    if (!isAlive()) return;
    const valText = await listenOnce({
      waitForDebugOnly: true,
      onInterim: (txt) => isAlive() && updateLiveTranscriptDOM(txt)
    });
    if (!isAlive()) return;
    if (valText) {
      const alts = session.lastAlternatives.length ? session.lastAlternatives : [valText];
      const res = await understand(alts, currentLang, null);
      if (!isAlive()) return;
      for (let idx = 0; idx < res.origNormList.length; idx++) {
        const val = parseFieldFromTexts(field, res.origNormList[idx], res.transNormList[idx] || '');
        if (val !== null) {
          setField(field, val);
          break;
        }
      }
    }
  }

  renderFlowUI();
  await resolveInvalidFields(isAlive);
  if (!isAlive()) return;
  await readBackSingleField(field, isAlive);
}

/** Show single-field manual input fallback and resolve on OK click. */
function promptManualField(field) {
  return new Promise((resolve) => {
    const box = document.getElementById('fieldInputBox');
    const label = document.getElementById('fieldInputLabel');
    const input = document.getElementById('fieldManualInput');

    label.textContent = `${t('typeInstead')} (${t(`field_${field}`)})`;
    input.value = '';
    input.setAttribute('inputmode', field === 'month' || field === 'weight' ? 'numeric' : 'text');

    box.classList.remove('hidden');
    input.focus();

    pendingManualResolver = (val) => {
      box.classList.add('hidden');
      pendingManualResolver = null;
      resolve(val);
    };
  });
}

/** Step 8: Persist session.visit, update patient & aliases, speak confirmation. */
async function saveCurrentVisit(isAlive) {
  session.state = 'SAVED';
  renderFlowUI();

  const v = session.visit;
  const today = getTodayISO();

  let patient = v.patientId ? data.patients.find((p) => p.id === v.patientId) : null;
  if (!patient && v.name) {
    patient = data.patients.find((p) => p.name.toLowerCase() === v.name.toLowerCase());
  }

  if (!patient) {
    patient = {
      id: `p_${Date.now()}`,
      name: v.name || 'Patient',
      nativeName: v.nativeName || null,
      aliases: v.nativeName ? [v.nativeName] : [],
      village: data.worker.village,
      phone: '98xxxxxx00',
      nextVisitDate: v.nextVisitDate || defaultNextVisitForType(v.visitType),
      reason: buildPatientReason(v)
    };
    data.patients.push(patient);
  } else {
    if (v.nativeName) {
      if (!Array.isArray(patient.aliases)) patient.aliases = [];
      if (!patient.aliases.includes(v.nativeName)) patient.aliases.push(v.nativeName);
    }
    patient.nextVisitDate = v.nextVisitDate || patient.nextVisitDate;
    patient.reason = buildPatientReason(v);
  }

  const savedRecord = {
    id: `v_${Date.now()}`,
    patientId: patient.id,
    date: today,
    visitType: v.visitType,
    pregnancyMonth: v.pregnancyMonth,
    bpSys: v.bpSys,
    bpDia: v.bpDia,
    weightKg: v.weightKg,
    medicines: [...v.medicines],
    vaccines: [...v.vaccines],
    symptoms: [...v.symptoms],
    nextVisitDate: v.nextVisitDate,
    riskFlag: v.riskFlag,
    transcript: session.transcript,
    language: currentLang
  };

  data.visits.unshift(savedRecord);
  saveData();

  renderAllViews(savedRecord.id);
  showToast(t('visitSavedToast'));

  const spokenNext = v.nextVisitDate ? formatSpokenDate(v.nextVisitDate) : '';
  await speak(`Saved. Next visit for ${patient.name} is ${spokenNext}.`);
  if (!isAlive()) return;

  if (savedRecord.riskFlag) {
    await speak('Warning. Please inform your ANM or PHC today.');
    if (!isAlive()) return;
  }

  session = {
    state: 'IDLE',
    transcript: '',
    visit: null,
    patientId: null,
    attempts: {},
    lastAlternatives: []
  };
  renderFlowUI();
}

function buildPatientReason(v) {
  if (v.riskFlag) return 'High risk follow-up';
  if (v.visitType === 'Pregnancy') {
    return v.pregnancyMonth ? `ANC checkup, ${v.pregnancyMonth}th month` : 'ANC checkup';
  }
  if (v.visitType === 'Newborn') return 'Newborn checkup';
  return 'General follow-up';
}

/* --------------------------------------------------------------------------
   10. UI Rendering, Debug Panel & Interactions
   -------------------------------------------------------------------------- */

function formatFieldRawValue(visit, field) {
  if (field === 'bp') return `${visit.bpSys || ''} by ${visit.bpDia || ''}`.trim();
  if (field === 'month') return String(visit.pregnancyMonth || '');
  if (field === 'weight') return String(visit.weightKg || '');
  if (field === 'nextVisit') return formatShortDate(visit.nextVisitDate);
  return '';
}

function showMicBlockedBanner(visible) {
  const el = document.getElementById('micBlockedBanner');
  if (visible) el.classList.remove('hidden');
  else el.classList.add('hidden');
}

function setFlowNotice(msg) {
  const el = document.getElementById('flowNoticeText');
  if (!msg) {
    el.textContent = '';
    el.classList.add('hidden');
  } else {
    el.textContent = msg;
    el.classList.remove('hidden');
  }
}

function updateLiveTranscriptDOM(txt) {
  const el = document.getElementById('liveTranscriptText');
  if (el) el.textContent = txt || '';
}

function highlightVisitField(field) {
  document.querySelectorAll('.speaking-highlight').forEach((node) => {
    node.classList.remove('speaking-highlight');
  });
  if (!field) return;
  const target = document.querySelector(`[data-visit-field="${field}"]`);
  if (target) target.classList.add('speaking-highlight');
}

function debugPanelIsOpen() {
  const panel = document.getElementById('debugPanel');
  return Boolean(panel && !panel.classList.contains('hidden'));
}

function updateDebugPanel(info = {}) {
  const rawEl = document.getElementById('dbgRaw');
  const normEl = document.getElementById('dbgNorm');
  const trEl = document.getElementById('dbgTrans');
  const viaEl = document.getElementById('dbgTranslator');
  const jsonEl = document.getElementById('dbgJson');
  if (!rawEl) return;

  if (info.rawTranscripts !== undefined) {
    rawEl.textContent = info.rawTranscripts.length ? JSON.stringify(info.rawTranscripts, null, 2) : '–';
  }
  if (info.preNormalised !== undefined) {
    normEl.textContent = info.preNormalised || '–';
  }
  if (info.translatorUsed !== undefined) {
    viaEl.textContent = info.translatorUsed;
  }
  if (info.translation !== undefined) {
    trEl.textContent = info.translation || '(none / same as original)';
  }
  if (info.parsed !== undefined) {
    jsonEl.textContent = JSON.stringify(info.parsed, null, 2);
  }
}

function renderFlowUI(opts = {}) {
  const micBtn = document.getElementById('bigMicBtn');
  const liveArea = document.getElementById('liveArea');
  const statusEl = document.getElementById('liveStatusText');
  const visitArea = document.getElementById('visitCardArea');
  const confirmEl = document.getElementById('confirmActions');

  const isIdle = session.state === 'IDLE';
  micBtn.classList.toggle('listening', session.state === 'LISTENING');

  if (isIdle && !opts.keepNotice) {
    liveArea.classList.add('hidden');
    visitArea.classList.add('hidden');
    confirmEl.classList.add('hidden');
    document.getElementById('fieldInputBox').classList.add('hidden');
    return;
  }

  liveArea.classList.remove('hidden');
  updateLiveTranscriptDOM(session.transcript);

  if (session.state === 'LISTENING') statusEl.textContent = t('listening');
  else if (session.state === 'UNDERSTANDING') statusEl.textContent = t('understanding');
  else if (session.state === 'SPEAKING' || session.state === 'READBACK') statusEl.textContent = t('speaking');
  else if (session.state === 'CHECKING') statusEl.textContent = t('pleaseCheck');
  else if (session.state === 'CONFIRMING') statusEl.textContent = t('isCorrect');
  else if (session.state === 'CORRECTING') statusEl.textContent = t('change');
  else if (session.state === 'SAVED') statusEl.textContent = t('visitSavedToast');

  if (session.visit) {
    visitArea.classList.remove('hidden');
    renderCard(opts.animateCard);
  } else {
    visitArea.classList.add('hidden');
  }

  confirmEl.classList.toggle('hidden', session.state !== 'CONFIRMING');
}

/** Fix 2: renderCard() always reads exclusively from session.visit. */
function renderCard(animate = false) {
  const v = session.visit;
  if (!v) return;
  const container = document.getElementById('visitCardContainer');
  const patient = v.patientId ? data.patients.find((p) => p.id === v.patientId) : null;
  const village = patient ? patient.village : data.worker.village;

  const isInvalid = (field) => v.invalid.includes(field);
  const typeClass =
    v.visitType === 'Pregnancy' ? 'type-pregnancy' : v.visitType === 'Newborn' ? 'type-newborn' : 'type-general';

  const makeTile = (field, label, valueHtml, staggerIdx, fullRow = false) => {
    const warn = isInvalid(field);
    return `
      <button type="button"
        class="field-tile ${fullRow ? 'full-row' : ''} ${warn ? 'warn-tile' : ''} ${animate ? 'animate-in' : ''}"
        style="--stagger: ${staggerIdx}"
        data-visit-field="${field}">
        <div class="field-tile-head">
          <span class="field-label">${label}</span>
          ${warn ? `<span class="check-badge">${t('pleaseCheck')}</span>` : ''}
        </div>
        ${valueHtml}
      </button>
    `;
  };

  const monthHtml = v.pregnancyMonth !== null ? `<div class="field-value">${v.pregnancyMonth}</div>` : `<div class="field-value empty">–</div>`;
  const bpHtml = v.bpSys !== null && v.bpDia !== null ? `<div class="field-value">${v.bpSys}/${v.bpDia}</div>` : `<div class="field-value empty">–</div>`;
  const weightHtml = v.weightKg !== null ? `<div class="field-value">${v.weightKg} kg</div>` : `<div class="field-value empty">–</div>`;
  const nextHtml = v.nextVisitDate ? `<div class="field-value">${formatShortDate(v.nextVisitDate)}</div>` : `<div class="field-value empty">–</div>`;

  const chipsOrDash = (items, isDanger = false) => {
    if (!items || items.length === 0) return `<div class="field-value empty">–</div>`;
    return `<div class="chips-wrap">${items
      .map((item) => `<span class="chip ${isDanger && item !== 'Vomiting' ? 'chip-danger' : ''}">${escapeHtml(item)}</span>`)
      .join('')}</div>`;
  };

  container.innerHTML = `
    <div class="visit-card ${v.riskFlag ? 'risk-card' : ''}">
      ${
        v.riskFlag
          ? `<div class="danger-banner"><span aria-hidden="true">⚠</span><span>${escapeHtml(t('dangerBanner'))}</span></div>`
          : ''
      }
      <div class="visit-title-row" data-visit-field="name">
        <div>
          <div class="visit-patient-name">${escapeHtml(v.name || '–')}</div>
          <div class="visit-patient-village">${escapeHtml(village)}</div>
        </div>
        <span class="type-chip ${typeClass}">${escapeHtml(v.visitType)}</span>
      </div>

      <div class="visit-grid">
        ${makeTile('month', t('field_month'), monthHtml, 0)}
        ${makeTile('bp', t('field_bp'), bpHtml, 1)}
        ${makeTile('weight', t('field_weight'), weightHtml, 2)}
        ${makeTile('nextVisit', t('field_nextVisit'), nextHtml, 3)}
      </div>

      ${makeTile('medicines', t('field_medicines'), chipsOrDash(v.medicines), 4, true)}
      ${makeTile('vaccines', t('field_vaccines'), chipsOrDash(v.vaccines), 5, true)}
      ${makeTile('symptoms', t('field_symptoms'), chipsOrDash(v.symptoms, true), 6, true)}
    </div>
    <div class="heard-transcript">${escapeHtml(t('heard'))}: “${escapeHtml(session.transcript)}”</div>
  `;

  container.querySelectorAll('[data-visit-field]').forEach((tile) => {
    tile.addEventListener('click', () => {
      if (session.state !== 'CONFIRMING') return;
      const field = tile.getAttribute('data-visit-field');
      if (pendingConfirmResolver) pendingConfirmResolver({ type: 'field', field });
    });
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderHomeLists(newlySavedVisitId = null) {
  const today = getTodayISO();
  const dueContainer = document.getElementById('dueTodayList');
  const todayContainer = document.getElementById('todaysVisitsList');

  const visitedTodayIds = new Set(data.visits.filter((v) => v.date === today).map((v) => v.patientId));
  const duePatients = data.patients.filter(
    (p) => p.nextVisitDate && p.nextVisitDate <= today && !visitedTodayIds.has(p.id)
  );

  if (duePatients.length === 0) {
    dueContainer.innerHTML = `<div class="card empty-state-card">${escapeHtml(t('noDue'))}</div>`;
  } else {
    dueContainer.innerHTML = duePatients
      .map((p) => {
        const isOverdue = p.nextVisitDate < today;
        return `
          <div class="card due-card">
            <div class="due-info">
              <div class="due-top">
                <span class="due-name">${escapeHtml(p.name)}</span>
                ${isOverdue ? `<span class="overdue-tag">${escapeHtml(t('overdue'))}</span>` : ''}
              </div>
              <div class="due-meta">${escapeHtml(p.village)}</div>
              <div class="due-reason">${escapeHtml(p.reason || '')}</div>
            </div>
            <button type="button" class="due-mic-btn" data-due-patient="${p.id}" aria-label="${escapeHtml(t('addVisitFor', { name: p.name }))}">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                <line x1="12" y1="19" x2="12" y2="23"></line>
                <line x1="8" y1="23" x2="16" y2="23"></line>
              </svg>
            </button>
          </div>
        `;
      })
      .join('');

    dueContainer.querySelectorAll('[data-due-patient]').forEach((btn) => {
      btn.addEventListener('click', () => {
        startVisitFlow({ preselectedPatientId: btn.getAttribute('data-due-patient') });
      });
    });
  }

  const todaysVisits = data.visits.filter((v) => v.date === today);
  if (todaysVisits.length === 0) {
    todayContainer.innerHTML = `<div class="card empty-state-card">${escapeHtml(t('noVisits'))}</div>`;
  } else {
    todayContainer.innerHTML = todaysVisits
      .map((v) => {
        const p = data.patients.find((item) => item.id === v.patientId);
        const name = p ? p.name : 'Patient';
        const details = [];
        if (v.pregnancyMonth !== null) details.push(`${t('field_month')} ${v.pregnancyMonth}`);
        if (v.bpSys && v.bpDia) details.push(`BP ${v.bpSys}/${v.bpDia}`);
        if (v.weightKg !== null) details.push(`${v.weightKg} kg`);
        if (v.medicines.length) details.push(v.medicines.join(', '));
        if (v.vaccines.length) details.push(v.vaccines.join(', '));
        if (v.symptoms.length) details.push(v.symptoms.join(', '));
        if (v.nextVisitDate) details.push(`${t('field_nextVisit')}: ${formatShortDate(v.nextVisitDate)}`);

        const slideClass = v.id === newlySavedVisitId ? 'slide-in' : '';
        return `
          <div class="card saved-compact-card ${v.riskFlag ? 'risk-card' : ''} ${slideClass}">
            ${
              v.riskFlag
                ? `<div class="danger-banner"><span>⚠</span><span>${escapeHtml(t('dangerBanner'))}</span></div>`
                : ''
            }
            <div class="compact-row">
              <span class="compact-name">${escapeHtml(name)}</span>
              <span class="type-chip ${v.visitType === 'Pregnancy' ? 'type-pregnancy' : v.visitType === 'Newborn' ? 'type-newborn' : 'type-general'}">${escapeHtml(v.visitType)}</span>
            </div>
            <div class="compact-meta">${details.map((d) => `<span>${escapeHtml(d)}</span>`).join('<span>•</span>')}</div>
          </div>
        `;
      })
      .join('');
  }
}

function renderPatientsTab() {
  const listView = document.getElementById('patientsListView');
  const detailView = document.getElementById('patientDetailView');

  if (selectedPatientDetailId) {
    const patient = data.patients.find((p) => p.id === selectedPatientDetailId);
    if (!patient) {
      selectedPatientDetailId = null;
    } else {
      listView.classList.add('hidden');
      detailView.classList.remove('hidden');

      document.getElementById('patientDetailHeader').innerHTML = `
        <div class="patient-detail-name">${escapeHtml(patient.name)}</div>
        <div class="patient-detail-sub">${escapeHtml(patient.village)} • ${escapeHtml(patient.phone)}</div>
      `;
      document.getElementById('addVisitForLabel').textContent = t('addVisitFor', { name: patient.name });

      const visits = data.visits
        .filter((v) => v.patientId === patient.id)
        .sort((a, b) => (a.date < b.date ? 1 : -1));

      document.getElementById('patientTimeline').innerHTML = visits
        .map((v) => {
          const month = v.pregnancyMonth !== null ? `${v.pregnancyMonth}` : '–';
          const bp = v.bpSys && v.bpDia ? `${v.bpSys}/${v.bpDia}` : '–';
          const weight = v.weightKg !== null ? `${v.weightKg} kg` : '–';
          const meds = v.medicines.length ? v.medicines.join(', ') : '–';
          const vacs = v.vaccines.length ? v.vaccines.join(', ') : '–';
          const syms = v.symptoms.length ? v.symptoms.join(', ') : '–';
          return `
            <div class="card timeline-item ${v.riskFlag ? 'risk-item' : ''}">
              <div class="timeline-date">${escapeHtml(formatShortDate(v.date))} • ${escapeHtml(v.visitType)}</div>
              <div class="timeline-details">
                <div><strong>${escapeHtml(t('field_month'))}:</strong> ${escapeHtml(month)} &nbsp; <strong>${escapeHtml(t('field_bp'))}:</strong> ${escapeHtml(bp)} &nbsp; <strong>${escapeHtml(t('field_weight'))}:</strong> ${escapeHtml(weight)}</div>
                <div><strong>${escapeHtml(t('field_medicines'))}:</strong> ${escapeHtml(meds)}</div>
                <div><strong>${escapeHtml(t('field_vaccines'))}:</strong> ${escapeHtml(vacs)}</div>
                <div><strong>${escapeHtml(t('field_symptoms'))}:</strong> ${escapeHtml(syms)}</div>
                <div><strong>${escapeHtml(t('field_nextVisit'))}:</strong> ${escapeHtml(formatShortDate(v.nextVisitDate))}</div>
              </div>
            </div>
          `;
        })
        .join('');
      return;
    }
  }

  detailView.classList.add('hidden');
  listView.classList.remove('hidden');

  const container = document.getElementById('patientsList');
  container.innerHTML = data.patients
    .map((p) => {
      const pVisits = data.visits
        .filter((v) => v.patientId === p.id)
        .sort((a, b) => (a.date < b.date ? 1 : -1));
      const last = pVisits[0];
      const lastDateText = last ? formatShortDate(last.date) : '–';
      const hasRisk = Boolean(last && last.riskFlag);

      return `
        <button type="button" class="card patient-card" data-patient-id="${p.id}">
          <div class="patient-row-left">
            ${hasRisk ? '<span class="risk-dot" aria-label="High risk"></span>' : ''}
            <div>
              <div class="due-name">${escapeHtml(p.name)}</div>
              <div class="due-meta">${escapeHtml(p.village)}</div>
            </div>
          </div>
          <div class="due-meta">${escapeHtml(t('lastVisit'))}: ${escapeHtml(lastDateText)}</div>
        </button>
      `;
    })
    .join('');

  container.querySelectorAll('[data-patient-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedPatientDetailId = btn.getAttribute('data-patient-id');
      renderPatientsTab();
    });
  });
}

function getThisMonthVisits() {
  const ym = getTodayISO().slice(0, 7);
  return data.visits
    .filter((v) => v.date && v.date.slice(0, 7) === ym)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

function renderRegisterTab() {
  const head = document.getElementById('registerTableHead');
  const body = document.getElementById('registerTableBody');

  const cols = [
    t('date'), t('field_name'), t('village'), t('type'), t('field_month'),
    t('field_bp'), t('field_weight'), t('field_medicines'), t('field_vaccines'),
    t('field_symptoms'), t('field_nextVisit'), t('risk')
  ];
  head.innerHTML = cols.map((c) => `<th>${escapeHtml(c)}</th>`).join('');

  const visits = getThisMonthVisits();
  body.innerHTML = visits
    .map((v) => {
      const p = data.patients.find((item) => item.id === v.patientId);
      const bp = v.bpSys && v.bpDia ? `${v.bpSys}/${v.bpDia}` : '–';
      const weight = v.weightKg !== null ? `${v.weightKg}` : '–';
      const month = v.pregnancyMonth !== null ? `${v.pregnancyMonth}` : '–';
      return `
        <tr>
          <td>${escapeHtml(formatShortDate(v.date))}</td>
          <td>${escapeHtml(p ? p.name : '–')}</td>
          <td>${escapeHtml(p ? p.village : '–')}</td>
          <td>${escapeHtml(v.visitType)}</td>
          <td>${escapeHtml(month)}</td>
          <td>${escapeHtml(bp)}</td>
          <td>${escapeHtml(weight)}</td>
          <td>${escapeHtml(v.medicines.join(', ') || '–')}</td>
          <td>${escapeHtml(v.vaccines.join(', ') || '–')}</td>
          <td>${escapeHtml(v.symptoms.join(', ') || '–')}</td>
          <td>${escapeHtml(formatShortDate(v.nextVisitDate))}</td>
          <td class="${v.riskFlag ? 'risk-cell-yes' : ''}">${escapeHtml(v.riskFlag ? t('yes') : t('no'))}</td>
        </tr>
      `;
    })
    .join('');
}

function exportRegisterCSV() {
  const ym = getTodayISO().slice(0, 7);
  const visits = getThisMonthVisits();
  const headers = [
    'Date', 'Name', 'Village', 'Type', 'Month', 'BP', 'Weight',
    'Medicines', 'Vaccines', 'Symptoms', 'Next visit', 'Risk'
  ];

  const csvCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = visits.map((v) => {
    const p = data.patients.find((item) => item.id === v.patientId);
    const bp = v.bpSys && v.bpDia ? `${v.bpSys}/${v.bpDia}` : '';
    return [
      v.date,
      p ? p.name : '',
      p ? p.village : '',
      v.visitType,
      v.pregnancyMonth ?? '',
      bp,
      v.weightKg ?? '',
      v.medicines.join('; '),
      v.vaccines.join('; '),
      v.symptoms.join('; '),
      v.nextVisitDate || '',
      v.riskFlag ? 'Yes' : 'No'
    ]
      .map(csvCell)
      .join(',');
  });

  const csvContent = [headers.map(csvCell).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `urai-register-${ym}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

/** Fix 8: Translate any missing UI keys for currentLang and cache in localStorage. */
async function translateMissingUILabels(langCode) {
  const base = getBaseLangCode(langCode);
  if (base === 'en') return;

  const dict = I18N[langCode] || {};
  const missingKeys = Object.keys(I18N['en-IN']).filter(
    (k) => !dict[k] && !(uiTransCache[langCode] && uiTransCache[langCode][k])
  );
  if (missingKeys.length === 0) return;

  if (!uiTransCache[langCode]) uiTransCache[langCode] = {};
  const uiKeysToWarm = missingKeys.slice(0, 12);
  let changed = false;

  for (const k of uiKeysToWarm) {
    if (currentLang !== langCode) return;
    const enVal = I18N['en-IN'][k];
    if (enVal.includes('{')) continue; // Keep template placeholders intact via English/static entries
    const res = await translatePair(enVal, 'en', base);
    if (res.text) {
      uiTransCache[langCode][k] = res.text;
      changed = true;
    }
  }

  if (changed) {
    saveJsonCache(UI_CACHE_KEY, uiTransCache);
    if (currentLang === langCode) {
      applyTranslations();
      renderAllViews();
    }
  }
}

function applyTranslations() {
  document.documentElement.lang = currentLang;
  document.getElementById('taglineText').textContent = t('tagline');
  document.getElementById('noVoiceText').textContent = t('noVoice');
  document.getElementById('micBlockedText').textContent = t('micBlocked');
  document.getElementById('greetingText').textContent = t('greeting');
  document.getElementById('todayDateText').textContent = formatSpokenDate(getTodayISO());
  document.getElementById('speakVisitLabel').textContent = t('speakVisit');
  document.getElementById('bigMicBtn').setAttribute('aria-label', t('speakVisit'));
  document.getElementById('trySampleBtn').textContent = t('trySample');
  document.getElementById('cancelFlowBtn').textContent = t('cancel');
  document.getElementById('doneListeningBtn').textContent = t('done');
  document.getElementById('yesSaveLabel').textContent = t('yesSave');
  document.getElementById('changeLabel').textContent = t('change');
  document.getElementById('fieldInputOkBtn').textContent = t('ok');
  document.getElementById('dueTodayHeading').textContent = t('dueToday');
  document.getElementById('todaysVisitsHeading').textContent = t('todaysVisits');
  document.getElementById('patientsHeading').textContent = t('patients');
  document.getElementById('backBtnLabel').textContent = t('back');
  document.getElementById('registerHeading').textContent = t('register');
  document.getElementById('exportCsvLabel').textContent = t('exportCsv');
  document.getElementById('resetDemoBtn').textContent = t('resetDemo');
  document.getElementById('navHomeLabel').textContent = t('home');
  document.getElementById('navPatientsLabel').textContent = t('patients');
  document.getElementById('navRegisterLabel').textContent = t('register');
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2500);
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('hidden', panel.id !== `tab-${tabName}`);
  });
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
  });
  if (tabName === 'patients') {
    selectedPatientDetailId = null;
    renderPatientsTab();
  } else if (tabName === 'register') {
    renderRegisterTab();
  }
}

function renderAllViews(newlySavedVisitId = null) {
  renderHomeLists(newlySavedVisitId);
  renderPatientsTab();
  renderRegisterTab();
  if (session.visit) renderCard(false);
}

/* --------------------------------------------------------------------------
   11. Initialization & Event Wiring
   -------------------------------------------------------------------------- */

function initApp() {
  try {
    const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
    if (savedLang && LANGUAGES.some((l) => l.code === savedLang)) {
      currentLang = savedLang;
    }
  } catch (err) {
    currentLang = 'en-IN';
  }

  const langSelect = document.getElementById('langSelect');
  langSelect.innerHTML = LANGUAGES.map((l) => `<option value="${l.code}">${escapeHtml(l.label)}</option>`).join('');
  langSelect.value = currentLang;

  langSelect.addEventListener('change', (e) => {
    currentLang = e.target.value;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, currentLang);
    } catch (err) {
      // Ignore
    }
    applyTranslations();
    renderAllViews();
    if (session.state !== 'IDLE') renderFlowUI();
    translateMissingUILabels(currentLang);
  });

  loadVoices();
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  } catch (err) {
    // Ignore
  }

  if (!hasSpeechRecognition()) {
    document.getElementById('noVoiceBanner').classList.remove('hidden');
  }

  document.getElementById('bigMicBtn').addEventListener('click', () => {
    if (!hasSpeechRecognition()) {
      document.getElementById('noVoiceBanner').classList.remove('hidden');
      return;
    }
    startVisitFlow({ sample: false });
  });

  document.getElementById('trySampleBtn').addEventListener('click', () => {
    startVisitFlow({ sample: true });
  });

  document.getElementById('cancelFlowBtn').addEventListener('click', cancelFlow);

  document.getElementById('doneListeningBtn').addEventListener('click', () => {
    if (activeDoneListeningResolver) {
      const fn = activeDoneListeningResolver;
      activeDoneListeningResolver = null;
      fn();
    }
  });

  document.getElementById('yesSaveBtn').addEventListener('click', () => {
    if (pendingConfirmResolver) pendingConfirmResolver({ type: 'yes' });
  });

  document.getElementById('changeBtn').addEventListener('click', () => {
    if (pendingConfirmResolver) pendingConfirmResolver({ type: 'no' });
  });

  document.getElementById('fieldInputOkBtn').addEventListener('click', () => {
    if (pendingManualResolver) {
      pendingManualResolver(document.getElementById('fieldManualInput').value.trim());
    }
  });

  document.getElementById('fieldManualInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && pendingManualResolver) {
      pendingManualResolver(e.target.value.trim());
    }
  });

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });

  document.getElementById('backToPatientsBtn').addEventListener('click', () => {
    selectedPatientDetailId = null;
    renderPatientsTab();
  });

  document.getElementById('addVisitForPatientBtn').addEventListener('click', () => {
    if (selectedPatientDetailId) startVisitFlow({ preselectedPatientId: selectedPatientDetailId });
  });

  document.getElementById('exportCsvBtn').addEventListener('click', exportRegisterCSV);

  document.getElementById('resetDemoBtn').addEventListener('click', () => {
    if (window.confirm(t('resetConfirm'))) {
      cancelFlow();
      data = buildSeedData();
      saveData();
      selectedPatientDetailId = null;
      renderAllViews();
    }
  });

  // Fix 9: Debug panel toggle & Run button
  const dbgToggle = document.getElementById('debugToggleBtn');
  const dbgPanel = document.getElementById('debugPanel');
  const dbgInput = document.getElementById('debugInput');
  const dbgRun = document.getElementById('debugRunBtn');

  dbgToggle.addEventListener('click', () => {
    const isHidden = dbgPanel.classList.toggle('hidden');
    dbgToggle.setAttribute('aria-expanded', String(!isHidden));
  });

  const runDebugInput = async () => {
    const txt = dbgInput.value.trim();
    if (!txt) return;
    if (activeDebugVoiceResolver) {
      const resolver = activeDebugVoiceResolver;
      activeDebugVoiceResolver = null;
      resolver(txt);
    } else if (pendingConfirmResolver && session.state === 'CONFIRMING') {
      const res = await understand([txt], currentLang, null);
      if (pendingConfirmResolver) {
        if (res.yesNo.kind === 'field') {
          pendingConfirmResolver({ type: 'field', field: res.yesNo.field, directValue: res.yesNo.directValue });
        } else if (res.yesNo.kind === 'yes') {
          pendingConfirmResolver({ type: 'yes' });
        } else if (res.yesNo.kind === 'no') {
          pendingConfirmResolver({ type: 'no' });
        }
      }
    } else {
      startVisitFlow({ debugText: txt });
    }
  };

  dbgRun.addEventListener('click', runDebugInput);
  dbgInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') runDebugInput();
  });

  applyTranslations();
  renderAllViews();
  translateMissingUILabels(currentLang);
}

document.addEventListener('DOMContentLoaded', initApp);
