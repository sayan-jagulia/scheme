/* SchemeSeeker shared frontend helpers: language, header, search, cards, toasts. */
(function () {
  'use strict';

  const API = '/api';
  const LANG_KEY = 'schemeseeker.lang';

  const translations = {
    en: {
      appName: 'SchemeSeeker',
      brandTagline: 'Government scheme finder',
      topbarNote: 'Official-source scheme information · Last reviewed November 2026',
      navHome: 'Home',
      navBrowse: 'Browse schemes',
      navCheck: 'Check eligibility',
      navAbout: 'About',
      signIn: 'Sign in',
      register: 'Create account',
      profile: 'Profile',
      saved: 'Saved schemes',
      signOut: 'Sign out',
      admin: 'Admin',
      search: 'Search',
      searchPlaceholder: 'Search schemes, departments or keywords',
      searchBtn: 'Search',
      close: 'Close',
      loading: 'Loading…',
      error: 'Something went wrong',
      tryAgain: 'Try again',
      viewAll: 'View all',
      viewDetails: 'View details',
      officialLink: 'Official link',
      save: 'Save',
      savedLabel: 'Saved',
      share: 'Share',
      print: 'Print',
      applyNow: 'Apply on official portal',
      back: 'Back',
      home: 'Home',
      language: 'Language',
      menu: 'Menu',
      skipToContent: 'Skip to main content',
      heroEyebrow: 'Central & West Bengal schemes · Updated November 2026',
      heroTitle: 'Find Government Schemes You Are Eligible For',
      heroSubtitle: 'Check your eligibility in minutes, understand the benefits, and go straight to the official application portal. No Aadhaar, bank details or passwords required.',
      heroSearchPlaceholder: 'Search by scheme name, department or keyword',
      heroSearchBtn: 'Search schemes',
      heroQuickLabel: 'Popular:',
      heroTrustVerified: 'Official-source records',
      heroTrustCentral: 'Central schemes',
      heroTrustState: 'West Bengal schemes',
      heroPanelTitle: 'What you get',
      heroPanelSubtitle: 'A clear, source-linked result',
      heroPanelItem1: 'Eligibility reasons, not just a match',
      heroPanelItem2: 'Documents and application steps',
      heroPanelItem3: 'Official government links only',
      heroPanelFoot: 'Informational check. The department makes the final decision.',
      statTotal: 'Scheme records',
      statCentral: 'Central schemes',
      statState: 'West Bengal schemes',
      statCategories: 'Categories',
      howKicker: 'How it works',
      howTitle: 'Three steps to a clearer answer',
      howSubtitle: 'Tell us only what is needed for eligibility. We explain every result and link you to the official source.',
      step1Title: 'Enter your details',
      step1Desc: 'State, age, gender, income, occupation, education, social category, area, disability and beneficiary status.',
      step2Title: 'See your matches',
      step2Desc: 'Get eligible, potentially eligible and not eligible schemes, with the reasons and any missing information.',
      step3Title: 'Apply with confidence',
      step3Desc: 'Review benefits, documents and the official application process before you apply on the government portal.',
      categoriesKicker: 'Explore',
      categoriesTitle: 'Browse schemes by category',
      categoriesSubtitle: 'Find support for farming, education, health, housing, business, women and more.',
      popularKicker: 'Popular',
      popularTitle: 'Schemes people look for',
      popularSubtitle: 'Frequently viewed Central and West Bengal schemes, with verified official links.',
      recentlyKicker: 'Recently updated',
      recentlyTitle: 'Latest verified updates',
      recentlySubtitle: 'Records reviewed against official sources. Always confirm the current rules on the linked portal.',
      scopeKicker: 'Coverage',
      scopeTitle: 'Central and West Bengal schemes',
      scopeSubtitle: 'Central schemes apply across India. West Bengal schemes are for residents of the state.',
      centralTitle: 'Central Government',
      centralDesc: 'Schemes run by Government of India ministries, available across states including West Bengal.',
      stateTitle: 'West Bengal Government',
      stateDesc: 'Schemes run by Government of West Bengal departments for residents of the state.',
      viewCentral: 'View Central schemes',
      viewState: 'View West Bengal schemes',
      applyKicker: 'Before you apply',
      applyTitle: 'A short checklist for a smooth application',
      applySubtitle: 'Government offices and banks verify documents. Keep originals ready and use only official portals.',
      applyCheck1: 'Use the official portal linked on each scheme page. Never pay an agent for a free application.',
      applyCheck2: 'Keep identity, address, income, caste or disability certificates ready where applicable.',
      applyCheck3: 'Check the current benefit amount, deadline and status on the official source before applying.',
      applyCheck4: 'Aadhaar and bank details are entered only on the government portal, never on this website.',
      applyCheck5: 'Eligibility on this site is informational. The implementing department makes the final decision.',
      applyCheck6: 'If a scheme is closed or replaced, read the status note and the successor scheme details.',
      ctaTitle: 'Ready to check what fits you?',
      ctaText: 'It takes about two minutes. You can change your answers and run the check again at any time.',
      ctaBtn: 'Check my eligibility',
      ctaBrowse: 'Browse all schemes',
      resultsTitleBrowse: 'Browse government schemes',
      resultsSubtitleBrowse: 'Search and filter Central and West Bengal schemes by category, beneficiary, status and more.',
      centralSchemesTitle: 'Central government schemes',
      stateSchemesTitle: 'West Bengal government schemes',
      searchResultsTitle: 'Search results',
      searchResultsFor: 'Results for “{query}”',
      filters: 'Filters',
      filterScope: 'Level',
      filterState: 'State',
      filterCategory: 'Category',
      filterBeneficiary: 'Beneficiary',
      filterStatus: 'Scheme status',
      filterVerification: 'Verification',
      all: 'All',
      central: 'Central',
      state: 'West Bengal',
      active: 'Active',
      closed: 'Closed',
      announced: 'Announced',
      replaced: 'Replaced',
      suspended: 'Suspended',
      discontinued: 'Discontinued',
      verified: 'Verified',
      partiallyVerified: 'Partially verified',
      unverified: 'Unverified',
      stale: 'Review due',
      sortBy: 'Sort by',
      sortRelevance: 'Relevance',
      sortUpdated: 'Recently updated',
      sortName: 'Alphabetical',
      resultsCount: '{count} schemes found',
      noResults: 'No schemes match these filters',
      noResultsText: 'Try a broader search, remove a filter, or browse all schemes.',
      clearFilters: 'Clear filters',
      previous: 'Previous',
      next: 'Next',
      pageOf: 'Page {page} of {pages}',
      eligibilityResultsTitle: 'Your eligibility results',
      eligibilityResultsSubtitle: 'Based on the details you entered. This is not an approval or a guarantee.',
      eligible: 'Eligible',
      potentiallyEligible: 'Potentially eligible',
      notEligible: 'Not eligible',
      noEligibleMatches: 'No schemes matched every published rule',
      noEligibleMatchesText: 'Review the potentially eligible group and any information that is still needed.',
      noPotentialMatches: 'No additional schemes need more information',
      noPotentialMatchesText: 'For this profile, every published rule was either matched or ruled out.',
      noNotEligibleMatches: 'No schemes were ruled out',
      noNotEligibleMatchesText: 'Every scheme in the catalogue either matched or needs more information for this profile.',
      reasons: 'Why',
      missingInfo: 'Information needed',
      benefits: 'Benefits',
      editDetails: 'Edit my details',
      eligibilityDisclaimer: 'This is an informational eligibility check based on published rules. The implementing department or bank verifies documents and makes the final decision. Never share Aadhaar, bank details or passwords with this tool.',
      profileSummary: 'Your profile',
      noEligibilityData: 'No eligibility result found',
      noEligibilityDataText: 'Please complete the eligibility form first. It only takes about two minutes.',
      startCheck: 'Start eligibility check',
      browseAll: 'Browse all schemes',
      formTitle: 'Eligibility checker',
      formSubtitle: 'Tell us a few details. We use them only to match published scheme rules in your browser session.',
      formIntro: 'Fields marked * are required. Optional fields improve the accuracy of the result.',
      stateLabel: 'State',
      stateHelp: 'Central schemes are available in every state. West Bengal schemes require West Bengal residency.',
      ageLabel: 'Age',
      ageHelp: 'Your current age in years.',
      genderLabel: 'Gender',
      selectGender: 'Select gender',
      male: 'Male',
      female: 'Female',
      other: 'Other',
      incomeLabel: 'Annual household income (₹)',
      incomeHelp: 'Total annual income of your household. Leave blank if you are not sure.',
      occupationLabel: 'Occupation',
      selectOccupation: 'Select occupation',
      educationLabel: 'Education level',
      selectEducation: 'Select education level',
      casteLabel: 'Social category',
      selectCaste: 'Select social category',
      areaLabel: 'Residence',
      rural: 'Rural',
      urban: 'Urban',
      disabilityLabel: 'Disability status',
      disabilityHelp: 'Select yes only if you have a disability certificate or a recognised disability.',
      beneficiaryLabel: 'Beneficiary status',
      beneficiaryHelp: 'Optional. Helps us highlight schemes for farmers, students, workers, seniors and others.',
      submitCheck: 'Check my eligibility',
      reset: 'Reset',
      formPrivacyTitle: 'Your privacy',
      formPrivacyText: 'We do not ask for Aadhaar, bank account, card or password details. Answers are used for this eligibility check and are not stored as a public profile.',
      formWhyTitle: 'Why we ask',
      formWhyText: 'Each field maps to a published eligibility rule such as age, income, gender, education, social category, area or disability.',
      formTipTitle: 'Tips',
      formTip1: 'Enter your age accurately for age-limited schemes.',
      formTip2: 'Choose “Student” if you are currently studying.',
      formTip3: 'Select your social category only if you hold a valid certificate.',
      formTip4: 'Leave income blank if you do not know it; the result will show what is missing.',
      requiredNote: 'Required fields',
      preferNotSay: 'Prefer not to say',
      formSectionLocation: 'Location and identity',
      formSectionPersonal: 'Personal information',
      formSectionSocio: 'Work, education and community',
      invalidAge: 'Enter an age between 0 and 120.',
      invalidIncome: 'Enter a valid income amount or leave it blank.',
      requiredField: 'This field is required.',
      formError: 'Could not check eligibility. Please try again.',
      checking: 'Checking…',
      formSideTitle: 'What happens next',
      formSideText: 'You will see three groups: eligible, potentially eligible and not eligible. Each card explains the reasons and links to the official source.',
      detailEligibility: 'Eligibility',
      detailBenefits: 'Benefits',
      detailDocuments: 'Documents required',
      detailApply: 'How to apply',
      detailOfficial: 'Official links',
      detailStatus: 'Status and verification',
      detailFaqs: 'Frequently asked questions',
      detailRelated: 'Related schemes',
      detailDisclaimer: 'SchemeSeeker is an independent information tool, not a government website. Verify every detail on the official portal before applying.',
      detailLastVerified: 'Last verified',
      detailNextReview: 'Next review',
      detailSource: 'Official source',
      detailApplication: 'Application portal',
      detailDepartment: 'Department',
      detailCategory: 'Category',
      detailScope: 'Level',
      detailState: 'State',
      detailBeneficiaries: 'Beneficiaries',
      detailBenefitFrequency: 'Benefit frequency',
      detailBenefitDuration: 'Duration',
      detailDeadline: 'Deadline',
      detailLaunched: 'Launched',
      detailDataVersion: 'Record version',
      detailVerification: 'Verification',
      detailStatusNotes: 'Status note',
      detailVerificationNotes: 'Verification note',
      detailEligibilitySummary: 'Who can apply',
      detailRules: 'Additional conditions',
      detailAge: 'Age',
      detailIncome: 'Income limit',
      detailGender: 'Gender',
      detailEducation: 'Education',
      detailOccupation: 'Occupation',
      detailCaste: 'Social category',
      detailArea: 'Residence',
      detailDisability: 'Disability',
      detailNoDocuments: 'Document list not verified. Check the official source.',
      detailOnline: 'Online process',
      detailOffline: 'Offline process',
      detailSelection: 'Selection process',
      detailOfficialSource: 'Source checked',
      detailApplyOfficial: 'Open official portal',
      detailNotVerified: 'Information not verified',
      detailVerifiedOn: 'Verified on',
      detailPartiallyVerified: 'This record is partially verified. Confirm the latest rules with the department.',
      detailUnverified: 'This record is not verified. Treat the details with caution.',
      detailStale: 'This record is due for review. Confirm the latest rules with the department.',
      detailShareCopied: 'Link copied to clipboard.',
      detailPrint: 'Print this page',
      detailSaveLogin: 'Sign in to save this scheme.',
      detailSaved: 'Scheme saved.',
      detailRemoved: 'Scheme removed from saved list.',
      footerAbout: 'SchemeSeeker helps citizens find Central and West Bengal government schemes, understand eligibility, and reach the official application portal.',
      footerExplore: 'Explore',
      footerCitizens: 'For citizens',
      footerOfficial: 'Official resources',
      footerDisclaimer: 'Independent information tool. Not an official Government of India or Government of West Bengal website. Always verify details on the official portal.',
      footerCopyright: '© {year} SchemeSeeker. Information compiled from official sources.',
      footerPrivacy: 'Privacy',
      footerTerms: 'Terms',
      footerDisclaimerLink: 'Disclaimer',
      footerAboutLink: 'About',
      loginTitle: 'Welcome back',
      loginSubtitle: 'Sign in to save schemes and keep your shortlist in one place.',
      email: 'Email address',
      password: 'Password',
      confirmPassword: 'Confirm password',
      name: 'Full name',
      loginBtn: 'Sign in',
      registerTitle: 'Create your account',
      registerSubtitle: 'Save schemes and return to your shortlist later.',
      registerBtn: 'Create account',
      noAccount: 'New here?',
      haveAccount: 'Already have an account?',
      optionalProfile: 'Optional profile details',
      optionalProfileHelp: 'These details are optional and help pre-fill future eligibility checks.',
      district: 'District',
      accountCreated: 'Account created. Welcome!',
      loginError: 'Sign-in failed. Check your email and password.',
      registerError: 'Could not create the account.',
      passwordMismatch: 'Passwords do not match.',
      passwordMin: 'Use at least 8 characters.',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      backHome: 'Back to home',
      secureNote: 'Your password is hashed. We never store Aadhaar or bank details.',
      authAsideTitle: 'Keep the schemes that matter to you',
      authAsideText: 'A free account lets you save schemes and revisit them later. Eligibility checks remain available without an account.',
      authAsideItem1: 'Save schemes to your shortlist',
      authAsideItem2: 'Return to official links later',
      authAsideItem3: 'No Aadhaar or bank details required',
      profileTitle: 'Your profile',
      profileSubtitle: 'Manage your account and the details used for future checks.',
      personalDetails: 'Personal details',
      accountSecurity: 'Account security',
      currentPassword: 'Current password',
      newPassword: 'New password',
      updateProfile: 'Update profile',
      updatePassword: 'Update password',
      profileUpdated: 'Profile updated.',
      passwordUpdated: 'Password updated.',
      savedSchemesTitle: 'Saved schemes',
      savedSchemesSubtitle: 'Your shortlist of schemes. Always confirm current rules on the official portal.',
      noSaved: 'No saved schemes yet',
      noSavedText: 'Browse schemes and use the bookmark button to build your shortlist.',
      memberSince: 'Member since',
      aboutTitle: 'About SchemeSeeker',
      aboutSubtitle: 'An independent, source-linked guide to Central and West Bengal government schemes.',
      privacyTitle: 'Privacy',
      privacySubtitle: 'What we collect, what we do not collect, and how eligibility checks work.',
      disclaimerTitle: 'Disclaimer',
      disclaimerSubtitle: 'Important information about the limits of this website.',
      pageNotFound: 'Page not found',
      pageNotFoundText: 'The page you requested does not exist or has moved.',
      serverError: 'Server error',
      serverErrorText: 'Something went wrong while loading this page. Please try again.',
      goHome: 'Go to home',
      searchNoResults: 'No matching schemes. Try a different keyword.',
      searchHint: 'Type at least 2 characters to search.',
      loadingSchemes: 'Loading schemes…',
      loadingDetails: 'Loading scheme details…',
      verifiedSource: 'Official source',
      readMore: 'Read more',
      collapse: 'Collapse',
      notProvided: 'Information not verified',
      yes: 'Yes',
      no: 'No',
      any: 'Any',
      years: 'years',
      perYear: 'per year',
      updateAvailable: 'Update available'
    },
    hi: {
      appName: 'SchemeSeeker',
      brandTagline: 'सरकारी योजना खोजक',
      topbarNote: 'आधिकारिक स्रोतों पर आधारित जानकारी · नवंबर 2026 में अंतिम समीक्षा',
      navHome: 'होम',
      navBrowse: 'योजनाएँ देखें',
      navCheck: 'पात्रता जाँचें',
      navAbout: 'परिचय',
      signIn: 'साइन इन',
      register: 'खाता बनाएँ',
      profile: 'प्रोफ़ाइल',
      saved: 'सहेजी योजनाएँ',
      signOut: 'साइन आउट',
      admin: 'प्रशासन',
      search: 'खोजें',
      searchPlaceholder: 'योजना, विभाग या शब्द खोजें',
      searchBtn: 'खोजें',
      close: 'बंद करें',
      loading: 'लोड हो रहा है…',
      error: 'कुछ गलत हो गया',
      tryAgain: 'फिर प्रयास करें',
      viewAll: 'सभी देखें',
      viewDetails: 'विवरण देखें',
      officialLink: 'आधिकारिक लिंक',
      save: 'सहेजें',
      savedLabel: 'सहेजा गया',
      share: 'साझा करें',
      print: 'प्रिंट',
      applyNow: 'आधिकारिक पोर्टल पर आवेदन करें',
      back: 'वापस',
      home: 'होम',
      language: 'भाषा',
      menu: 'मेनू',
      skipToContent: 'मुख्य सामग्री पर जाएँ',
      heroEyebrow: 'केंद्र और पश्चिम बंगाल की योजनाएँ · नवंबर 2026 में अद्यतन',
      heroTitle: 'वे सरकारी योजनाएँ खोजें जिनके लिए आप पात्र हैं',
      heroSubtitle: 'कुछ ही मिनटों में अपनी पात्रता जाँचें, लाभ समझें और सीधे आधिकारिक आवेदन पोर्टल पर जाएँ। आधार, बैंक विवरण या पासवर्ड की आवश्यकता नहीं।',
      heroSearchPlaceholder: 'योजना का नाम, विभाग या कीवर्ड खोजें',
      heroSearchBtn: 'योजनाएँ खोजें',
      heroQuickLabel: 'लोकप्रिय:',
      heroTrustVerified: 'आधिकारिक स्रोत रिकॉर्ड',
      heroTrustCentral: 'केंद्रीय योजनाएँ',
      heroTrustState: 'पश्चिम बंगाल योजनाएँ',
      heroPanelTitle: 'आपको क्या मिलता है',
      heroPanelSubtitle: 'स्पष्ट, स्रोत-लिंक परिणाम',
      heroPanelItem1: 'केवल मिलान नहीं, पात्रता के कारण',
      heroPanelItem2: 'दस्तावेज़ और आवेदन के चरण',
      heroPanelItem3: 'केवल आधिकारिक सरकारी लिंक',
      heroPanelFoot: 'जानकारीपूर्ण जाँच। अंतिम निर्णय विभाग करता है।',
      statTotal: 'योजना रिकॉर्ड',
      statCentral: 'केंद्रीय योजनाएँ',
      statState: 'पश्चिम बंगाल योजनाएँ',
      statCategories: 'श्रेणियाँ',
      howKicker: 'यह कैसे काम करता है',
      howTitle: 'स्पष्ट उत्तर के तीन चरण',
      howSubtitle: 'केवल वही बताएँ जो पात्रता के लिए आवश्यक है। हम हर परिणाम का कारण बताते हैं और आधिकारिक स्रोत से जोड़ते हैं।',
      step1Title: 'अपना विवरण भरें',
      step1Desc: 'राज्य, आयु, लिंग, आय, व्यवसाय, शिक्षा, सामाजिक श्रेणी, क्षेत्र, दिव्यांगता और लाभार्थी स्थिति।',
      step2Title: 'अपने मिलान देखें',
      step2Desc: 'पात्र, संभावित पात्र और अपात्र योजनाएँ, कारणों और छूटी जानकारी के साथ।',
      step3Title: 'विश्वास के साथ आवेदन करें',
      step3Desc: 'सरकारी पोर्टल पर आवेदन से पहले लाभ, दस्तावेज़ और आधिकारिक प्रक्रिया देखें।',
      categoriesKicker: 'खोजें',
      categoriesTitle: 'श्रेणी के अनुसार योजनाएँ',
      categoriesSubtitle: 'कृषि, शिक्षा, स्वास्थ्य, आवास, व्यवसाय, महिलाओं और अन्य के लिए सहायता खोजें।',
      popularKicker: 'लोकप्रिय',
      popularTitle: 'लोगों द्वारा खोजी जाने वाली योजनाएँ',
      popularSubtitle: 'अक्सर देखी जाने वाली केंद्रीय और पश्चिम बंगाल की योजनाएँ, सत्यापित आधिकारिक लिंक के साथ।',
      recentlyKicker: 'हाल में अद्यतन',
      recentlyTitle: 'नवीनतम सत्यापित अपडेट',
      recentlySubtitle: 'आधिकारिक स्रोतों के विरुद्ध समीक्षा किए गए रिकॉर्ड। आवेदन से पहले वर्तमान नियम आधिकारिक पोर्टल पर जाँचें।',
      scopeKicker: 'कवरेज',
      scopeTitle: 'केंद्र और पश्चिम बंगाल की योजनाएँ',
      scopeSubtitle: 'केंद्रीय योजनाएँ पूरे भारत में लागू हैं। पश्चिम बंगाल की योजनाएँ राज्य के निवासियों के लिए हैं।',
      centralTitle: 'केंद्र सरकार',
      centralDesc: 'भारत सरकार के मंत्रालयों की योजनाएँ, पश्चिम बंगाल सहित सभी राज्यों में उपलब्ध।',
      stateTitle: 'पश्चिम बंगाल सरकार',
      stateDesc: 'पश्चिम बंगाल सरकार के विभागों की योजनाएँ, राज्य के निवासियों के लिए।',
      viewCentral: 'केंद्रीय योजनाएँ देखें',
      viewState: 'पश्चिम बंगाल योजनाएँ देखें',
      applyKicker: 'आवेदन से पहले',
      applyTitle: 'सुगम आवेदन के लिए छोटी चेकलिस्ट',
      applySubtitle: 'सरकारी कार्यालय और बैंक दस्तावेज़ सत्यापित करते हैं। मूल दस्तावेज़ तैयार रखें और केवल आधिकारिक पोर्टल का उपयोग करें।',
      applyCheck1: 'हर योजना पृष्ठ पर दिए आधिकारिक पोर्टल का उपयोग करें। मुफ्त आवेदन के लिए किसी एजेंट को भुगतान न करें।',
      applyCheck2: 'जहाँ लागू हो, पहचान, पता, आय, जाति या दिव्यांगता प्रमाण पत्र तैयार रखें।',
      applyCheck3: 'आवेदन से पहले आधिकारिक स्रोत पर वर्तमान लाभ राशि, समय सीमा और स्थिति जाँचें।',
      applyCheck4: 'आधार और बैंक विवरण केवल सरकारी पोर्टल पर भरें, इस वेबसाइट पर कभी नहीं।',
      applyCheck5: 'इस साइट की पात्रता जानकारीपूर्ण है। अंतिम निर्णय कार्यान्वयन विभाग करता है।',
      applyCheck6: 'यदि योजना बंद या प्रतिस्थापित है, तो स्थिति नोट और उत्तराधिकारी योजना देखें।',
      ctaTitle: 'क्या आपके लिए सही है, जानने के लिए तैयार?',
      ctaText: 'इसमें लगभग दो मिनट लगते हैं। आप अपने उत्तर बदलकर कभी भी फिर से जाँच सकते हैं।',
      ctaBtn: 'मेरी पात्रता जाँचें',
      ctaBrowse: 'सभी योजनाएँ देखें',
      resultsTitleBrowse: 'सरकारी योजनाएँ देखें',
      resultsSubtitleBrowse: 'श्रेणी, लाभार्थी, स्थिति और अन्य के अनुसार केंद्रीय और पश्चिम बंगाल की योजनाएँ खोजें और फ़िल्टर करें।',
      centralSchemesTitle: 'केंद्रीय सरकारी योजनाएँ',
      stateSchemesTitle: 'पश्चिम बंगाल सरकारी योजनाएँ',
      searchResultsTitle: 'खोज परिणाम',
      searchResultsFor: '“{query}” के परिणाम',
      filters: 'फ़िल्टर',
      filterScope: 'स्तर',
      filterState: 'राज्य',
      filterCategory: 'श्रेणी',
      filterBeneficiary: 'लाभार्थी',
      filterStatus: 'योजना स्थिति',
      filterVerification: 'सत्यापन',
      all: 'सभी',
      central: 'केंद्रीय',
      state: 'पश्चिम बंगाल',
      active: 'सक्रिय',
      closed: 'बंद',
      announced: 'घोषित',
      replaced: 'प्रतिस्थापित',
      suspended: 'निलंबित',
      discontinued: 'बंद कर दी गई',
      verified: 'सत्यापित',
      partiallyVerified: 'आंशिक सत्यापित',
      unverified: 'असत्यापित',
      stale: 'समीक्षा आवश्यक',
      sortBy: 'क्रमबद्ध करें',
      sortRelevance: 'प्रासंगिकता',
      sortUpdated: 'हाल में अद्यतन',
      sortName: 'वर्णानुक्रम',
      resultsCount: '{count} योजनाएँ मिलीं',
      noResults: 'इन फ़िल्टर से कोई योजना नहीं मिली',
      noResultsText: 'व्यापक खोज करें, कोई फ़िल्टर हटाएँ, या सभी योजनाएँ देखें।',
      clearFilters: 'फ़िल्टर हटाएँ',
      previous: 'पिछला',
      next: 'अगला',
      pageOf: 'पृष्ठ {page} / {pages}',
      eligibilityResultsTitle: 'आपकी पात्रता के परिणाम',
      eligibilityResultsSubtitle: 'आपके द्वारा दिए विवरण के आधार पर। यह स्वीकृति या गारंटी नहीं है।',
      eligible: 'पात्र',
      potentiallyEligible: 'संभावित पात्र',
      notEligible: 'अपात्र',
      noEligibleMatches: 'कोई भी योजना सभी प्रकाशित नियमों से नहीं मिली',
      noEligibleMatchesText: 'संभावित पात्र समूह और अभी आवश्यक जानकारी की समीक्षा करें।',
      noPotentialMatches: 'किसी अतिरिक्त योजना के लिए और जानकारी नहीं चाहिए',
      noPotentialMatchesText: 'इस प्रोफ़ाइल के लिए हर प्रकाशित नियम या तो मेल खाता है या लागू नहीं होता।',
      noNotEligibleMatches: 'कोई योजना बाहर नहीं की गई',
      noNotEligibleMatchesText: 'इस प्रोफ़ाइल के लिए हर योजना या तो मेल खाती है या उसे और जानकारी चाहिए।',
      reasons: 'कारण',
      missingInfo: 'आवश्यक जानकारी',
      benefits: 'लाभ',
      editDetails: 'मेरा विवरण बदलें',
      eligibilityDisclaimer: 'यह प्रकाशित नियमों पर आधारित जानकारीपूर्ण पात्रता जाँच है। कार्यान्वयन विभाग या बैंक दस्तावेज़ सत्यापित करता है और अंतिम निर्णय करता है। इस टूल के साथ आधार, बैंक विवरण या पासवर्ड साझा न करें।',
      profileSummary: 'आपकी प्रोफ़ाइल',
      noEligibilityData: 'कोई पात्रता परिणाम नहीं मिला',
      noEligibilityDataText: 'कृपया पहले पात्रता फ़ॉर्म भरें। इसमें लगभग दो मिनट लगते हैं।',
      startCheck: 'पात्रता जाँच शुरू करें',
      browseAll: 'सभी योजनाएँ देखें',
      formTitle: 'पात्रता जाँच',
      formSubtitle: 'कुछ विवरण बताएँ। हम इनका उपयोग केवल आपके ब्राउज़र सत्र में प्रकाशित योजना नियमों से मिलान के लिए करते हैं।',
      formIntro: '* वाले फ़ील्ड आवश्यक हैं। वैकल्पिक फ़ील्ड परिणाम की सटीकता बढ़ाते हैं।',
      stateLabel: 'राज्य',
      stateHelp: 'केंद्रीय योजनाएँ हर राज्य में उपलब्ध हैं। पश्चिम बंगाल की योजनाओं के लिए राज्य का निवास आवश्यक है।',
      ageLabel: 'आयु',
      ageHelp: 'आपकी वर्तमान आयु वर्षों में।',
      genderLabel: 'लिंग',
      selectGender: 'लिंग चुनें',
      male: 'पुरुष',
      female: 'महिला',
      other: 'अन्य',
      incomeLabel: 'वार्षिक पारिवारिक आय (₹)',
      incomeHelp: 'आपके परिवार की कुल वार्षिक आय। यदि पता न हो तो खाली छोड़ें।',
      occupationLabel: 'व्यवसाय',
      selectOccupation: 'व्यवसाय चुनें',
      educationLabel: 'शिक्षा स्तर',
      selectEducation: 'शिक्षा स्तर चुनें',
      casteLabel: 'सामाजिक श्रेणी',
      selectCaste: 'सामाजिक श्रेणी चुनें',
      areaLabel: 'निवास क्षेत्र',
      rural: 'ग्रामीण',
      urban: 'शहरी',
      disabilityLabel: 'दिव्यांगता स्थिति',
      disabilityHelp: 'केवल तभी हाँ चुनें जब आपके पास दिव्यांगता प्रमाण पत्र या मान्य दिव्यांगता हो।',
      beneficiaryLabel: 'लाभार्थी स्थिति',
      beneficiaryHelp: 'वैकल्पिक। किसान, छात्र, श्रमिक, वरिष्ठ नागरिक और अन्य के लिए योजनाएँ उजागर करने में मदद करता है।',
      submitCheck: 'मेरी पात्रता जाँचें',
      reset: 'रीसेट',
      formPrivacyTitle: 'आपकी गोपनीयता',
      formPrivacyText: 'हम आधार, बैंक खाता, कार्ड या पासवर्ड विवरण नहीं माँगते। उत्तर केवल इस पात्रता जाँच के लिए उपयोग होते हैं और सार्वजनिक प्रोफ़ाइल के रूप में संग्रहीत नहीं होते।',
      formWhyTitle: 'हम क्यों पूछते हैं',
      formWhyText: 'हर फ़ील्ड आयु, आय, लिंग, शिक्षा, सामाजिक श्रेणी, क्षेत्र या दिव्यांगता जैसे प्रकाशित पात्रता नियम से जुड़ा है।',
      formTipTitle: 'सुझाव',
      formTip1: 'आयु-सीमित योजनाओं के लिए सही आयु भरें।',
      formTip2: 'यदि आप अभी पढ़ रहे हैं तो “छात्र” चुनें।',
      formTip3: 'सामाजिक श्रेणी केवल तभी चुनें जब आपके पास वैध प्रमाण पत्र हो।',
      formTip4: 'आय न पता हो तो खाली छोड़ें; परिणाम बताएगा कि क्या जानकारी छूटी है।',
      requiredNote: 'आवश्यक फ़ील्ड',
      preferNotSay: 'बताना नहीं चाहते',
      formSectionLocation: 'स्थान और पहचान',
      formSectionPersonal: 'व्यक्तिगत जानकारी',
      formSectionSocio: 'काम, शिक्षा और समुदाय',
      invalidAge: '0 से 120 के बीच आयु दर्ज करें।',
      invalidIncome: 'वैध आय राशि दर्ज करें या खाली छोड़ें।',
      requiredField: 'यह फ़ील्ड आवश्यक है।',
      formError: 'पात्रता जाँच नहीं हो सकी। कृपया फिर प्रयास करें।',
      checking: 'जाँच हो रही है…',
      formSideTitle: 'आगे क्या होगा',
      formSideText: 'आपको तीन समूह दिखेंगे: पात्र, संभावित पात्र और अपात्र। हर कार्ड कारण बताएगा और आधिकारिक स्रोत से जोड़ेगा।',
      detailEligibility: 'पात्रता',
      detailBenefits: 'लाभ',
      detailDocuments: 'आवश्यक दस्तावेज़',
      detailApply: 'आवेदन कैसे करें',
      detailOfficial: 'आधिकारिक लिंक',
      detailStatus: 'स्थिति और सत्यापन',
      detailFaqs: 'अक्सर पूछे जाने वाले प्रश्न',
      detailRelated: 'संबंधित योजनाएँ',
      detailDisclaimer: 'SchemeSeeker एक स्वतंत्र सूचना टूल है, सरकारी वेबसाइट नहीं। आवेदन से पहले हर विवरण आधिकारिक पोर्टल पर सत्यापित करें।',
      detailLastVerified: 'अंतिम सत्यापन',
      detailNextReview: 'अगली समीक्षा',
      detailSource: 'आधिकारिक स्रोत',
      detailApplication: 'आवेदन पोर्टल',
      detailDepartment: 'विभाग',
      detailCategory: 'श्रेणी',
      detailScope: 'स्तर',
      detailState: 'राज्य',
      detailBeneficiaries: 'लाभार्थी',
      detailBenefitFrequency: 'लाभ आवृत्ति',
      detailBenefitDuration: 'अवधि',
      detailDeadline: 'समय सीमा',
      detailLaunched: 'शुरू',
      detailDataVersion: 'रिकॉर्ड संस्करण',
      detailVerification: 'सत्यापन',
      detailStatusNotes: 'स्थिति नोट',
      detailVerificationNotes: 'सत्यापन नोट',
      detailEligibilitySummary: 'कौन आवेदन कर सकता है',
      detailRules: 'अतिरिक्त शर्तें',
      detailAge: 'आयु',
      detailIncome: 'आय सीमा',
      detailGender: 'लिंग',
      detailEducation: 'शिक्षा',
      detailOccupation: 'व्यवसाय',
      detailCaste: 'सामाजिक श्रेणी',
      detailArea: 'निवास',
      detailDisability: 'दिव्यांगता',
      detailNoDocuments: 'दस्तावेज़ सूची सत्यापित नहीं है। आधिकारिक स्रोत देखें।',
      detailOnline: 'ऑनलाइन प्रक्रिया',
      detailOffline: 'ऑफ़लाइन प्रक्रिया',
      detailSelection: 'चयन प्रक्रिया',
      detailOfficialSource: 'स्रोत जाँचा गया',
      detailApplyOfficial: 'आधिकारिक पोर्टल खोलें',
      detailNotVerified: 'जानकारी सत्यापित नहीं',
      detailVerifiedOn: 'सत्यापित',
      detailPartiallyVerified: 'यह रिकॉर्ड आंशिक रूप से सत्यापित है। विभाग से नवीनतम नियम पुष्टि करें।',
      detailUnverified: 'यह रिकॉर्ड सत्यापित नहीं है। विवरण सावधानी से लें।',
      detailStale: 'इस रिकॉर्ड की समीक्षा आवश्यक है। विभाग से नवीनतम नियम पुष्टि करें।',
      detailShareCopied: 'लिंक क्लिपबोर्ड पर कॉपी हो गया।',
      detailPrint: 'यह पृष्ठ प्रिंट करें',
      detailSaveLogin: 'योजना सहेजने के लिए साइन इन करें।',
      detailSaved: 'योजना सहेजी गई।',
      detailRemoved: 'योजना सहेजी सूची से हटाई गई।',
      footerAbout: 'SchemeSeeker नागरिकों को केंद्र और पश्चिम बंगाल की सरकारी योजनाएँ खोजने, पात्रता समझने और आधिकारिक आवेदन पोर्टल तक पहुँचने में मदद करता है।',
      footerExplore: 'खोजें',
      footerCitizens: 'नागरिकों के लिए',
      footerOfficial: 'आधिकारिक संसाधन',
      footerDisclaimer: 'स्वतंत्र सूचना टूल। भारत सरकार या पश्चिम बंगाल सरकार की आधिकारिक वेबसाइट नहीं। हमेशा आधिकारिक पोर्टल पर विवरण सत्यापित करें।',
      footerCopyright: '© {year} SchemeSeeker. जानकारी आधिकारिक स्रोतों से संकलित।',
      footerPrivacy: 'गोपनीयता',
      footerTerms: 'शर्तें',
      footerDisclaimerLink: 'अस्वीकरण',
      footerAboutLink: 'परिचय',
      loginTitle: 'वापसी पर स्वागत है',
      loginSubtitle: 'योजनाएँ सहेजने और अपनी सूची एक जगह रखने के लिए साइन इन करें।',
      email: 'ईमेल पता',
      password: 'पासवर्ड',
      confirmPassword: 'पासवर्ड की पुष्टि करें',
      name: 'पूरा नाम',
      loginBtn: 'साइन इन',
      registerTitle: 'अपना खाता बनाएँ',
      registerSubtitle: 'योजनाएँ सहेजें और बाद में अपनी सूची पर लौटें।',
      registerBtn: 'खाता बनाएँ',
      noAccount: 'नए हैं?',
      haveAccount: 'पहले से खाता है?',
      optionalProfile: 'वैकल्पिक प्रोफ़ाइल विवरण',
      optionalProfileHelp: 'ये विवरण वैकल्पिक हैं और भविष्य की पात्रता जाँच पहले से भरने में मदद करते हैं।',
      district: 'ज़िला',
      accountCreated: 'खाता बन गया। स्वागत है!',
      loginError: 'साइन-इन विफल। ईमेल और पासवर्ड जाँचें।',
      registerError: 'खाता नहीं बन सका।',
      passwordMismatch: 'पासवर्ड मेल नहीं खाते।',
      passwordMin: 'कम से कम 8 अक्षर उपयोग करें।',
      showPassword: 'पासवर्ड दिखाएँ',
      hidePassword: 'पासवर्ड छिपाएँ',
      backHome: 'होम पर वापस',
      secureNote: 'आपका पासवर्ड हैश किया जाता है। हम आधार या बैंक विवरण संग्रहीत नहीं करते।',
      authAsideTitle: 'अपने लिए महत्वपूर्ण योजनाएँ सहेजें',
      authAsideText: 'मुफ्त खाता योजनाएँ सहेजने और बाद में देखने की सुविधा देता है। पात्रता जाँच बिना खाते के भी उपलब्ध है।',
      authAsideItem1: 'योजनाएँ अपनी सूची में सहेजें',
      authAsideItem2: 'बाद में आधिकारिक लिंक पर लौटें',
      authAsideItem3: 'आधार या बैंक विवरण आवश्यक नहीं',
      profileTitle: 'आपकी प्रोफ़ाइल',
      profileSubtitle: 'अपना खाता और भविष्य की जाँच के विवरण प्रबंधित करें।',
      personalDetails: 'व्यक्तिगत विवरण',
      accountSecurity: 'खाता सुरक्षा',
      currentPassword: 'वर्तमान पासवर्ड',
      newPassword: 'नया पासवर्ड',
      updateProfile: 'प्रोफ़ाइल अपडेट करें',
      updatePassword: 'पासवर्ड अपडेट करें',
      profileUpdated: 'प्रोफ़ाइल अपडेट हुई।',
      passwordUpdated: 'पासवर्ड अपडेट हुआ।',
      savedSchemesTitle: 'सहेजी योजनाएँ',
      savedSchemesSubtitle: 'आपकी योजनाओं की सूची। आधिकारिक पोर्टल पर वर्तमान नियम अवश्य जाँचें।',
      noSaved: 'अभी कोई योजना सहेजी नहीं गई',
      noSavedText: 'योजनाएँ देखें और बुकमार्क बटन से अपनी सूची बनाएँ।',
      memberSince: 'सदस्यता',
      aboutTitle: 'SchemeSeeker के बारे में',
      aboutSubtitle: 'केंद्र और पश्चिम बंगाल की सरकारी योजनाओं के लिए स्वतंत्र, स्रोत-लिंक गाइड।',
      privacyTitle: 'गोपनीयता',
      privacySubtitle: 'हम क्या एकत्र करते हैं, क्या नहीं, और पात्रता जाँच कैसे काम करती है।',
      disclaimerTitle: 'अस्वीकरण',
      disclaimerSubtitle: 'इस वेबसाइट की सीमाओं के बारे में महत्वपूर्ण जानकारी।',
      pageNotFound: 'पृष्ठ नहीं मिला',
      pageNotFoundText: 'आपका अनुरोधित पृष्ठ मौजूद नहीं है या स्थानांतरित हो गया है।',
      serverError: 'सर्वर त्रुटि',
      serverErrorText: 'यह पृष्ठ लोड करते समय कुछ गलत हो गया। कृपया फिर प्रयास करें।',
      goHome: 'होम पर जाएँ',
      searchNoResults: 'कोई मिलती योजना नहीं। दूसरा शब्द आज़माएँ।',
      searchHint: 'खोजने के लिए कम से कम 2 अक्षर लिखें।',
      loadingSchemes: 'योजनाएँ लोड हो रही हैं…',
      loadingDetails: 'योजना विवरण लोड हो रहा है…',
      verifiedSource: 'आधिकारिक स्रोत',
      readMore: 'और पढ़ें',
      collapse: 'छोटा करें',
      notProvided: 'जानकारी सत्यापित नहीं',
      yes: 'हाँ',
      no: 'नहीं',
      any: 'कोई भी',
      years: 'वर्ष',
      perYear: 'प्रति वर्ष',
      updateAvailable: 'अपडेट उपलब्ध'
    },
    bn: {
      appName: 'SchemeSeeker',
      brandTagline: 'সরকারি প্রকল্প খোঁজক',
      topbarNote: 'সরকারি সূত্রভিত্তিক তথ্য · সর্বশেষ পর্যালোচনা নভেম্বর ২০২৬',
      navHome: 'হোম',
      navBrowse: 'প্রকল্প দেখুন',
      navCheck: 'যোগ্যতা যাচাই',
      navAbout: 'পরিচিতি',
      signIn: 'সাইন ইন',
      register: 'অ্যাকাউন্ট তৈরি করুন',
      profile: 'প্রোফাইল',
      saved: 'সংরক্ষিত প্রকল্প',
      signOut: 'সাইন আউট',
      admin: 'প্রশাসন',
      search: 'খুঁজুন',
      searchPlaceholder: 'প্রকল্প, দপ্তর বা কীওয়ার্ড খুঁজুন',
      searchBtn: 'খুঁজুন',
      close: 'বন্ধ করুন',
      loading: 'লোড হচ্ছে…',
      error: 'কিছু একটা সমস্যা হয়েছে',
      tryAgain: 'আবার চেষ্টা করুন',
      viewAll: 'সব দেখুন',
      viewDetails: 'বিস্তারিত দেখুন',
      officialLink: 'সরকারি লিঙ্ক',
      save: 'সংরক্ষণ',
      savedLabel: 'সংরক্ষিত',
      share: 'শেয়ার',
      print: 'প্রিন্ট',
      applyNow: 'সরকারি পোর্টালে আবেদন করুন',
      back: 'ফিরে যান',
      home: 'হোম',
      language: 'ভাষা',
      menu: 'মেনু',
      skipToContent: 'মূল বিষয়বস্তুতে যান',
      heroEyebrow: 'কেন্দ্র ও পশ্চিমবঙ্গের প্রকল্প · নভেম্বর ২০২৬-এ হালনাগাদ',
      heroTitle: 'আপনি যে সরকারি প্রকল্পগুলির জন্য যোগ্য সেগুলি খুঁজুন',
      heroSubtitle: 'কয়েক মিনিটে যোগ্যতা যাচাই করুন, সুবিধা বুঝুন এবং সরাসরি সরকারি আবেদন পোর্টালে যান। আধার, ব্যাঙ্ক তথ্য বা পাসওয়ার্ড প্রয়োজন নেই।',
      heroSearchPlaceholder: 'প্রকল্পের নাম, দপ্তর বা কীওয়ার্ড খুঁজুন',
      heroSearchBtn: 'প্রকল্প খুঁজুন',
      heroQuickLabel: 'জনপ্রিয়:',
      heroTrustVerified: 'সরকারি সূত্রের রেকর্ড',
      heroTrustCentral: 'কেন্দ্রীয় প্রকল্প',
      heroTrustState: 'পশ্চিমবঙ্গ প্রকল্প',
      heroPanelTitle: 'আপনি কী পাবেন',
      heroPanelSubtitle: 'স্পষ্ট, সূত্র-সংযুক্ত ফলাফল',
      heroPanelItem1: 'শুধু মিল নয়, যোগ্যতার কারণ',
      heroPanelItem2: 'নথি ও আবেদনের ধাপ',
      heroPanelItem3: 'শুধুমাত্র সরকারি লিঙ্ক',
      heroPanelFoot: 'তথ্যমূলক যাচাই। চূড়ান্ত সিদ্ধান্ত দপ্তর নেয়।',
      statTotal: 'প্রকল্প রেকর্ড',
      statCentral: 'কেন্দ্রীয় প্রকল্প',
      statState: 'পশ্চিমবঙ্গ প্রকল্প',
      statCategories: 'বিভাগ',
      howKicker: 'কীভাবে কাজ করে',
      howTitle: 'স্পষ্ট উত্তরের তিনটি ধাপ',
      howSubtitle: 'যোগ্যতার জন্য যা প্রয়োজন শুধু তাই বলুন। আমরা প্রতিটি ফলাফলের কারণ ব্যাখ্যা করি এবং সরকারি সূত্রে সংযুক্ত করি।',
      step1Title: 'আপনার তথ্য দিন',
      step1Desc: 'রাজ্য, বয়স, লিঙ্গ, আয়, পেশা, শিক্ষা, সামাজিক শ্রেণি, এলাকা, প্রতিবন্ধকতা ও সুবিধাভোগীর অবস্থা।',
      step2Title: 'আপনার মিল দেখুন',
      step2Desc: 'যোগ্য, সম্ভাব্য যোগ্য ও অযোগ্য প্রকল্প, কারণ ও অনুপস্থিত তথ্যসহ।',
      step3Title: 'আত্মবিশ্বাসের সঙ্গে আবেদন করুন',
      step3Desc: 'সরকারি পোর্টালে আবেদনের আগে সুবিধা, নথি ও সরকারি প্রক্রিয়া দেখুন।',
      categoriesKicker: 'খুঁজুন',
      categoriesTitle: 'বিভাগ অনুযায়ী প্রকল্প',
      categoriesSubtitle: 'কৃষি, শিক্ষা, স্বাস্থ্য, আবাসন, ব্যবসা, নারী ও আরও অনেকের জন্য সহায়তা খুঁজুন।',
      popularKicker: 'জনপ্রিয়',
      popularTitle: 'যে প্রকল্পগুলি মানুষ খোঁজে',
      popularSubtitle: 'প্রায়শই দেখা কেন্দ্রীয় ও পশ্চিমবঙ্গের প্রকল্প, যাচাই করা সরকারি লিঙ্কসহ।',
      recentlyKicker: 'সাম্প্রতিক হালনাগাদ',
      recentlyTitle: 'সর্বশেষ যাচাই করা আপডেট',
      recentlySubtitle: 'সরকারি সূত্রের সঙ্গে যাচাই করা রেকর্ড। আবেদনের আগে বর্তমান নিয়ম সরকারি পোর্টালে নিশ্চিত করুন।',
      scopeKicker: 'কভারেজ',
      scopeTitle: 'কেন্দ্র ও পশ্চিমবঙ্গের প্রকল্প',
      scopeSubtitle: 'কেন্দ্রীয় প্রকল্প সারা ভারতে প্রযোজ্য। পশ্চিমবঙ্গের প্রকল্প রাজ্যের বাসিন্দাদের জন্য।',
      centralTitle: 'কেন্দ্র সরকার',
      centralDesc: 'ভারত সরকারের মন্ত্রকগুলির প্রকল্প, পশ্চিমবঙ্গসহ সব রাজ্যে উপলব্ধ।',
      stateTitle: 'পশ্চিমবঙ্গ সরকার',
      stateDesc: 'পশ্চিমবঙ্গ সরকারের দপ্তরগুলির প্রকল্প, রাজ্যের বাসিন্দাদের জন্য।',
      viewCentral: 'কেন্দ্রীয় প্রকল্প দেখুন',
      viewState: 'পশ্চিমবঙ্গ প্রকল্প দেখুন',
      applyKicker: 'আবেদনের আগে',
      applyTitle: 'সহজ আবেদনের জন্য ছোট চেকলিস্ট',
      applySubtitle: 'সরকারি অফিস ও ব্যাঙ্ক নথি যাচাই করে। মূল নথি প্রস্তুত রাখুন এবং শুধুমাত্র সরকারি পোর্টাল ব্যবহার করুন।',
      applyCheck1: 'প্রতিটি প্রকল্প পৃষ্ঠায় দেওয়া সরকারি পোর্টাল ব্যবহার করুন। বিনামূল্যে আবেদনের জন্য কোনো এজেন্টকে টাকা দেবেন না।',
      applyCheck2: 'প্রযোজ্য হলে পরিচয়, ঠিকানা, আয়, জাতি বা প্রতিবন্ধকতার শংসাপত্র প্রস্তুত রাখুন।',
      applyCheck3: 'আবেদনের আগে সরকারি সূত্রে বর্তমান সুবিধার পরিমাণ, সময়সীমা ও অবস্থা যাচাই করুন।',
      applyCheck4: 'আধার ও ব্যাঙ্ক তথ্য শুধুমাত্র সরকারি পোর্টালে দিন, এই ওয়েবসাইটে কখনও নয়।',
      applyCheck5: 'এই সাইটের যোগ্যতা তথ্যমূলক। চূড়ান্ত সিদ্ধান্ত বাস্তবায়নকারী দপ্তর নেয়।',
      applyCheck6: 'প্রকল্প বন্ধ বা প্রতিস্থাপিত হলে অবস্থা নোট এবং উত্তরসূরি প্রকল্প দেখুন।',
      ctaTitle: 'আপনার জন্য কী উপযুক্ত তা জানতে প্রস্তুত?',
      ctaText: 'প্রায় দুই মিনিট সময় লাগে। আপনি উত্তর বদলে যেকোনো সময় আবার যাচাই করতে পারেন।',
      ctaBtn: 'আমার যোগ্যতা যাচাই করুন',
      ctaBrowse: 'সব প্রকল্প দেখুন',
      resultsTitleBrowse: 'সরকারি প্রকল্প দেখুন',
      resultsSubtitleBrowse: 'বিভাগ, সুবিধাভোগী, অবস্থা ইত্যাদি অনুযায়ী কেন্দ্রীয় ও পশ্চিমবঙ্গের প্রকল্প খুঁজুন ও ফিল্টার করুন।',
      centralSchemesTitle: 'কেন্দ্রীয় সরকারি প্রকল্প',
      stateSchemesTitle: 'পশ্চিমবঙ্গ সরকারি প্রকল্প',
      searchResultsTitle: 'অনুসন্ধানের ফলাফল',
      searchResultsFor: '“{query}” এর ফলাফল',
      filters: 'ফিল্টার',
      filterScope: 'স্তর',
      filterState: 'রাজ্য',
      filterCategory: 'বিভাগ',
      filterBeneficiary: 'সুবিধাভোগী',
      filterStatus: 'প্রকল্পের অবস্থা',
      filterVerification: 'যাচাই',
      all: 'সব',
      central: 'কেন্দ্রীয়',
      state: 'পশ্চিমবঙ্গ',
      active: 'সক্রিয়',
      closed: 'বন্ধ',
      announced: 'ঘোষিত',
      replaced: 'প্রতিস্থাপিত',
      suspended: 'স্থগিত',
      discontinued: 'বন্ধ করা হয়েছে',
      verified: 'যাচাইকৃত',
      partiallyVerified: 'আংশিক যাচাইকৃত',
      unverified: 'অযাচাইকৃত',
      stale: 'পর্যালোচনা প্রয়োজন',
      sortBy: 'সাজান',
      sortRelevance: 'প্রাসঙ্গিকতা',
      sortUpdated: 'সাম্প্রতিক হালনাগাদ',
      sortName: 'বর্ণানুক্রমিক',
      resultsCount: '{count}টি প্রকল্প পাওয়া গেছে',
      noResults: 'এই ফিল্টারে কোনো প্রকল্প মেলেনি',
      noResultsText: 'আরও বিস্তৃত অনুসন্ধান করুন, একটি ফিল্টার সরান, বা সব প্রকল্প দেখুন।',
      clearFilters: 'ফিল্টার মুছুন',
      previous: 'আগের',
      next: 'পরের',
      pageOf: 'পৃষ্ঠা {page} / {pages}',
      eligibilityResultsTitle: 'আপনার যোগ্যতার ফলাফল',
      eligibilityResultsSubtitle: 'আপনার দেওয়া তথ্যের ভিত্তিতে। এটি অনুমোদন বা নিশ্চয়তা নয়।',
      eligible: 'যোগ্য',
      potentiallyEligible: 'সম্ভাব্য যোগ্য',
      notEligible: 'অযোগ্য',
      noEligibleMatches: 'কোনো প্রকল্প প্রকাশিত সব নিয়ম পূরণ করেনি',
      noEligibleMatchesText: 'সম্ভাব্য যোগ্য দল এবং এখনও প্রয়োজনীয় তথ্য দেখুন।',
      noPotentialMatches: 'অতিরিক্ত কোনো প্রকল্পের জন্য আর তথ্য দরকার নেই',
      noPotentialMatchesText: 'এই প্রোফাইলের জন্য প্রতিটি প্রকাশিত নিয়ম হয় মিলেছে বা প্রযোজ্য নয়।',
      noNotEligibleMatches: 'কোনো প্রকল্প বাদ পড়েনি',
      noNotEligibleMatchesText: 'এই প্রোফাইলের জন্য প্রতিটি প্রকল্প হয় মিলেছে বা আরও তথ্য প্রয়োজন।',
      reasons: 'কারণ',
      missingInfo: 'প্রয়োজনীয় তথ্য',
      benefits: 'সুবিধা',
      editDetails: 'আমার তথ্য সম্পাদনা করুন',
      eligibilityDisclaimer: 'এটি প্রকাশিত নিয়মের ভিত্তিতে তথ্যমূলক যোগ্যতা যাচাই। বাস্তবায়নকারী দপ্তর বা ব্যাঙ্ক নথি যাচাই করে চূড়ান্ত সিদ্ধান্ত নেয়। এই টুলের সঙ্গে আধার, ব্যাঙ্ক তথ্য বা পাসওয়ার্ড শেয়ার করবেন না।',
      profileSummary: 'আপনার প্রোফাইল',
      noEligibilityData: 'কোনো যোগ্যতার ফলাফল পাওয়া যায়নি',
      noEligibilityDataText: 'অনুগ্রহ করে আগে যোগ্যতা ফর্ম পূরণ করুন। প্রায় দুই মিনিট সময় লাগে।',
      startCheck: 'যোগ্যতা যাচাই শুরু করুন',
      browseAll: 'সব প্রকল্প দেখুন',
      formTitle: 'যোগ্যতা যাচাই',
      formSubtitle: 'কয়েকটি তথ্য দিন। আমরা শুধুমাত্র আপনার ব্রাউজার সেশনে প্রকাশিত প্রকল্পের নিয়মের সঙ্গে মেলাতে ব্যবহার করি।',
      formIntro: '* চিহ্নিত ঘরগুলি আবশ্যক। ঐচ্ছিক ঘরগুলি ফলাফলের নির্ভুলতা বাড়ায়।',
      stateLabel: 'রাজ্য',
      stateHelp: 'কেন্দ্রীয় প্রকল্প সব রাজ্যে উপলব্ধ। পশ্চিমবঙ্গের প্রকল্পের জন্য রাজ্যের বাসিন্দা হতে হবে।',
      ageLabel: 'বয়স',
      ageHelp: 'আপনার বর্তমান বয়স বছরে।',
      genderLabel: 'লিঙ্গ',
      selectGender: 'লিঙ্গ নির্বাচন করুন',
      male: 'পুরুষ',
      female: 'মহিলা',
      other: 'অন্য',
      incomeLabel: 'বার্ষিক পারিবারিক আয় (₹)',
      incomeHelp: 'আপনার পরিবারের মোট বার্ষিক আয়। না জানলে খালি রাখুন।',
      occupationLabel: 'পেশা',
      selectOccupation: 'পেশা নির্বাচন করুন',
      educationLabel: 'শিক্ষার স্তর',
      selectEducation: 'শিক্ষার স্তর নির্বাচন করুন',
      casteLabel: 'সামাজিক শ্রেণি',
      selectCaste: 'সামাজিক শ্রেণি নির্বাচন করুন',
      areaLabel: 'বসবাসের এলাকা',
      rural: 'গ্রামীণ',
      urban: 'শহুরে',
      disabilityLabel: 'প্রতিবন্ধকতার অবস্থা',
      disabilityHelp: 'শুধুমাত্র তখনই হ্যাঁ নির্বাচন করুন যখন আপনার প্রতিবন্ধকতার শংসাপত্র বা স্বীকৃত প্রতিবন্ধকতা আছে।',
      beneficiaryLabel: 'সুবিধাভোগীর অবস্থা',
      beneficiaryHelp: 'ঐচ্ছিক। কৃষক, শিক্ষার্থী, শ্রমিক, প্রবীণ ও অন্যদের জন্য প্রকল্প তুলে ধরতে সাহায্য করে।',
      submitCheck: 'আমার যোগ্যতা যাচাই করুন',
      reset: 'রিসেট',
      formPrivacyTitle: 'আপনার গোপনীয়তা',
      formPrivacyText: 'আমরা আধার, ব্যাঙ্ক অ্যাকাউন্ট, কার্ড বা পাসওয়ার্ড চাই না। উত্তরগুলি শুধু এই যোগ্যতা যাচাইয়ের জন্য ব্যবহৃত হয় এবং প্রকাশ্য প্রোফাইল হিসেবে সংরক্ষিত হয় না।',
      formWhyTitle: 'কেন জিজ্ঞাসা করি',
      formWhyText: 'প্রতিটি ঘর বয়স, আয়, লিঙ্গ, শিক্ষা, সামাজিক শ্রেণি, এলাকা বা প্রতিবন্ধকতার মতো প্রকাশিত যোগ্যতার নিয়মের সঙ্গে যুক্ত।',
      formTipTitle: 'পরামর্শ',
      formTip1: 'বয়সসীমাযুক্ত প্রকল্পের জন্য সঠিক বয়স দিন।',
      formTip2: 'আপনি যদি এখন পড়াশোনা করেন তবে “শিক্ষার্থী” নির্বাচন করুন।',
      formTip3: 'বৈধ শংসাপত্র থাকলে তবেই সামাজিক শ্রেণি নির্বাচন করুন।',
      formTip4: 'আয় না জানলে খালি রাখুন; ফলাফল দেখাবে কী তথ্য অনুপস্থিত।',
      requiredNote: 'আবশ্যক ঘর',
      preferNotSay: 'বলতে চাই না',
      formSectionLocation: 'স্থান ও পরিচয়',
      formSectionPersonal: 'ব্যক্তিগত তথ্য',
      formSectionSocio: 'কাজ, শিক্ষা ও সম্প্রদায়',
      invalidAge: '০ থেকে ১২০-এর মধ্যে বয়স দিন।',
      invalidIncome: 'বৈধ আয়ের পরিমাণ দিন বা খালি রাখুন।',
      requiredField: 'এই ঘরটি আবশ্যক।',
      formError: 'যোগ্যতা যাচাই করা যায়নি। আবার চেষ্টা করুন।',
      checking: 'যাচাই হচ্ছে…',
      formSideTitle: 'এরপর কী হবে',
      formSideText: 'আপনি তিনটি দল দেখবেন: যোগ্য, সম্ভাব্য যোগ্য ও অযোগ্য। প্রতিটি কার্ড কারণ ব্যাখ্যা করবে এবং সরকারি সূত্রে সংযুক্ত করবে।',
      detailEligibility: 'যোগ্যতা',
      detailBenefits: 'সুবিধা',
      detailDocuments: 'প্রয়োজনীয় নথি',
      detailApply: 'কীভাবে আবেদন করবেন',
      detailOfficial: 'সরকারি লিঙ্ক',
      detailStatus: 'অবস্থা ও যাচাই',
      detailFaqs: 'সচরাচর জিজ্ঞাসা',
      detailRelated: 'সম্পর্কিত প্রকল্প',
      detailDisclaimer: 'SchemeSeeker একটি স্বাধীন তথ্য টুল, সরকারি ওয়েবসাইট নয়। আবেদনের আগে প্রতিটি তথ্য সরকারি পোর্টালে যাচাই করুন।',
      detailLastVerified: 'সর্বশেষ যাচাই',
      detailNextReview: 'পরবর্তী পর্যালোচনা',
      detailSource: 'সরকারি সূত্র',
      detailApplication: 'আবেদন পোর্টাল',
      detailDepartment: 'দপ্তর',
      detailCategory: 'বিভাগ',
      detailScope: 'স্তর',
      detailState: 'রাজ্য',
      detailBeneficiaries: 'সুবিধাভোগী',
      detailBenefitFrequency: 'সুবিধার সময়সূচি',
      detailBenefitDuration: 'মেয়াদ',
      detailDeadline: 'সময়সীমা',
      detailLaunched: 'শুরু',
      detailDataVersion: 'রেকর্ড সংস্করণ',
      detailVerification: 'যাচাই',
      detailStatusNotes: 'অবস্থা নোট',
      detailVerificationNotes: 'যাচাই নোট',
      detailEligibilitySummary: 'কে আবেদন করতে পারেন',
      detailRules: 'অতিরিক্ত শর্ত',
      detailAge: 'বয়স',
      detailIncome: 'আয়সীমা',
      detailGender: 'লিঙ্গ',
      detailEducation: 'শিক্ষা',
      detailOccupation: 'পেশা',
      detailCaste: 'সামাজিক শ্রেণি',
      detailArea: 'বসবাস',
      detailDisability: 'প্রতিবন্ধকতা',
      detailNoDocuments: 'নথির তালিকা যাচাই করা হয়নি। সরকারি সূত্র দেখুন।',
      detailOnline: 'অনলাইন প্রক্রিয়া',
      detailOffline: 'অফলাইন প্রক্রিয়া',
      detailSelection: 'নির্বাচন প্রক্রিয়া',
      detailOfficialSource: 'সূত্র যাচাই করা হয়েছে',
      detailApplyOfficial: 'সরকারি পোর্টাল খুলুন',
      detailNotVerified: 'তথ্য যাচাই করা হয়নি',
      detailVerifiedOn: 'যাচাই করা হয়েছে',
      detailPartiallyVerified: 'এই রেকর্ড আংশিক যাচাইকৃত। দপ্তরের সঙ্গে সর্বশেষ নিয়ম নিশ্চিত করুন।',
      detailUnverified: 'এই রেকর্ড যাচাই করা হয়নি। তথ্য সতর্কতার সঙ্গে নিন।',
      detailStale: 'এই রেকর্ডের পর্যালোচনা প্রয়োজন। দপ্তরের সঙ্গে সর্বশেষ নিয়ম নিশ্চিত করুন।',
      detailShareCopied: 'লিঙ্ক ক্লিপবোর্ডে কপি হয়েছে।',
      detailPrint: 'এই পৃষ্ঠা প্রিন্ট করুন',
      detailSaveLogin: 'প্রকল্প সংরক্ষণ করতে সাইন ইন করুন।',
      detailSaved: 'প্রকল্প সংরক্ষিত হয়েছে।',
      detailRemoved: 'প্রকল্প সংরক্ষিত তালিকা থেকে সরানো হয়েছে।',
      footerAbout: 'SchemeSeeker নাগরিকদের কেন্দ্র ও পশ্চিমবঙ্গের সরকারি প্রকল্প খুঁজতে, যোগ্যতা বুঝতে এবং সরকারি আবেদন পোর্টালে পৌঁছাতে সাহায্য করে।',
      footerExplore: 'খুঁজুন',
      footerCitizens: 'নাগরিকদের জন্য',
      footerOfficial: 'সরকারি উৎস',
      footerDisclaimer: 'স্বাধীন তথ্য টুল। ভারত সরকার বা পশ্চিমবঙ্গ সরকারের সরকারি ওয়েবসাইট নয়। সর্বদা সরকারি পোর্টালে তথ্য যাচাই করুন।',
      footerCopyright: '© {year} SchemeSeeker. তথ্য সরকারি সূত্র থেকে সংকলিত।',
      footerPrivacy: 'গোপনীয়তা',
      footerTerms: 'শর্তাবলি',
      footerDisclaimerLink: 'দাবিত্যাগ',
      footerAboutLink: 'পরিচিতি',
      loginTitle: 'ফিরে আসায় স্বাগতম',
      loginSubtitle: 'প্রকল্প সংরক্ষণ করতে এবং আপনার তালিকা এক জায়গায় রাখতে সাইন ইন করুন।',
      email: 'ইমেল ঠিকানা',
      password: 'পাসওয়ার্ড',
      confirmPassword: 'পাসওয়ার্ড নিশ্চিত করুন',
      name: 'পূর্ণ নাম',
      loginBtn: 'সাইন ইন',
      registerTitle: 'আপনার অ্যাকাউন্ট তৈরি করুন',
      registerSubtitle: 'প্রকল্প সংরক্ষণ করুন এবং পরে আপনার তালিকায় ফিরে আসুন।',
      registerBtn: 'অ্যাকাউন্ট তৈরি করুন',
      noAccount: 'নতুন?',
      haveAccount: 'ইতিমধ্যে অ্যাকাউন্ট আছে?',
      optionalProfile: 'ঐচ্ছিক প্রোফাইল তথ্য',
      optionalProfileHelp: 'এই তথ্যগুলি ঐচ্ছিক এবং ভবিষ্যতের যোগ্যতা যাচাই আগে থেকে পূরণ করতে সাহায্য করে।',
      district: 'জেলা',
      accountCreated: 'অ্যাকাউন্ট তৈরি হয়েছে। স্বাগতম!',
      loginError: 'সাইন-ইন ব্যর্থ। ইমেল ও পাসওয়ার্ড যাচাই করুন।',
      registerError: 'অ্যাকাউন্ট তৈরি করা যায়নি।',
      passwordMismatch: 'পাসওয়ার্ড মিলছে না।',
      passwordMin: 'কমপক্ষে ৮টি অক্ষর ব্যবহার করুন।',
      showPassword: 'পাসওয়ার্ড দেখান',
      hidePassword: 'পাসওয়ার্ড লুকান',
      backHome: 'হোমে ফিরুন',
      secureNote: 'আপনার পাসওয়ার্ড হ্যাশ করা হয়। আমরা আধার বা ব্যাঙ্ক তথ্য সংরক্ষণ করি না।',
      authAsideTitle: 'আপনার জন্য গুরুত্বপূর্ণ প্রকল্প সংরক্ষণ করুন',
      authAsideText: 'বিনামূল্যে অ্যাকাউন্ট প্রকল্প সংরক্ষণ ও পরে দেখার সুবিধা দেয়। যোগ্যতা যাচাই অ্যাকাউন্ট ছাড়াও উপলব্ধ।',
      authAsideItem1: 'প্রকল্প আপনার তালিকায় সংরক্ষণ করুন',
      authAsideItem2: 'পরে সরকারি লিঙ্কে ফিরে আসুন',
      authAsideItem3: 'আধার বা ব্যাঙ্ক তথ্য প্রয়োজন নেই',
      profileTitle: 'আপনার প্রোফাইল',
      profileSubtitle: 'আপনার অ্যাকাউন্ট ও ভবিষ্যতের যাচাইয়ের তথ্য পরিচালনা করুন।',
      personalDetails: 'ব্যক্তিগত তথ্য',
      accountSecurity: 'অ্যাকাউন্ট নিরাপত্তা',
      currentPassword: 'বর্তমান পাসওয়ার্ড',
      newPassword: 'নতুন পাসওয়ার্ড',
      updateProfile: 'প্রোফাইল হালনাগাদ করুন',
      updatePassword: 'পাসওয়ার্ড হালনাগাদ করুন',
      profileUpdated: 'প্রোফাইল হালনাগাদ হয়েছে।',
      passwordUpdated: 'পাসওয়ার্ড হালনাগাদ হয়েছে।',
      savedSchemesTitle: 'সংরক্ষিত প্রকল্প',
      savedSchemesSubtitle: 'আপনার প্রকল্পের তালিকা। সরকারি পোর্টালে বর্তমান নিয়ম অবশ্যই যাচাই করুন।',
      noSaved: 'এখনও কোনো প্রকল্প সংরক্ষিত নেই',
      noSavedText: 'প্রকল্প দেখুন এবং বুকমার্ক বোতাম দিয়ে আপনার তালিকা তৈরি করুন।',
      memberSince: 'সদস্য হয়েছেন',
      aboutTitle: 'SchemeSeeker সম্পর্কে',
      aboutSubtitle: 'কেন্দ্র ও পশ্চিমবঙ্গের সরকারি প্রকল্পের জন্য একটি স্বাধীন, সূত্র-সংযুক্ত গাইড।',
      privacyTitle: 'গোপনীয়তা',
      privacySubtitle: 'আমরা কী সংগ্রহ করি, কী করি না, এবং যোগ্যতা যাচাই কীভাবে কাজ করে।',
      disclaimerTitle: 'দাবিত্যাগ',
      disclaimerSubtitle: 'এই ওয়েবসাইটের সীমাবদ্ধতা সম্পর্কে গুরুত্বপূর্ণ তথ্য।',
      pageNotFound: 'পৃষ্ঠা পাওয়া যায়নি',
      pageNotFoundText: 'আপনার অনুরোধ করা পৃষ্ঠাটি নেই বা সরানো হয়েছে।',
      serverError: 'সার্ভার ত্রুটি',
      serverErrorText: 'এই পৃষ্ঠা লোড করার সময় কিছু সমস্যা হয়েছে। আবার চেষ্টা করুন।',
      goHome: 'হোমে যান',
      searchNoResults: 'কোনো মিল পাওয়া যায়নি। অন্য শব্দ চেষ্টা করুন।',
      searchHint: 'খুঁজতে কমপক্ষে ২টি অক্ষর লিখুন।',
      loadingSchemes: 'প্রকল্প লোড হচ্ছে…',
      loadingDetails: 'প্রকল্পের বিবরণ লোড হচ্ছে…',
      verifiedSource: 'সরকারি সূত্র',
      readMore: 'আরও পড়ুন',
      collapse: 'সংকুচিত করুন',
      notProvided: 'তথ্য যাচাই করা হয়নি',
      yes: 'হ্যাঁ',
      no: 'না',
      any: 'যেকোনো',
      years: 'বছর',
      perYear: 'প্রতি বছর',
      updateAvailable: 'হালনাগাদ উপলব্ধ'
    }
  };

  const stateNames = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
  ];

  const occupationLabels = {
    farmer: { en: 'Farmer / agriculture', hi: 'किसान / कृषि', bn: 'কৃষক / কৃষি' },
    student: { en: 'Student', hi: 'छात्र', bn: 'শিক্ষার্থী' },
    unemployed: { en: 'Unemployed', hi: 'बेरोज़गार', bn: 'বেকার' },
    salaried: { en: 'Salaried employee', hi: 'वेतनभोगी कर्मचारी', bn: 'বেতনভোগী কর্মী' },
    self_employed: { en: 'Self-employed / business', hi: 'स्व-रोज़गार / व्यवसाय', bn: 'স্বনির্ভর / ব্যবসা' },
    daily_wage: { en: 'Daily-wage worker', hi: 'दैनिक वेतन श्रमिक', bn: 'দৈনিক মজুরি শ্রমিক' },
    homemaker: { en: 'Homemaker', hi: 'गृहिणी', bn: 'গৃহিণী' },
    retired: { en: 'Retired / pensioner', hi: 'सेवानिवृत्त / पेंशनभोगी', bn: 'অবসরপ্রাপ্ত / পেনশনভোগী' },
    artisan: { en: 'Artisan / craftsperson', hi: 'कारीगर / शिल्पकार', bn: 'কারিগর / শিল্পী' },
    entrepreneur: { en: 'Entrepreneur', hi: 'उद्यमी', bn: 'উদ্যোক্তা' },
    unorganised_worker: { en: 'Unorganised-sector worker', hi: 'असंगठित क्षेत्र का श्रमिक', bn: 'অসংগঠিত ক্ষেত্রের শ্রমিক' },
    other: { en: 'Other', hi: 'अन्य', bn: 'অন্য' }
  };

  const educationLabels = {
    none: { en: 'No formal education', hi: 'औपचारिक शिक्षा नहीं', bn: 'প্রাতিষ্ঠানিক শিক্ষা নেই' },
    class_5: { en: 'Class 5 or below', hi: 'कक्षा 5 या नीचे', bn: 'পঞ্চম শ্রেণি বা নিচে' },
    class_8: { en: 'Class 8 pass', hi: 'कक्षा 8 उत्तीर्ण', bn: 'অষ্টম শ্রেণি উত্তীর্ণ' },
    class_10: { en: 'Class 10 / Madhyamik', hi: 'कक्षा 10 / माध्यमिक', bn: 'দশম শ্রেণি / মাধ্যমিক' },
    class_12: { en: 'Class 12 / Higher secondary', hi: 'कक्षा 12 / उच्च माध्यमिक', bn: 'দ্বাদশ শ্রেণি / উচ্চ মাধ্যমিক' },
    graduate: { en: 'Graduate', hi: 'स्नातक', bn: 'স্নাতক' },
    post_graduate: { en: 'Postgraduate or above', hi: 'स्नातकोत्तर या उच्चतर', bn: 'স্নাতকোত্তর বা তার বেশি' }
  };

  const casteLabels = {
    general: { en: 'General', hi: 'सामान्य', bn: 'সাধারণ' },
    sc: { en: 'Scheduled Caste (SC)', hi: 'अनुसूचित जाति (SC)', bn: 'তফসিলি জাতি (SC)' },
    st: { en: 'Scheduled Tribe (ST)', hi: 'अनुसूचित जनजाति (ST)', bn: 'তফসিলি উপজাতি (ST)' },
    obc: { en: 'Other Backward Class (OBC)', hi: 'अन्य पिछड़ा वर्ग (OBC)', bn: 'অন্যান্য অনগ্রসর শ্রেণি (OBC)' },
    ews: { en: 'Economically Weaker Section (EWS)', hi: 'आर्थिक रूप से कमजोर वर्ग (EWS)', bn: 'অর্থনৈতিকভাবে দুর্বল শ্রেণি (EWS)' },
    minority: { en: 'Minority community', hi: 'अल्पसंख्यक समुदाय', bn: 'সংখ্যালঘু সম্প্রদায়' }
  };

  const beneficiaryOptions = [
    ['', 'None / prefer not to say', 'कोई नहीं / नहीं बताना', 'কোনোটি নয় / বলতে চাই না'],
    ['farmer', 'Farmer', 'किसान', 'কৃষক'],
    ['student', 'Student', 'छात्र', 'শিক্ষার্থী'],
    ['unemployed_youth', 'Unemployed youth', 'बेरोज़गार युवा', 'বেকার যুবক'],
    ['senior_citizen', 'Senior citizen', 'वरिष्ठ नागरिक', 'প্রবীণ নাগরিক'],
    ['widow', 'Widow', 'विधवा', 'বিধবা'],
    ['person_with_disability', 'Person with disability', 'दिव्यांग व्यक्ति', 'প্রতিবন্ধী ব্যক্তি'],
    ['ration_card_holder', 'Ration card holder', 'राशन कार्ड धारक', 'রেশন কার্ডধারী'],
    ['bpl_family', 'BPL household', 'बीपीएल परिवार', 'বিপিএল পরিবার'],
    ['shg_member', 'Self-help group member', 'स्वयं सहायता समूह सदस्य', 'স্বনির্ভর গোষ্ঠীর সদস্য'],
    ['artisan', 'Artisan / craftsperson', 'कारीगर', 'কারিগর'],
    ['micro_entrepreneur', 'Micro-entrepreneur', 'सूक्ष्म उद्यमी', 'ক্ষুদ্র উদ্যোক্তা'],
    ['pregnant_woman', 'Pregnant or lactating woman', 'गर्भवती या स्तनपान कराने वाली महिला', 'গর্ভবতী বা স্তন্যদানকারী মহিলা'],
    ['girl_child', 'Girl child', 'बालिका', 'কন্যাশিশু'],
    ['unorganised_worker', 'Unorganised worker', 'असंगठित श्रमिक', 'অসংগঠিত শ্রমিক'],
    ['other', 'Other', 'अन्य', 'অন্য']
  ];

  let currentLang = 'en';
  let session = { loggedIn: false };
  let savedIds = new Set();
  let savedLoaded = false;

  function normaliseLang(value) {
    return ['en', 'hi', 'bn'].includes(value) ? value : 'en';
  }

  function getLang() {
    return currentLang;
  }

  function t(key, replacements) {
    const dictionary = translations[currentLang] || translations.en;
    let value = dictionary[key] ?? translations.en[key] ?? key;
    if (replacements) {
      for (const [name, replacement] of Object.entries(replacements)) {
        value = value.split(`{${name}}`).join(String(replacement));
      }
    }
    return value;
  }

  function applyTranslations(root) {
    const scope = root || document;
    scope.querySelectorAll('[data-i18n]').forEach((element) => {
      const key = element.getAttribute('data-i18n');
      if (!key) return;
      const value = t(key).split('{year}').join(String(new Date().getFullYear()));
      if (element.dataset.i18nHtml === 'true') element.innerHTML = value;
      else element.textContent = value;
    });
    scope.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
      element.setAttribute('placeholder', t(element.getAttribute('data-i18n-placeholder')));
    });
    scope.querySelectorAll('[data-i18n-aria-label]').forEach((element) => {
      element.setAttribute('aria-label', t(element.getAttribute('data-i18n-aria-label')));
    });
    scope.querySelectorAll('[data-i18n-title]').forEach((element) => {
      element.setAttribute('title', t(element.getAttribute('data-i18n-title')));
    });
    document.documentElement.setAttribute('lang', currentLang);
    document.querySelectorAll('.lang-btn').forEach((button) => {
      const active = button.dataset.lang === currentLang;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function setLanguage(language, dispatch = true) {
    currentLang = normaliseLang(language);
    try { localStorage.setItem(LANG_KEY, currentLang); } catch (_) { /* private mode */ }
    applyTranslations();
    if (dispatch) {
      window.dispatchEvent(new CustomEvent('ss:language', { detail: { language: currentLang } }));
    }
  }

  function initLanguage() {
    let stored = null;
    try { stored = localStorage.getItem(LANG_KEY); } catch (_) { /* ignore */ }
    const browser = (navigator.language || 'en').slice(0, 2);
    // ?lang=hi|bn makes a translated page shareable and testable.
    let requested = null;
    try { requested = new URLSearchParams(window.location.search).get('lang'); } catch (_) { /* ignore */ }
    currentLang = normaliseLang(requested || stored || (['hi', 'bn'].includes(browser) ? browser : 'en'));
    applyTranslations();
    document.addEventListener('click', (event) => {
      const button = event.target.closest('.lang-btn');
      if (!button) return;
      setLanguage(button.dataset.lang);
    });
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function stripTags(value) {
    return String(value || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function truncate(value, length) {
    const text = stripTags(value);
    if (!text) return '';
    return text.length > length ? `${text.slice(0, length - 1).trim()}…` : text;
  }

  function formatNumber(value) {
    const number = Number(value || 0);
    return new Intl.NumberFormat(currentLang === 'bn' ? 'bn-IN' : currentLang === 'hi' ? 'hi-IN' : 'en-IN').format(number);
  }

  function formatCurrency(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return '';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(number);
  }

  function formatDate(value, options) {
    if (!value) return t('notProvided');
    const raw = String(value);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(raw)
      ? new Date(`${raw}T00:00:00`)
      : new Date(raw.replace(' ', 'T'));
    if (Number.isNaN(date.getTime())) return raw;
    const locale = currentLang === 'bn' ? 'bn-IN' : currentLang === 'hi' ? 'hi-IN' : 'en-IN';
    return new Intl.DateTimeFormat(locale, options || { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
  }

  function titleCase(value) {
    return String(value || '').replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  function getQueryParam(name, fallback) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name) ?? fallback;
  }

  function setQueryParams(updates, replace = true) {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(updates)) {
      if (value == null || value === '') url.searchParams.delete(key);
      else url.searchParams.set(key, String(value));
    }
    const method = replace ? 'replaceState' : 'pushState';
    window.history[method]({}, '', url.toString());
  }

  function debounce(fn, wait) {
    let timer = null;
    return function debounced(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  async function api(path, options) {
    const config = Object.assign({ headers: {} }, options || {});
    if (config.body && typeof config.body !== 'string') {
      config.headers['Content-Type'] = 'application/json';
      config.body = JSON.stringify(config.body);
    }
    config.headers.Accept = 'application/json';
    const response = await fetch(path.startsWith('http') ? path : `${API}${path}`, config);
    let payload = null;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) payload = await response.json();
    else payload = { success: response.ok, message: await response.text() };
    if (!response.ok) {
      const error = new Error(payload && payload.message ? payload.message : `Request failed (${response.status})`);
      error.status = response.status;
      error.payload = payload;
      throw error;
    }
    return payload;
  }

  function showToast(message, type = 'success', duration = 3600) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      container.setAttribute('role', 'status');
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast-item ${type}`;
    const icon = type === 'error' ? 'bi-exclamation-octagon-fill' : type === 'info' ? 'bi-info-circle-fill' : 'bi-check-circle-fill';
    toast.innerHTML = `<i class="bi ${icon}"></i><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      setTimeout(() => toast.remove(), 220);
    }, duration);
  }

  function schemeName(scheme) {
    if (!scheme) return '';
    if (currentLang === 'hi' && scheme.name_hi) return scheme.name_hi;
    if (currentLang === 'bn' && scheme.name_bn) return scheme.name_bn;
    return scheme.name;
  }

  function schemeDescription(scheme) {
    if (!scheme) return '';
    if (currentLang === 'hi' && scheme.description_hi) return scheme.description_hi;
    if (currentLang === 'bn' && scheme.description_bn) return scheme.description_bn;
    return scheme.description || '';
  }

  function schemeDepartment(scheme) {
    if (!scheme) return '';
    if (currentLang === 'hi' && scheme.department_hi) return scheme.department_hi;
    if (currentLang === 'bn' && scheme.department_bn) return scheme.department_bn;
    return scheme.department || '';
  }

  function categoryName(category) {
    if (!category) return '';
    if (currentLang === 'hi' && category.name_hi) return category.name_hi;
    if (currentLang === 'bn' && category.name_bn) return category.name_bn;
    return category.name || '';
  }

  function scopeBadge(scope) {
    const isCentral = scope === 'central';
    return `<span class="badge-soft ${isCentral ? 'badge-central' : 'badge-state'}"><i class="bi ${isCentral ? 'bi-building' : 'bi-geo-alt'}"></i>${isCentral ? t('central') : t('state')}</span>`;
  }

  function statusBadge(status) {
    const map = {
      active: 'badge-active', closed: 'badge-closed', announced: 'badge-announced',
      replaced: 'badge-replaced', suspended: 'badge-suspended', discontinued: 'badge-discontinued'
    };
    const key = map[status] || 'badge-neutral';
    const labels = {
      active: t('active'), closed: t('closed'), announced: t('announced'),
      replaced: t('replaced'), suspended: t('suspended'), discontinued: t('discontinued')
    };
    return `<span class="badge-soft ${key}">${escapeHtml(labels[status] || titleCase(status))}</span>`;
  }

  function verificationBadge(status) {
    const map = {
      verified: ['badge-verified', 'bi-patch-check-fill', t('verified')],
      partially_verified: ['badge-partial', 'bi-exclamation-diamond-fill', t('partiallyVerified')],
      unverified: ['badge-unverified', 'bi-question-circle-fill', t('unverified')],
      stale: ['badge-stale', 'bi-clock-history', t('stale')]
    };
    const [className, icon, label] = map[status] || map.unverified;
    return `<span class="badge-soft ${className}"><i class="bi ${icon}"></i>${escapeHtml(label)}</span>`;
  }

  function categoryIcon(icon) {
    const allowed = /^bi-[a-z0-9-]+$/i;
    return icon && allowed.test(icon) ? icon : 'bi-grid';
  }

  function isSaved(schemeId) {
    return savedIds.has(Number(schemeId));
  }

  function schemeCard(scheme, options = {}) {
    const name = escapeHtml(schemeName(scheme));
    const description = escapeHtml(truncate(schemeDescription(scheme), options.descriptionLength || 150));
    const department = escapeHtml(truncate(schemeDepartment(scheme), 90));
    const benefit = escapeHtml(truncate(scheme.benefits_summary || scheme.eligibility_summary || '', options.benefitLength || 110));
    const category = escapeHtml(categoryName({ name: scheme.category_name, name_hi: scheme.category_name_hi, name_bn: scheme.category_name_bn }) || scheme.category_name || '');
    const url = `/scheme/${encodeURIComponent(scheme.slug)}`;
    const saved = isSaved(scheme.id);
    const saveButton = options.showSave === false ? '' : `
      <button class="scheme-save ${saved ? 'is-saved' : ''}" type="button"
        data-save-scheme="${Number(scheme.id)}" data-save-name="${name}"
        aria-label="${saved ? t('savedLabel') : t('save')}: ${name}" aria-pressed="${saved}">
        <i class="bi ${saved ? 'bi-bookmark-fill' : 'bi-bookmark'}"></i>
      </button>`;
    return `
      <article class="scheme-card">
        <div class="scheme-card-top">
          <div class="scheme-badges">
            ${scopeBadge(scheme.scope)}
            ${statusBadge(scheme.scheme_status)}
            ${verificationBadge(scheme.verification_status)}
          </div>
          ${saveButton}
        </div>
        <h3><a href="${url}">${name}</a></h3>
        <div class="scheme-dept"><i class="bi bi-bank2 me-1"></i>${department}</div>
        <p class="scheme-desc">${description}</p>
        ${benefit ? `<div class="scheme-benefit"><i class="bi bi-stars"></i><span>${benefit}</span></div>` : ''}
        <div class="scheme-card-foot">
          <span class="foot-meta"><i class="bi ${categoryIcon(scheme.category_icon)}"></i>${category}</span>
          <a class="foot-link" href="${url}">${t('viewDetails')} <i class="bi bi-arrow-right"></i></a>
        </div>
      </article>`;
  }

  function renderSchemeCards(container, schemes, options = {}) {
    if (!container) return;
    if (!schemes || !schemes.length) {
      container.innerHTML = '';
      return;
    }
    container.innerHTML = schemes.map((scheme) => schemeCard(scheme, options)).join('');
  }

  function loadingCards(container, count = 6) {
    if (!container) return;
    container.innerHTML = Array.from({ length: count }).map(() => `
      <div class="skeleton-card">
        <div class="skeleton skeleton-line w-40"></div>
        <div class="skeleton skeleton-line w-90" style="height:18px"></div>
        <div class="skeleton skeleton-line w-70"></div>
        <div class="skeleton skeleton-line w-90"></div>
        <div class="skeleton skeleton-block"></div>
      </div>`).join('');
  }

  async function loadSession() {
    try {
      session = await api('/session');
    } catch (_) {
      session = { loggedIn: false };
    }
    return session;
  }

  function authRedirectTarget() {
    return `${window.location.pathname}${window.location.search}`;
  }

  function renderAuthNav() {
    const container = document.getElementById('authNav');
    if (!container) return;
    if (session.loggedIn && session.isAdmin) {
      container.innerHTML = `
        <a class="auth-link" href="/admin/dashboard"><i class="bi bi-shield-lock"></i> ${t('admin')}</a>
        <button class="auth-link border-0 bg-transparent" type="button" data-auth-logout>${t('signOut')}</button>`;
      return;
    }
    if (session.loggedIn) {
      const initial = escapeHtml((session.userName || 'U').trim().charAt(0).toUpperCase());
      container.innerHTML = `
        <a class="auth-link" href="/saved"><i class="bi bi-bookmark"></i> ${t('saved')}</a>
        <a class="auth-link d-inline-flex align-items-center gap-2" href="/profile"><span class="auth-avatar">${initial}</span>${t('profile')}</a>
        <button class="auth-link border-0 bg-transparent" type="button" data-auth-logout>${t('signOut')}</button>`;
      return;
    }
    container.innerHTML = `
      <a class="auth-link" href="/login?redirect=${encodeURIComponent(authRedirectTarget())}">${t('signIn')}</a>
      <a class="btn btn-ss-primary btn-sm" href="/register">${t('register')}</a>`;
  }

  async function handleLogout() {
    try {
      await api('/users/logout', { method: 'POST' });
    } catch (_) { /* ignore */ }
    session = { loggedIn: false };
    savedIds = new Set();
    savedLoaded = false;
    window.location.href = '/';
  }

  async function loadSavedIds(force = false) {
    if (!session.loggedIn || session.isAdmin) return savedIds;
    if (savedLoaded && !force) return savedIds;
    try {
      const data = await api('/users/saved-schemes');
      savedIds = new Set((data.savedSchemes || []).map((scheme) => Number(scheme.id)));
      savedLoaded = true;
    } catch (_) {
      savedIds = new Set();
    }
    return savedIds;
  }

  async function toggleSave(button) {
    const id = Number(button.dataset.saveScheme);
    if (!Number.isInteger(id)) return;
    if (!session.loggedIn) {
      showToast(t('detailSaveLogin'), 'info');
      setTimeout(() => {
        window.location.href = `/login?redirect=${encodeURIComponent(authRedirectTarget())}`;
      }, 700);
      return;
    }
    if (session.isAdmin) {
      showToast('Sign in as a citizen to save schemes.', 'info');
      return;
    }
    const wasSaved = savedIds.has(id);
    button.disabled = true;
    try {
      if (wasSaved) {
        await api(`/users/save-scheme/${id}`, { method: 'DELETE' });
        savedIds.delete(id);
        button.classList.remove('is-saved');
        button.setAttribute('aria-pressed', 'false');
        button.innerHTML = '<i class="bi bi-bookmark"></i>';
        showToast(t('detailRemoved'), 'success');
      } else {
        await api('/users/save-scheme', { method: 'POST', body: { scheme_id: id } });
        savedIds.add(id);
        button.classList.add('is-saved');
        button.setAttribute('aria-pressed', 'true');
        button.innerHTML = '<i class="bi bi-bookmark-fill"></i>';
        showToast(t('detailSaved'), 'success');
      }
    } catch (error) {
      if (error.status === 401) {
        window.location.href = `/login?redirect=${encodeURIComponent(authRedirectTarget())}`;
        return;
      }
      showToast(error.message || t('error'), 'error');
    } finally {
      button.disabled = false;
    }
  }

  function initSaveButtons() {
    document.addEventListener('click', (event) => {
      const button = event.target.closest('[data-save-scheme]');
      if (!button) return;
      event.preventDefault();
      toggleSave(button);
    });
  }

  function shareUrl(url, title) {
    if (navigator.share) {
      navigator.share({ title, url }).catch(() => {});
      return;
    }
    navigator.clipboard.writeText(url).then(() => showToast(t('detailShareCopied'), 'success')).catch(() => {
      window.prompt('Copy this link:', url);
    });
  }

  function initShareButtons() {
    document.addEventListener('click', (event) => {
      const button = event.target.closest('[data-share-url]');
      if (!button) return;
      event.preventDefault();
      shareUrl(button.dataset.shareUrl, button.dataset.shareTitle || document.title);
    });
  }

  function initHeader() {
    const header = document.getElementById('siteHeader');
    if (header) {
      const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }
    const path = window.location.pathname;
    document.querySelectorAll('.site-header .nav-link').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href) return;
      const isHome = href === '/' && path === '/';
      const isBrowse = href.startsWith('/results') && path.startsWith('/results');
      const isCheck = href.startsWith('/form') && path.startsWith('/form');
      const isAbout = href.startsWith('/about') && path.startsWith('/about');
      link.classList.toggle('active', isHome || isBrowse || isCheck || isAbout);
    });
    document.addEventListener('click', (event) => {
      if (event.target.closest('[data-auth-logout]')) {
        event.preventDefault();
        handleLogout();
      }
    });
    loadSession().then(async () => {
      renderAuthNav();
      await loadSavedIds();
      document.querySelectorAll('[data-save-scheme]').forEach((button) => {
        const id = Number(button.dataset.saveScheme);
        if (savedIds.has(id)) {
          button.classList.add('is-saved');
          button.setAttribute('aria-pressed', 'true');
          button.innerHTML = '<i class="bi bi-bookmark-fill"></i>';
        }
      });
    });
    window.addEventListener('ss:language', () => {
      renderAuthNav();
      document.querySelectorAll('[data-save-scheme]').forEach((button) => {
        button.setAttribute('aria-label', `${savedIds.has(Number(button.dataset.saveScheme)) ? t('savedLabel') : t('save')}: ${button.dataset.saveName || ''}`);
      });
    });
  }

  function createSearchOverlay() {
    if (document.getElementById('globalSearchOverlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'globalSearchOverlay';
    overlay.className = 'search-overlay';
    overlay.hidden = true;
    overlay.innerHTML = `
      <div class="search-dialog" role="dialog" aria-modal="true" aria-labelledby="globalSearchTitle">
        <div class="search-dialog-head">
          <i class="bi bi-search" aria-hidden="true"></i>
          <label class="visually-hidden" id="globalSearchTitle" for="globalSearchInput">${t('searchPlaceholder')}</label>
          <input id="globalSearchInput" type="search" autocomplete="off" placeholder="${t('searchPlaceholder')}" aria-controls="globalSearchResults" aria-expanded="false">
          <button type="button" data-close-search>ESC</button>
        </div>
        <div class="search-results" id="globalSearchResults" role="listbox" aria-label="${t('search')}"></div>
        <div class="search-hint" id="globalSearchHint">${t('searchHint')}</div>
      </div>`;
    document.body.appendChild(overlay);

    const input = overlay.querySelector('#globalSearchInput');
    const results = overlay.querySelector('#globalSearchResults');
    const hint = overlay.querySelector('#globalSearchHint');
    let activeIndex = -1;
    let items = [];

    const close = () => {
      overlay.hidden = true;
      document.body.style.overflow = '';
      input.value = '';
      results.innerHTML = '';
      hint.textContent = t('searchHint');
      hint.style.display = '';
    };
    const open = () => {
      overlay.hidden = false;
      document.body.style.overflow = 'hidden';
      setTimeout(() => input.focus(), 30);
    };
    const render = (suggestions) => {
      items = suggestions;
      activeIndex = -1;
      if (!suggestions.length) {
        results.innerHTML = '';
        hint.textContent = t('searchNoResults');
        hint.style.display = '';
        input.setAttribute('aria-expanded', 'false');
        return;
      }
      hint.style.display = 'none';
      results.innerHTML = suggestions.map((scheme, index) => `
        <a class="search-result" role="option" id="global-sr-${index}" href="/scheme/${encodeURIComponent(scheme.slug)}" data-index="${index}">
          <span class="sr-icon"><i class="bi bi-file-earmark-text"></i></span>
          <span class="sr-copy">
            <strong>${escapeHtml(scheme.name)}</strong>
            <span>${escapeHtml(scheme.category_name || '')} · ${scheme.scope === 'central' ? t('central') : t('state')}</span>
          </span>
        </a>`).join('');
      input.setAttribute('aria-expanded', 'true');
    };
    const search = debounce(async () => {
      const query = input.value.trim();
      if (query.length < 2) {
        results.innerHTML = '';
        hint.textContent = t('searchHint');
        hint.style.display = '';
        input.setAttribute('aria-expanded', 'false');
        return;
      }
      try {
        const data = await api(`/schemes/suggest?q=${encodeURIComponent(query)}`);
        render(data.suggestions || []);
      } catch (_) {
        hint.textContent = t('error');
      }
    }, 200);

    input.addEventListener('input', search);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') { close(); return; }
      if (!items.length) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        activeIndex = event.key === 'ArrowDown'
          ? (activeIndex + 1) % items.length
          : (activeIndex - 1 + items.length) % items.length;
        results.querySelectorAll('.search-result').forEach((element, index) => {
          element.classList.toggle('active', index === activeIndex);
          element.setAttribute('aria-selected', String(index === activeIndex));
        });
        const active = results.querySelector(`[data-index="${activeIndex}"]`);
        if (active) {
          input.setAttribute('aria-activedescendant', active.id);
          active.scrollIntoView({ block: 'nearest' });
        }
      } else if (event.key === 'Enter') {
        if (activeIndex >= 0 && items[activeIndex]) {
          event.preventDefault();
          window.location.href = `/scheme/${encodeURIComponent(items[activeIndex].slug)}`;
        } else if (input.value.trim()) {
          event.preventDefault();
          window.location.href = `/results?search=${encodeURIComponent(input.value.trim())}&browse=all`;
        }
      }
    });
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay || event.target.closest('[data-close-search]')) close();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !overlay.hidden) close();
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        open();
      }
    });
    document.addEventListener('click', (event) => {
      if (event.target.closest('[data-open-search]')) {
        event.preventDefault();
        open();
      }
    });
    window.addEventListener('ss:language', () => {
      overlay.querySelector('#globalSearchTitle').textContent = t('searchPlaceholder');
      input.placeholder = t('searchPlaceholder');
      overlay.querySelector('[data-close-search]').textContent = 'ESC';
      if (!results.children.length) hint.textContent = t('searchHint');
    });
  }

  function initGlobalSearch() {
    createSearchOverlay();
  }

  function initAutocomplete(input, options = {}) {
    if (!input) return null;
    let wrapper = input.closest('.autocomplete');
    if (!wrapper) {
      wrapper = document.createElement('div');
      wrapper.className = 'autocomplete';
      input.parentNode.insertBefore(wrapper, input);
      wrapper.appendChild(input);
    }
    let list = wrapper.querySelector('.autocomplete-list');
    if (!list) {
      list = document.createElement('div');
      list.className = 'autocomplete-list';
      list.id = `${input.id || 'search'}-suggestions`;
      list.setAttribute('role', 'listbox');
      wrapper.appendChild(list);
    }
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-controls', list.id);
    input.setAttribute('aria-expanded', 'false');
    let items = [];
    let activeIndex = -1;

    const close = () => {
      list.classList.remove('open');
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
      activeIndex = -1;
    };
    const render = (suggestions) => {
      items = suggestions || [];
      if (!items.length) {
        list.innerHTML = `<div class="autocomplete-empty">${t('searchNoResults')}</div>`;
        list.classList.add('open');
        input.setAttribute('aria-expanded', 'true');
        return;
      }
      list.innerHTML = items.map((scheme, index) => `
        <a class="autocomplete-item" role="option" id="${list.id}-${index}" data-index="${index}" href="/scheme/${encodeURIComponent(scheme.slug)}">
          <span class="ac-icon"><i class="bi bi-file-earmark-text"></i></span>
          <span class="ac-copy">
            <strong>${escapeHtml(scheme.name)}</strong>
            <span>${escapeHtml(scheme.category_name || '')} · ${scheme.scope === 'central' ? t('central') : t('state')}</span>
          </span>
        </a>`).join('');
      list.classList.add('open');
      input.setAttribute('aria-expanded', 'true');
    };
    const search = debounce(async () => {
      const query = input.value.trim();
      if (query.length < 2) { close(); list.innerHTML = ''; return; }
      try {
        const data = await api(`/schemes/suggest?q=${encodeURIComponent(query)}`);
        render(data.suggestions);
      } catch (_) {
        list.innerHTML = `<div class="autocomplete-empty">${t('error')}</div>`;
        list.classList.add('open');
      }
    }, 180);

    input.addEventListener('input', search);
    input.addEventListener('focus', () => {
      if (list.children.length) list.classList.add('open');
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') { close(); return; }
      if (!items.length) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        activeIndex = event.key === 'ArrowDown'
          ? (activeIndex + 1) % items.length
          : (activeIndex - 1 + items.length) % items.length;
        list.querySelectorAll('.autocomplete-item').forEach((element, index) => {
          element.classList.toggle('active', index === activeIndex);
          element.setAttribute('aria-selected', String(index === activeIndex));
        });
        const active = list.querySelector(`[data-index="${activeIndex}"]`);
        if (active) {
          input.setAttribute('aria-activedescendant', active.id);
          active.scrollIntoView({ block: 'nearest' });
        }
      } else if (event.key === 'Enter') {
        if (activeIndex >= 0 && items[activeIndex]) {
          event.preventDefault();
          window.location.href = `/scheme/${encodeURIComponent(items[activeIndex].slug)}`;
        }
      }
    });
    document.addEventListener('click', (event) => {
      if (!wrapper.contains(event.target)) close();
    });
    window.addEventListener('ss:language', () => {
      if (list.querySelector('.autocomplete-empty')) list.querySelector('.autocomplete-empty').textContent = t('searchNoResults');
    });
    return { close, search };
  }

  function initSearchForms() {
    document.querySelectorAll('[data-search-form]').forEach((form) => {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = form.querySelector('input[type="search"], input[name="search"]');
        const query = input ? input.value.trim() : '';
        if (!query) return;
        window.location.href = `/results?browse=all&search=${encodeURIComponent(query)}`;
      });
    });
    document.querySelectorAll('[data-search-input]').forEach((input) => initAutocomplete(input));
  }

  function setYear() {
    document.querySelectorAll('[data-year]').forEach((element) => {
      element.textContent = String(new Date().getFullYear());
    });
  }

  function initMobileNav() {
    const nav = document.getElementById('mainNav');
    if (!nav) return;
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (window.bootstrap && nav.classList.contains('show')) {
          const toggler = document.querySelector('.navbar-toggler');
          if (toggler) toggler.click();
        }
      });
    });
  }

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
    } else {
      fn();
    }
  }

  // Load the web fonts after the page is interactive so a slow font CDN can
  // never delay the application scripts. System fonts render the first paint.
  function loadFonts() {
    if (document.getElementById('ssFonts')) return;
    const link = document.createElement('link');
    link.id = 'ssFonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap';
    document.head.appendChild(link);
  }
  if (document.readyState === 'complete') loadFonts();
  else window.addEventListener('load', loadFonts, { once: true });

  function emptyState(title, text, actionHtml) {
    return `<div class="empty-state"><i class="bi bi-search"></i><h2>${escapeHtml(title)}</h2><p>${escapeHtml(text)}</p>${actionHtml || ''}</div>`;
  }

  function errorState(title, text, actionHtml) {
    return `<div class="error-state"><i class="bi bi-exclamation-triangle"></i><h2>${escapeHtml(title)}</h2><p>${escapeHtml(text)}</p>${actionHtml || ''}</div>`;
  }

  function selectOptions(map, selected, includeAny) {
    const rows = [];
    if (includeAny) rows.push(`<option value="">${t('any')}</option>`);
    for (const [value, labels] of Object.entries(map)) {
      rows.push(`<option value="${value}" ${value === selected ? 'selected' : ''}>${escapeHtml(labels[currentLang] || labels.en)}</option>`);
    }
    return rows.join('');
  }

  function beneficiaryOptionsHtml(selected) {
    const index = currentLang === 'hi' ? 2 : currentLang === 'bn' ? 3 : 1;
    return beneficiaryOptions.map((row) => `<option value="${row[0]}" ${row[0] === selected ? 'selected' : ''}>${escapeHtml(row[index])}</option>`).join('');
  }

  function stateOptionsHtml(selected, includeAll) {
    const options = [];
    if (includeAll) options.push(`<option value="">${t('all')}</option>`);
    for (const state of stateNames) {
      const value = state.toLowerCase();
      options.push(`<option value="${escapeHtml(value)}" ${value === String(selected || '').toLowerCase() ? 'selected' : ''}>${escapeHtml(state)}</option>`);
    }
    return options.join('');
  }

  ready(() => {
    initLanguage();
    initHeader();
    initGlobalSearch();
    initSearchForms();
    initSaveButtons();
    initShareButtons();
    initMobileNav();
    setYear();
  });

  window.SS = {
    api,
    t,
    getLang,
    setLanguage,
    applyTranslations,
    escapeHtml,
    truncate,
    formatNumber,
    formatCurrency,
    formatDate,
    titleCase,
    getQueryParam,
    setQueryParams,
    debounce,
    ready,
    showToast,
    schemeName,
    schemeDescription,
    schemeDepartment,
    categoryName,
    scopeBadge,
    statusBadge,
    verificationBadge,
    schemeCard,
    renderSchemeCards,
    loadingCards,
    initAutocomplete,
    initSearchForms,
    loadSession,
    getSession: () => session,
    loadSavedIds,
    isSaved,
    emptyState,
    errorState,
    stateNames,
    occupationLabels,
    educationLabels,
    casteLabels,
    selectOptions,
    beneficiaryOptionsHtml,
    stateOptionsHtml,
    categoryIcon,
    shareUrl
  };
})();
