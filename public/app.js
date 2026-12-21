/* ============================================================================
   Ras Mohammed (@rasmohammed1) — Scholarly Article & Q&A Application
   Clean Vanilla JS | Dual Storage: Instant localStorage + Optional Supabase CDN
   True Per-Language Separate Feeds ('am' and 'om') + English UI Mode ('en')
   ============================================================================ */

(() => {
  'use strict';

  // --------------------------------------------------------------------------
  // Constants & Storage Keys
  // --------------------------------------------------------------------------
  const STORAGE_KEYS = {
    articles: 'ras_mohammed_articles_v1',
    theme: 'ras_mohammed_theme_v1',
    supabase: 'ras_mohammed_supabase_cfg_v1',
    supabaseDisabled: 'ras_mohammed_supabase_disabled_v1',
  };

  // SHA-256 hash of the author passcode for static client-side gating
  const PASSCODE_HASH_HEX = '20b7649dd76eb0de598c2e8685352920014c00702b02e7c369f97ceb6bd5a5fd';
  const DEFAULT_SUPABASE_URL = 'https://smbyuiqahwbbqrosshoq.supabase.co';

  // Exact 20 Main Categories (Exact Order)
  const CATEGORIES = [
    { id: 1, am: 'አምላክ ማነው?', om: 'Waaqni Eenyu?', en: 'Who Is God?' },
    { id: 2, am: 'ኢስላም', om: 'Islaama', en: 'Islam' },
    { id: 3, am: 'ክርስትና', om: 'Kiristaanummaa', en: 'Christianity' },
    { id: 4, am: 'አይሁድነት', om: 'Yihuudummaa', en: 'Judaism' },
    { id: 5, am: 'ነብዩ ሙሐመድ ﷺ', om: 'Nabiyyii Muhammad ﷺ', en: 'Prophet Muhammad ﷺ' },
    { id: 6, am: 'ቅዱሳን መጽሐፍት', om: 'Kitaabota Qulqulluu', en: 'Sacred Scriptures' },
    { id: 7, am: 'ኢየሱስ (ዒሳ ዐ.ሰ)', om: 'Yesuus (Iisaa A.S)', en: 'Jesus (Isa AS)' },
    { id: 8, am: 'ሌሎች ሃይማኖቶች (ሂንዱይዝም፣ ቡድሂዝም፣ ወዘተ)', om: 'Amantiiwwan Biroo (Hiinduu, Buudhaa, kkff)', en: 'Other Religions (Hinduism, Buddhism, etc.)' },
    { id: 9, am: 'ንጽጽር ሃይማኖት', om: 'Wal-bira Qabuu Amantii', en: 'Comparative Religion' },
    { id: 10, am: 'ኤቲዝም (አምላክ የለሽነት)', om: 'Aatiizimii (Waaqa Dhabuu)', en: 'Atheism' },
    { id: 11, am: 'ሳይንስና ሃይማኖት', om: 'Saayinsii fi Amantii', en: 'Science & Religion' },
    { id: 12, am: 'ፍልስፍና', om: 'Falasama', en: 'Philosophy' },
    { id: 13, am: 'ሎጂክና ክርክር', om: 'Loojikii fi Falmii', en: 'Logic & Debate' },
    { id: 14, am: 'ሞራልና ሥነ-ምግባር', om: 'Safuu fi Amala', en: 'Morality & Ethics' },
    { id: 15, am: 'ክፋትና መከራ', om: 'Hammeenyaa fi Rakkina', en: 'Evil & Suffering' },
    { id: 16, am: 'ነፃ ምርጫና ቀደር', om: 'Filannoo Bilisaa fi Qadara', en: 'Free Will & Predestination' },
    { id: 17, am: 'ሞት፣ ትንሣኤና ሕይወት ከሞት በኋላ', om: "Du'a, Ka'umsa fi Jireenya Du'a Boodaa", en: 'Death, Resurrection & Afterlife' },
    { id: 18, am: 'ሴቶችና ሃይማኖት', om: 'Dubartoota fi Amantii', en: 'Women & Religion' },
    { id: 19, am: 'ጥያቄና መልስ', om: 'Gaaffii fi Deebii', en: 'Questions & Answers' },
    { id: 20, am: 'ቪዲዮዎችና መጽሐፍት', om: 'Viidiyoowwan fi Kitaabota', en: 'Videos & Books' },
  ];

  // Trilingual UI Dictionary
  const I18N = {
    am: {
      navHome: 'ዋና ገጽ',
      modeDark: 'ጥቁር ገጽታ',
      modeLight: 'ብሩህ ገጽታ',
      categoriesHeading: 'ዋና ርዕሶች (20)',
      officialHub: 'ኦፊሴላዊ ማዕከል',
      heroTitle: 'የአምላክን ሕልውና በሎጂክ፣ በፍልስፍናና በቅዱሳን መጽሐፍት ማረጋገጥ',
      heroMission: 'የሎጂክ መከራከሪያዎችን፣ የንጽጽር ሃይማኖት ጥናቶችን፣ የቅዱሳን መጽሐፍት ትንታኔዎችንና የተመለሱ ጥያቄዎችን በአማርኛ፣ በአፋን ኦሮሞ እና በእንግሊዝኛ የሚያቀርብ የጥናት መድረክ።',
      exploreTopics: 'ርዕሶችን ያስሱ',
      purposeKicker: 'የመድረኩ ዓላማ',
      purposeTitle: 'በእምነትና በምክንያታዊነት መካከል ጥልቅ ጥናት',
      purposeBody: 'ሎጂክ፣ ፍልስፍና፣ ንጽጽር ሃይማኖት፣ የቅዱሳን መጽሐፍት ትንታኔ፣ ጥያቄና መልስ፣ ቪዲዮዎችና መጽሐፍትን በተደራጀና በግልጽ መንገድ ለአንባቢ ማድረስ።',
      credentialsKicker: 'የትምህርት ዳራ',
      credentialsTitle: 'ሙስሊም ሐያሲና ተመራማሪ',
      credentialsBody: 'በሸሪዓ፣ በንጽጽር ሃይማኖት፣ በ5 ቋንቋዎች፣ በክርስትና፣ በቁርኣን እና በመጽሐፍ ቅዱስ የተመረቀ።',
      recentEyebrow: 'የቅርብ ጊዜ ጽሑፎች · አማርኛ',
      recentTitle: 'የተለቀቁ ጽሑፎች',
      categoryEyebrow: 'ርዕስ',
      searchPlaceholder: 'ጽሑፎችን ይፈልጉ...',
      subCategoriesLabel: 'ንኡስ ርዕሶች',
      allSubCategories: 'ሁሉም',
      readArticle: 'ሙሉውን ያንብቡ',
      minRead: 'ደቂቃ ንባብ',
      allTopicsHeading: 'ሁሉም 20 ዋና ርዕሶች',
      allTopicsSubtitle: 'ጽሑፎችንና ጥያቄና መልሶችን ለማየት አንድ ርዕስ ይምረጡ።',
      emptyHomeTitle: 'ገና የታተመ የአማርኛ ጽሑፍ የለም',
      emptyHomeBody: 'አዲስ የአማርኛ ጽሑፎች፣ የንጽጽር ጥናቶችና ጥያቄና መልሶች በቅርቡ በዚህ መድረክ ይታተማሉ።',
      emptyCatTitle: 'በዚህ ርዕስ ውስጥ ገና ጽሑፍ አልተለቀቀም',
      emptyCatBody: 'በዚህ ምድብ ውስጥ የታተመ የአማርኛ ጽሑፍ እስካሁን የለም። እባክዎ ሌሎች ርዕሶችን ይመልከቱ።',
      emptySearchTitle: 'የፍለጋ ውጤት አልተገኘም',
      emptySearchBody: 'ለፍለጋዎ ተስማሚ ጽሑፍ አልተገኘም። ሌላ ቃል ይሞክሩ።',
      showingFeed: 'ምግብ',
      footerTagline: 'በራስ መሐመድ የተዘጋጀና የተጻፈ',
      articlesCount: 'ጽሑፍ',
      articlesCountPlural: 'ጽሑፎች',
    },
    om: {
      navHome: 'Fuula Duraa',
      modeDark: 'Bifa Dukkanaa',
      modeLight: 'Bifa Ifaa',
      categoriesHeading: 'Mata Dureewwan (20)',
      officialHub: 'Wiirtuu Resmii',
      heroTitle: 'Jiraachuu Waaqaa Loojikii, Falasamaa fi Kitaabota Qulqulluun Mirkaneessuu',
      heroMission: 'Wal-bira qabuu amantiiwwanii, falmii loojikii, xiinxala kitaabota qulqulluu fi gaaffii fi deebii Afaan Oromoo, Amaariffaa fi Ingiliffaan kan dhiyeessu.',
      exploreTopics: 'Mata Dureewwan Sakatta\'i',
      purposeKicker: 'Kaayyoo Waltajjichaa',
      purposeTitle: 'Qorannoo Gadi Fagoo Amantii fi Sababeessuu',
      purposeBody: 'Loojikii, falasama, wal-bira qabuu amantii, xiinxala kitaabota qulqulluu, gaaffii fi deebii, viidiyoowwan fi kitaabota qindoominaan dhiyeessuu.',
      credentialsKicker: 'Seenaa Barnootaa',
      credentialsTitle: 'Falmaa Muslimaa fi Qorataa',
      credentialsBody: 'Shari\'aa, Wal-bira Qabuu Amantii, Afaanota 5, Kiristaanummaa, Qur\'aana fi Kitaaba Qulqulluutiin kan eebbifame.',
      recentEyebrow: 'Barreeffamoota Dhiyoo · Afaan Oromoo',
      recentTitle: 'Barreeffamoota Maxxanfaman',
      categoryEyebrow: 'Mata Duree',
      searchPlaceholder: 'Barreeffama barbaadi...',
      subCategoriesLabel: 'Mata Dureewwan Xiqqaa',
      allSubCategories: 'Hunda',
      readArticle: 'Guutummaa Dubbisi',
      minRead: 'daqiiqaa dubbisaa',
      allTopicsHeading: 'Mata Dureewwan Gurguddoo 20n',
      allTopicsSubtitle: 'Barreeffamoota fi gaaffii fi deebii ilaaluuf mata duree filadhu.',
      emptyHomeTitle: 'Barreeffamni Afaan Oromoo ammaaf hin maxxanfamne',
      emptyHomeBody: 'Barreeffamoonni haaraa, qorannoowwanii fi gaaffii fi deebiin Afaan Oromoo dhiyootti asirratti maxxanfamu.',
      emptyCatTitle: 'Mata duree kana keessatti barreeffamni ammaaf hin jiru',
      emptyCatBody: 'Gosa kana jalatti barreeffamni Afaan Oromoo ammaaf hin maxxanfamne. Mata dureewwan biroo daawwadhu.',
      emptySearchTitle: 'Bu\'aan barbaachaa hin argamne',
      emptySearchBody: 'Jechoota barbaaddaniin barreeffamni hin argamne. Jecha biraa yaali.',
      showingFeed: 'Kuusaa',
      footerTagline: 'Ras Mohammadiin kan qophaa\'e fi barreeffame',
      articlesCount: 'barreeffama',
      articlesCountPlural: 'barreeffamoota',
    },
    en: {
      navHome: 'Home',
      modeDark: 'Deep Scholar',
      modeLight: 'Ivory Light',
      categoriesHeading: 'Main Categories',
      officialHub: 'Official Hub',
      heroTitle: "Proving God's Existence through Logic, Philosophy & Scriptures",
      heroMission: 'A dedicated scholarly platform presenting rigorous philosophical arguments, comparative scriptural analysis, and reasoned answers in Amharic, Afaan Oromo, and English.',
      exploreTopics: 'Explore Topics',
      purposeKicker: 'Platform Purpose',
      purposeTitle: 'Rigorous Inquiry Across Faith & Reason',
      purposeBody: "Dedicated to clarity in logic, philosophy, comparative religion, scriptural analysis, structured Q&A, curated videos, and books examining life's ultimate questions.",
      credentialsKicker: 'Academic Background',
      credentialsTitle: 'Muslim Apologist & Researcher',
      credentialsBody: 'Graduated in Sharia, Comparative Religion, 5 Languages, Christianity, the Quran, and the Bible — bringing primary-text precision to interfaith and philosophical dialogue.',
      recentEyebrow: 'Recent Articles',
      recentTitle: 'Published Articles',
      categoryEyebrow: 'Category',
      searchPlaceholder: 'Search articles...',
      subCategoriesLabel: 'Sub-categories',
      allSubCategories: 'All',
      readArticle: 'Read Article',
      minRead: 'min read',
      allTopicsHeading: 'All 20 Scholarly Topics',
      allTopicsSubtitle: 'Select a discipline to view dedicated articles and Q&A.',
      emptyHomeTitle: 'No articles published in this feed yet',
      emptyHomeBody: 'New essays, comparative studies, and Q&A entries authored by Ras Mohammed will appear here once published.',
      emptyCatTitle: 'No articles in this category yet',
      emptyCatBody: 'This topic is ready for publication in the selected language feed. Explore another category in the meantime.',
      emptySearchTitle: 'No matching articles found',
      emptySearchBody: 'Try adjusting your search keywords or selecting a different category.',
      showingFeed: 'Feed',
      footerTagline: 'Authored & built by Ras Mohammed',
      articlesCount: 'article',
      articlesCountPlural: 'articles',
    },
  };

  // --------------------------------------------------------------------------
  // Application State
  // --------------------------------------------------------------------------
  const state = {
    uiLang: 'am',            // 'am' | 'om' | 'en'
    feedLang: 'am',          // 'am' | 'om' (strictly separated article feeds)
    activeCategoryId: null,  // null = home recent view, 1..20 = specific category
    activeSubCategory: '',   // '' = all sub-categories
    searchQuery: '',
    route: 'public',         // 'public' | 'admin'
    adminUnlocked: false,    // held strictly in JS memory
    adminFilter: 'all',      // 'all' | 'am' | 'om'
    editingId: null,
    theme: 'light',          // 'light' | 'dark'
    readerFontPx: 17,
    articles: [],
    supabaseConfig: null,    // { url, key } or null
    supabaseClient: null,
    lastFocusEl: null,
  };

  // --------------------------------------------------------------------------
  // DOM References
  // --------------------------------------------------------------------------
  const el = {
    html: document.documentElement,
    mobileHeader: document.getElementById('mobileHeader'),
    mobileBrandBtn: document.getElementById('mobileBrandBtn'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    drawerBackdrop: document.getElementById('drawerBackdrop'),
    sidebarDrawer: document.getElementById('sidebarDrawer'),
    drawerCloseBtn: document.getElementById('drawerCloseBtn'),
    sidebarBrandBtn: document.getElementById('sidebarBrandBtn'),
    navHomeBtn: document.getElementById('navHomeBtn'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeToggleLabel: document.getElementById('themeToggleLabel'),
    categoryList: document.getElementById('categoryList'),
    publicView: document.getElementById('publicView'),
    adminView: document.getElementById('adminView'),
    exploreTopicsBtn: document.getElementById('exploreTopicsBtn'),
    feedEyebrow: document.getElementById('feedEyebrow'),
    feedTitle: document.getElementById('feedTitle'),
    englishFeedToggle: document.getElementById('englishFeedToggle'),
    articleSearchInput: document.getElementById('articleSearchInput'),
    subCategoryBar: document.getElementById('subCategoryBar'),
    subCategoryButtons: document.getElementById('subCategoryButtons'),
    articlesContainer: document.getElementById('articlesContainer'),
    topicsDirectory: document.getElementById('topicsDirectory'),
    topicsGrid: document.getElementById('topicsGrid'),
    articlesSection: document.getElementById('articlesSection'),

    // Reader
    readerOverlay: document.getElementById('readerOverlay'),
    readerBackdrop: document.getElementById('readerBackdrop'),
    readerSheet: document.querySelector('.reader-sheet'),
    readerCloseBtn: document.getElementById('readerCloseBtn'),
    readerFontDecBtn: document.getElementById('readerFontDecBtn'),
    readerFontIncBtn: document.getElementById('readerFontIncBtn'),
    readerScroll: document.getElementById('readerScroll'),
    readerProgress: document.getElementById('readerProgress'),
    readerMetaTop: document.getElementById('readerMetaTop'),
    readerCover: document.getElementById('readerCover'),
    readerTitle: document.getElementById('readerTitle'),
    readerByline: document.getElementById('readerByline'),
    readerBody: document.getElementById('readerBody'),

    // Admin
    adminGate: document.getElementById('adminGate'),
    adminPanel: document.getElementById('adminPanel'),
    adminLoginForm: document.getElementById('adminLoginForm'),
    adminPasswordInput: document.getElementById('adminPasswordInput'),
    adminLoginError: document.getElementById('adminLoginError'),
    gateBackHomeBtn: document.getElementById('gateBackHomeBtn'),
    adminBackHomeBtn: document.getElementById('adminBackHomeBtn'),
    adminLockBtn: document.getElementById('adminLockBtn'),
    storageModeSummary: document.getElementById('storageModeSummary'),
    adminStatsText: document.getElementById('adminStatsText'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    importJsonInput: document.getElementById('importJsonInput'),
    toggleSupabasePanelBtn: document.getElementById('toggleSupabasePanelBtn'),
    supabasePanel: document.getElementById('supabasePanel'),
    supabaseConfigForm: document.getElementById('supabaseConfigForm'),
    supabaseUrlInput: document.getElementById('supabaseUrlInput'),
    supabaseKeyInput: document.getElementById('supabaseKeyInput'),
    supabaseSyncNowBtn: document.getElementById('supabaseSyncNowBtn'),
    supabasePushBtn: document.getElementById('supabasePushBtn'),
    supabaseDisconnectBtn: document.getElementById('supabaseDisconnectBtn'),
    supabaseStatusMsg: document.getElementById('supabaseStatusMsg'),

    // Editor
    editorHeading: document.getElementById('editorHeading'),
    cancelEditBtn: document.getElementById('cancelEditBtn'),
    articleForm: document.getElementById('articleForm'),
    editingArticleId: document.getElementById('editingArticleId'),
    articleLangSelect: document.getElementById('articleLangSelect'),
    articleCategorySelect: document.getElementById('articleCategorySelect'),
    articleSubCategoryInput: document.getElementById('articleSubCategoryInput'),
    existingSubCategories: document.getElementById('existingSubCategories'),
    articleTitleInput: document.getElementById('articleTitleInput'),
    articleImageInput: document.getElementById('articleImageInput'),
    articleBodyInput: document.getElementById('articleBodyInput'),
    publishArticleBtn: document.getElementById('publishArticleBtn'),
    previewDraftBtn: document.getElementById('previewDraftBtn'),
    adminArticlesList: document.getElementById('adminArticlesList'),

    toast: document.getElementById('toast'),
  };

  // --------------------------------------------------------------------------
  // Helpers & Safe Utilities
  // --------------------------------------------------------------------------
  function t(key) {
    return (I18N[state.uiLang] && I18N[state.uiLang][key]) || I18N.en[key] || key;
  }

  function getCategory(id) {
    return CATEGORIES.find((c) => c.id === Number(id)) || CATEGORIES[0];
  }

  function getCategoryLabel(cat, lang = state.uiLang) {
    if (!cat) return '';
    return cat[lang] || cat.am;
  }

  function isSafeUrl(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('/src/assets/')) return trimmed;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.href;
      }
    } catch {
      return '';
    }
    return '';
  }

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return 'art_' + window.crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    }
    return 'art_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function estimateReadTime(text) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 180));
  }

  function formatDate(iso) {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    try {
      return new Intl.DateTimeFormat(state.uiLang === 'en' ? 'en-US' : 'en-GB', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(date);
    } catch {
      return date.toISOString().slice(0, 10);
    }
  }

  function plainExcerpt(body) {
    return String(body || '')
      .replace(/^#+\s+/gm, '')
      .replace(/^>\s+/gm, '')
      .replace(/^[-*]\s+/gm, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 190);
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 3000);
  }

  // SHA-256 helper for static passcode gate (with pure-JS fallback if WebCrypto unavailable)
  async function sha256Hex(input) {
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(input);
      const buf = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return '';
  }

  // Fallback check if opened over insecure HTTP where crypto.subtle is unavailable
  function verifyFallback(raw) {
    if (raw.length !== 7 || raw[0] !== '@') return false;
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16) === '810e32fc';
  }

  // --------------------------------------------------------------------------
  // Safe Rich Text Renderer (Zero innerHTML injection)
  // Supports: ## heading, > quote, - list, **bold**, *italic*, [label](https://...)
  // --------------------------------------------------------------------------
  function appendFormattedInline(parent, text) {
    const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)\s]+\))/g;
    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      const token = match[0];
      if (token.startsWith('**') && token.endsWith('**')) {
        const strong = document.createElement('strong');
        strong.textContent = token.slice(2, -2);
        parent.appendChild(strong);
      } else if (token.startsWith('*') && token.endsWith('*')) {
        const em = document.createElement('em');
        em.textContent = token.slice(1, -1);
        parent.appendChild(em);
      } else if (token.startsWith('[')) {
        const linkMatch = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
        if (linkMatch) {
          const safeHref = isSafeUrl(linkMatch[2]);
          if (safeHref) {
            const a = document.createElement('a');
            a.href = safeHref;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = linkMatch[1];
            parent.appendChild(a);
          } else {
            parent.appendChild(document.createTextNode(linkMatch[1]));
          }
        } else {
          parent.appendChild(document.createTextNode(token));
        }
      }
      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function renderFormattedBody(container, rawBody) {
    container.textContent = '';
    const blocks = String(rawBody || '').replace(/\r\n/g, '\n').split(/\n{2,}/);

    blocks.forEach((rawBlock) => {
      const block = rawBlock.trim();
      if (!block) return;

      const lines = block.split('\n');

      // Heading block
      if (lines.length === 1 && /^#{1,3}\s+/.test(lines[0])) {
        const h = document.createElement('h2');
        appendFormattedInline(h, lines[0].replace(/^#{1,3}\s+/, ''));
        container.appendChild(h);
        return;
      }

      // Quote block
      if (lines.every((ln) => ln.trim().startsWith('>'))) {
        const bq = document.createElement('blockquote');
        const cleaned = lines.map((ln) => ln.trim().replace(/^>\s?/, '')).join(' ');
        appendFormattedInline(bq, cleaned);
        container.appendChild(bq);
        return;
      }

      // Unordered list block
      if (lines.every((ln) => /^[-*]\s+/.test(ln.trim()))) {
        const ul = document.createElement('ul');
        lines.forEach((ln) => {
          const li = document.createElement('li');
          appendFormattedInline(li, ln.trim().replace(/^[-*]\s+/, ''));
          ul.appendChild(li);
        });
        container.appendChild(ul);
        return;
      }

      // Standard paragraph preserving intentional single line breaks
      const p = document.createElement('p');
      lines.forEach((ln, idx) => {
        if (idx > 0) p.appendChild(document.createElement('br'));
        appendFormattedInline(p, ln);
      });
      container.appendChild(p);
    });
  }

  // --------------------------------------------------------------------------
  // Persistence Engine (Instant localStorage + Optional Supabase CDN Sync)
  // --------------------------------------------------------------------------
  function normalizeArticle(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const lang = raw.language === 'om' ? 'om' : raw.language === 'am' ? 'am' : null;
    const catId = Number(raw.category_id);
    const title = typeof raw.title === 'string' ? raw.title.trim() : '';
    const body = typeof raw.body === 'string' ? raw.body.trim() : '';
    if (!lang || !Number.isInteger(catId) || catId < 1 || catId > 20 || !title || !body) {
      return null;
    }
    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : generateId(),
      language: lang,
      category_id: catId,
      sub_category: typeof raw.sub_category === 'string' ? raw.sub_category.trim() : '',
      title,
      image_url: isSafeUrl(raw.image_url || ''),
      body,
      created_at: raw.created_at || new Date().toISOString(),
      updated_at: raw.updated_at || new Date().toISOString(),
    };
  }

  function loadLocalArticles() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.articles);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map(normalizeArticle)
        .filter(Boolean)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    } catch {
      return [];
    }
  }

  function saveLocalArticles() {
    try {
      localStorage.setItem(STORAGE_KEYS.articles, JSON.stringify(state.articles));
    } catch {
      showToast('Browser storage is full. Please export JSON backup.');
    }
  }

  function getMetaSupabaseConfig() {
    const urlMeta = document.querySelector('meta[name="supabase-url"]');
    const keyMeta = document.querySelector('meta[name="supabase-key"]');
    const url = urlMeta ? urlMeta.getAttribute('content') || '' : '';
    const key = keyMeta ? keyMeta.getAttribute('content') || '' : '';
    if (isSafeUrl(url) && key.trim()) {
      return { url: url.trim().replace(/\/+$/, ''), key: key.trim() };
    }
    return null;
  }

  function loadSupabaseConfig() {
    try {
      if (localStorage.getItem(STORAGE_KEYS.supabaseDisabled) === '1') {
        return null;
      }
      const raw = localStorage.getItem(STORAGE_KEYS.supabase);
      if (raw) {
        const cfg = JSON.parse(raw);
        if (cfg && typeof cfg.url === 'string' && typeof cfg.key === 'string' && isSafeUrl(cfg.url) && cfg.key.trim()) {
          return { url: cfg.url.trim().replace(/\/+$/, ''), key: cfg.key.trim() };
        }
      }
      return getMetaSupabaseConfig();
    } catch {
      return getMetaSupabaseConfig();
    }
  }

  function initSupabaseClient() {
    state.supabaseClient = null;
    if (!state.supabaseConfig) return null;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') return null;
    try {
      state.supabaseClient = window.supabase.createClient(
        state.supabaseConfig.url,
        state.supabaseConfig.key
      );
      return state.supabaseClient;
    } catch {
      state.supabaseClient = null;
      return null;
    }
  }

  function updateStorageSummary() {
    if (!el.storageModeSummary) return;
    if (state.supabaseClient) {
      el.storageModeSummary.textContent = 'Supabase Connected · Local cache enabled';
    } else if (state.supabaseConfig) {
      el.storageModeSummary.textContent = 'Supabase configured (waiting for CDN) · Instant Mode active';
    } else {
      el.storageModeSummary.textContent = 'Instant Mode · Saved locally in this browser';
    }
  }

  async function pullFromSupabase(silent = false) {
    const client = initSupabaseClient();
    if (!client) {
      if (!silent) el.supabaseStatusMsg.textContent = 'Enter a valid Supabase URL and publishable/anon key first.';
      return false;
    }
    try {
      const { data, error } = await client
        .from('articles')
        .select('id, language, category_id, sub_category, title, image_url, body, created_at, updated_at')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (Array.isArray(data)) {
        const cloudArticles = data.map(normalizeArticle).filter(Boolean);
        if (cloudArticles.length > 0 || !silent) {
          state.articles = cloudArticles;
          saveLocalArticles();
          renderAll();
        }
      }
      if (!silent) {
        el.supabaseStatusMsg.textContent = `Pulled ${state.articles.length} articles from Supabase.`;
        showToast('Synced articles from cloud');
      }
      return true;
    } catch (err) {
      if (!silent) {
        el.supabaseStatusMsg.textContent = `Sync failed: ${err && err.message ? err.message : 'Check URL, key, and SQL setup.'}`;
      }
      return false;
    }
  }

  async function upsertArticleToSupabase(article) {
    if (!state.supabaseClient) return { ok: true, localOnly: true };
    try {
      const { error } = await state.supabaseClient.from('articles').upsert(article, { onConflict: 'id' });
      if (error) throw error;
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'Cloud write rejected by RLS policy.' };
    }
  }

  async function deleteArticleFromSupabase(id) {
    if (!state.supabaseClient) return { ok: true, localOnly: true };
    try {
      const { error } = await state.supabaseClient.from('articles').delete().eq('id', id);
      if (error) throw error;
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'Cloud delete rejected.' };
    }
  }

  // --------------------------------------------------------------------------
  // Theme (Ivory Light / Deep Scholar Dark)
  // --------------------------------------------------------------------------
  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    el.html.setAttribute('data-theme', state.theme);
    localStorage.setItem(STORAGE_KEYS.theme, state.theme);
    if (el.themeToggleBtn) {
      el.themeToggleBtn.setAttribute('aria-pressed', String(state.theme === 'dark'));
    }
    if (el.themeToggleLabel) {
      el.themeToggleLabel.textContent = state.theme === 'dark' ? t('modeLight') : t('modeDark');
    }
  }

  // --------------------------------------------------------------------------
  // Language & Hash Routing (#am, #om, #en, #cat-N, #article-ID, #admin)
  // --------------------------------------------------------------------------
  function setLanguage(lang, updateHash = true) {
    if (lang !== 'am' && lang !== 'om' && lang !== 'en') return;
    state.uiLang = lang;
    el.html.setAttribute('lang', lang);

    // True per-language separation: switching to 'am' or 'om' switches BOTH UI & feed!
    // Switching to 'en' translates ONLY the UI and keeps the currently active feed intact.
    if (lang === 'am' || lang === 'om') {
      state.feedLang = lang;
      state.activeSubCategory = '';
    }

    if (updateHash && state.route !== 'admin') {
      if (state.activeCategoryId) {
        history.replaceState(null, '', `#${lang}/cat-${state.activeCategoryId}`);
      } else {
        history.replaceState(null, '', `#${lang}`);
      }
    }

    renderAll();
  }

  function applyHashRoute() {
    const rawHash = (window.location.hash || '').replace(/^#/, '').trim();
    if (!rawHash) {
      state.route = 'public';
      renderAll();
      return;
    }

    if (rawHash === 'admin') {
      state.route = 'admin';
      closeDrawer();
      renderAll();
      return;
    }

    // Parse composite hashes like #om/cat-3 or #am/article-xyz
    const parts = rawHash.split('/').filter(Boolean);
    state.route = 'public';

    parts.forEach((part) => {
      if (part === 'am' || part === 'om' || part === 'en') {
        state.uiLang = part;
        el.html.setAttribute('lang', part);
        if (part === 'am' || part === 'om') {
          state.feedLang = part;
        }
      } else if (part.startsWith('cat-')) {
        const n = Number(part.slice(4));
        if (Number.isInteger(n) && n >= 1 && n <= 20) {
          state.activeCategoryId = n;
          state.activeSubCategory = '';
        }
      } else if (part.startsWith('article-')) {
        const targetId = part.slice(8);
        const found = state.articles.find((a) => a.id === targetId);
        if (found) {
          state.feedLang = found.language;
          openReader(found);
        }
      }
    });

    renderAll();
  }

  function navigateHome() {
    state.route = 'public';
    state.activeCategoryId = null;
    state.activeSubCategory = '';
    closeDrawer();
    history.pushState(null, '', `#${state.uiLang}`);
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function selectCategory(catId) {
    state.route = 'public';
    state.activeCategoryId = catId;
    state.activeSubCategory = '';
    closeDrawer();
    history.pushState(null, '', `#${state.uiLang}/cat-${catId}`);
    renderAll();
    if (el.articlesSection) {
      el.articlesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // --------------------------------------------------------------------------
  // Mobile Drawer Controls
  // --------------------------------------------------------------------------
  function openDrawer() {
    el.sidebarDrawer.classList.add('is-open');
    el.drawerBackdrop.classList.add('is-open');
    el.mobileMenuBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    el.sidebarDrawer.classList.remove('is-open');
    el.drawerBackdrop.classList.remove('is-open');
    el.mobileMenuBtn.setAttribute('aria-expanded', 'false');
    if (el.readerOverlay.hidden) {
      document.body.style.overflow = '';
    }
  }

  // --------------------------------------------------------------------------
  // Rendering Functions
  // --------------------------------------------------------------------------
  function renderStaticI18n() {
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      if (key === 'modeDark' || key === 'modeLight') {
        node.textContent = state.theme === 'dark' ? t('modeLight') : t('modeDark');
      } else {
        node.textContent = t(key);
      }
    });

    if (el.articleSearchInput) {
      el.articleSearchInput.placeholder = t('searchPlaceholder');
    }

    // Update language switchers
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const lang = btn.getAttribute('data-lang');
      btn.setAttribute('aria-pressed', String(lang === state.uiLang));
    });

    // Show explicit Feed Switcher when UI is in English so users can toggle between 'am' & 'om' feeds
    el.englishFeedToggle.hidden = state.uiLang !== 'en';
    document.querySelectorAll('[data-feed-lang]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-feed-lang') === state.feedLang);
    });

    el.navHomeBtn.classList.toggle('is-active', state.route === 'public' && state.activeCategoryId === null);
  }

  function renderSidebarCategories() {
    el.categoryList.textContent = '';

    CATEGORIES.forEach((cat) => {
      const count = state.articles.filter(
        (a) => a.language === state.feedLang && a.category_id === cat.id
      ).length;

      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-btn' + (state.route === 'public' && state.activeCategoryId === cat.id ? ' is-active' : '');
      btn.addEventListener('click', () => selectCategory(cat.id));

      const numSpan = document.createElement('span');
      numSpan.className = 'cat-num';
      numSpan.textContent = `${cat.id}.`;

      const nameSpan = document.createElement('span');
      nameSpan.className = 'cat-name';
      nameSpan.textContent = getCategoryLabel(cat);

      btn.appendChild(numSpan);
      btn.appendChild(nameSpan);

      if (count > 0) {
        const countSpan = document.createElement('span');
        countSpan.className = 'cat-count';
        countSpan.textContent = String(count);
        btn.appendChild(countSpan);
      }

      li.appendChild(btn);
      el.categoryList.appendChild(li);
    });
  }

  function renderTopicsDirectory() {
    el.topicsDirectory.hidden = state.activeCategoryId !== null;
    if (state.activeCategoryId !== null) return;

    el.topicsGrid.textContent = '';
    CATEGORIES.forEach((cat) => {
      const count = state.articles.filter(
        (a) => a.language === state.feedLang && a.category_id === cat.id
      ).length;

      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'topic-tile';
      tile.addEventListener('click', () => selectCategory(cat.id));

      const top = document.createElement('div');
      top.className = 'topic-tile-top';

      const num = document.createElement('span');
      num.className = 'topic-num';
      num.textContent = String(cat.id).padStart(2, '0');

      const countEl = document.createElement('span');
      countEl.className = 'topic-count';
      if (count > 0) {
        countEl.textContent = `${count} ${count === 1 ? t('articlesCount') : t('articlesCountPlural')}`;
      }

      top.appendChild(num);
      top.appendChild(countEl);

      const name = document.createElement('span');
      name.className = 'topic-name';
      name.textContent = getCategoryLabel(cat);

      tile.appendChild(top);
      tile.appendChild(name);
      el.topicsGrid.appendChild(tile);
    });
  }

  function renderFeed() {
    // Strictly isolate feed by state.feedLang ('am' or 'om')
    const feedArticles = state.articles.filter((a) => a.language === state.feedLang);
    const activeCat = state.activeCategoryId ? getCategory(state.activeCategoryId) : null;

    if (activeCat) {
      const langBadge = state.feedLang === 'am' ? 'አማርኛ' : 'Afaan Oromo';
      el.feedEyebrow.textContent = `${t('categoryEyebrow')} ${activeCat.id} · ${langBadge}`;
      el.feedTitle.textContent = getCategoryLabel(activeCat);
    } else {
      const langBadge = state.feedLang === 'am' ? 'አማርኛ' : 'Afaan Oromo';
      el.feedEyebrow.textContent = state.uiLang === 'en' ? `${t('recentEyebrow')} · ${langBadge}` : t('recentEyebrow');
      el.feedTitle.textContent = t('recentTitle');
    }

    // Filter by category
    let filtered = activeCat
      ? feedArticles.filter((a) => a.category_id === activeCat.id)
      : feedArticles;

    // Build dynamic sub-category buttons inside active category
    const subCats = Array.from(
      new Set(filtered.map((a) => a.sub_category).filter(Boolean))
    );

    if (activeCat && subCats.length > 0) {
      el.subCategoryBar.hidden = false;
      el.subCategoryButtons.textContent = '';

      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'subcat-btn' + (state.activeSubCategory === '' ? ' is-active' : '');
      allBtn.textContent = t('allSubCategories');
      allBtn.addEventListener('click', () => {
        state.activeSubCategory = '';
        renderFeed();
      });
      el.subCategoryButtons.appendChild(allBtn);

      subCats.forEach((sc) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'subcat-btn' + (state.activeSubCategory === sc ? ' is-active' : '');
        b.textContent = sc;
        b.addEventListener('click', () => {
          state.activeSubCategory = sc;
          renderFeed();
        });
        el.subCategoryButtons.appendChild(b);
      });
    } else {
      el.subCategoryBar.hidden = true;
      state.activeSubCategory = '';
    }

    if (state.activeSubCategory) {
      filtered = filtered.filter((a) => a.sub_category === state.activeSubCategory);
    }

    // Search filter
    const q = state.searchQuery.trim().toLowerCase();
    if (q) {
      filtered = filtered.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.body.toLowerCase().includes(q) ||
          (a.sub_category && a.sub_category.toLowerCase().includes(q))
      );
    }

    el.articlesContainer.textContent = '';

    // Clean, dignified empty state (ZERO dummy/sample articles)
    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';

      const emblem = document.createElement('div');
      emblem.className = 'empty-emblem';
      emblem.setAttribute('aria-hidden', 'true');
      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('width', '26');
      svg.setAttribute('height', '26');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '1.6');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      const p1 = document.createElementNS(svgNS, 'path');
      p1.setAttribute('d', 'M2 5.5C4.5 4.2 8 4.4 12 6.8C16 4.4 19.5 4.2 22 5.5V19C19.5 17.7 16 17.9 12 20.3C8 17.9 4.5 17.7 2 19V5.5Z');
      const p2 = document.createElementNS(svgNS, 'line');
      p2.setAttribute('x1', '12');
      p2.setAttribute('y1', '6.8');
      p2.setAttribute('x2', '12');
      p2.setAttribute('y2', '20.3');
      svg.appendChild(p1);
      svg.appendChild(p2);
      emblem.appendChild(svg);

      const h3 = document.createElement('h3');
      h3.className = 'empty-title';
      const p = document.createElement('p');
      p.className = 'empty-body';

      if (q) {
        h3.textContent = t('emptySearchTitle');
        p.textContent = t('emptySearchBody');
      } else if (activeCat) {
        h3.textContent = t('emptyCatTitle');
        p.textContent = t('emptyCatBody');
      } else {
        h3.textContent = t('emptyHomeTitle');
        p.textContent = t('emptyHomeBody');
      }

      empty.appendChild(emblem);
      empty.appendChild(h3);
      empty.appendChild(p);
      el.articlesContainer.appendChild(empty);
      return;
    }

    // Render published articles
    filtered.forEach((article) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'article-card tilt-card';
      card.setAttribute('data-art-lang', article.language);
      card.addEventListener('click', () => openReader(article));

      if (article.image_url) {
        const media = document.createElement('div');
        media.className = 'article-card-media';
        const img = document.createElement('img');
        img.src = article.image_url;
        img.alt = article.title;
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.onerror = () => {
          media.remove();
        };
        media.appendChild(img);
        card.appendChild(media);
      }

      const body = document.createElement('div');
      body.className = 'article-card-body';

      // Zero-pill unboxed metadata separated by typographic middots
      const meta = document.createElement('div');
      meta.className = 'article-meta';

      const catLabel = document.createElement('span');
      catLabel.className = 'article-meta-accent';
      catLabel.textContent = getCategoryLabel(getCategory(article.category_id), state.uiLang);
      meta.appendChild(catLabel);

      if (article.sub_category) {
        const sep = document.createElement('span');
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = '·';
        const sub = document.createElement('span');
        sub.textContent = article.sub_category;
        meta.appendChild(sep);
        meta.appendChild(sub);
      }

      const sep2 = document.createElement('span');
      sep2.setAttribute('aria-hidden', 'true');
      sep2.textContent = '·';
      const readTime = document.createElement('span');
      readTime.textContent = `${estimateReadTime(article.body)} ${t('minRead')}`;
      meta.appendChild(sep2);
      meta.appendChild(readTime);

      const title = document.createElement('h3');
      title.className = 'article-title';
      title.textContent = article.title;

      const excerpt = document.createElement('p');
      excerpt.className = 'article-excerpt';
      excerpt.textContent = plainExcerpt(article.body);

      const cta = document.createElement('span');
      cta.className = 'article-read-cta';
      cta.textContent = `${t('readArticle')} →`;

      body.appendChild(meta);
      body.appendChild(title);
      body.appendChild(excerpt);
      body.appendChild(cta);
      card.appendChild(body);
      el.articlesContainer.appendChild(card);
    });

    bindTiltCards();
  }

  // --------------------------------------------------------------------------
  // Reader Modal
  // --------------------------------------------------------------------------
  function openReader(article) {
    state.lastFocusEl = document.activeElement;
    el.readerSheet.setAttribute('data-art-lang', article.language);
    const cat = getCategory(article.category_id);
    const langText = article.language === 'am' ? 'አማርኛ' : 'Afaan Oromo';

    el.readerMetaTop.textContent = article.sub_category
      ? `${getCategoryLabel(cat, state.uiLang)} · ${article.sub_category}`
      : `${getCategoryLabel(cat, state.uiLang)} · ${langText}`;

    el.readerTitle.textContent = article.title;

    el.readerByline.textContent = '';
    const bits = [
      'Ras Mohammed',
      langText,
      formatDate(article.created_at),
      `${estimateReadTime(article.body)} ${t('minRead')}`,
    ].filter(Boolean);

    bits.forEach((b, idx) => {
      if (idx > 0) {
        const sep = document.createElement('span');
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = '·';
        el.readerByline.appendChild(sep);
      }
      const span = document.createElement('span');
      span.textContent = b;
      el.readerByline.appendChild(span);
    });

    if (article.image_url) {
      el.readerCover.textContent = '';
      const img = document.createElement('img');
      img.src = article.image_url;
      img.alt = article.title;
      img.loading = 'lazy';
      img.referrerPolicy = 'no-referrer';
      img.onerror = () => {
        el.readerCover.hidden = true;
      };
      el.readerCover.appendChild(img);
      el.readerCover.hidden = false;
    } else {
      el.readerCover.hidden = true;
      el.readerCover.textContent = '';
    }

    renderFormattedBody(el.readerBody, article.body);
    el.readerBody.style.fontSize = `${state.readerFontPx}px`;
    el.readerProgress.style.width = '0%';
    el.readerScroll.scrollTop = 0;

    el.readerOverlay.hidden = false;
    el.readerOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    el.readerCloseBtn.focus();
  }

  function closeReader() {
    el.readerOverlay.hidden = true;
    el.readerOverlay.setAttribute('aria-hidden', 'true');
    if (!el.sidebarDrawer.classList.contains('is-open')) {
      document.body.style.overflow = '';
    }
    if (state.lastFocusEl && typeof state.lastFocusEl.focus === 'function') {
      state.lastFocusEl.focus();
    }
  }

  // --------------------------------------------------------------------------
  // Admin Dashboard (#admin)
  // --------------------------------------------------------------------------
  function populateAdminCategorySelect() {
    el.articleCategorySelect.textContent = '';
    CATEGORIES.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = String(cat.id);
      opt.textContent = `${cat.id}. ${cat.am}`;
      el.articleCategorySelect.appendChild(opt);
    });
  }

  function updateSubCategorySuggestions() {
    const lang = el.articleLangSelect.value;
    const catId = Number(el.articleCategorySelect.value);
    const existing = Array.from(
      new Set(
        state.articles
          .filter((a) => a.language === lang && a.category_id === catId && a.sub_category)
          .map((a) => a.sub_category)
      )
    );
    el.existingSubCategories.textContent = '';
    existing.forEach((val) => {
      const opt = document.createElement('option');
      opt.value = val;
      el.existingSubCategories.appendChild(opt);
    });
  }

  function renderAdminView() {
    const isAdmin = state.route === 'admin';
    el.publicView.hidden = isAdmin;
    el.adminView.hidden = !isAdmin;
    if (!isAdmin) return;

    el.adminGate.hidden = state.adminUnlocked;
    el.adminPanel.hidden = !state.adminUnlocked;

    if (!state.adminUnlocked) {
      el.adminPasswordInput.value = '';
      el.adminLoginError.hidden = true;
      setTimeout(() => el.adminPasswordInput.focus(), 60);
      return;
    }

    updateStorageSummary();
    updateSubCategorySuggestions();

    const amCount = state.articles.filter((a) => a.language === 'am').length;
    const omCount = state.articles.filter((a) => a.language === 'om').length;
    el.adminStatsText.textContent = `${state.articles.length} total · ${amCount} Amharic · ${omCount} Oromo`;

    // Pre-fill Supabase form values if stored, otherwise keep project URL ready
    if (state.supabaseConfig) {
      el.supabaseUrlInput.value = state.supabaseConfig.url;
      el.supabaseKeyInput.value = state.supabaseConfig.key;
    } else if (!el.supabaseUrlInput.value.trim()) {
      el.supabaseUrlInput.value = DEFAULT_SUPABASE_URL;
    }

    document.querySelectorAll('[data-admin-filter]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-admin-filter') === state.adminFilter);
    });

    const filtered = state.adminFilter === 'all'
      ? state.articles
      : state.articles.filter((a) => a.language === state.adminFilter);

    el.adminArticlesList.textContent = '';
    if (filtered.length === 0) {
      const p = document.createElement('p');
      p.className = 'empty-body';
      p.style.padding = '16px 0';
      p.textContent = 'No articles published yet in this selection.';
      el.adminArticlesList.appendChild(p);
      return;
    }

    filtered.forEach((art) => {
      const item = document.createElement('div');
      item.className = 'admin-item';

      const title = document.createElement('h3');
      title.className = 'admin-item-title';
      title.textContent = art.title;

      const meta = document.createElement('div');
      meta.className = 'admin-item-meta';
      const langName = art.language === 'am' ? 'አማርኛ' : 'Afaan Oromo';
      const cat = getCategory(art.category_id);
      const parts = [langName, `${cat.id}. ${cat.am}`];
      if (art.sub_category) parts.push(art.sub_category);
      parts.push(formatDate(art.created_at));
      meta.textContent = parts.join(' · ');

      const actions = document.createElement('div');
      actions.className = 'admin-item-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-outline btn-sm';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => startEditingArticle(art));

      const viewBtn = document.createElement('button');
      viewBtn.type = 'button';
      viewBtn.className = 'btn btn-outline btn-sm';
      viewBtn.textContent = 'Read';
      viewBtn.addEventListener('click', () => openReader(art));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger-outline btn-sm';
      delBtn.textContent = 'Delete';
      let armedTimer = null;
      delBtn.addEventListener('click', () => {
        if (delBtn.dataset.armed === '1') {
          clearTimeout(armedTimer);
          handleDeleteArticle(art);
        } else {
          delBtn.dataset.armed = '1';
          delBtn.textContent = 'Confirm Delete';
          armedTimer = setTimeout(() => {
            delBtn.dataset.armed = '0';
            delBtn.textContent = 'Delete';
          }, 3500);
        }
      });

      actions.appendChild(editBtn);
      actions.appendChild(viewBtn);
      actions.appendChild(delBtn);

      item.appendChild(title);
      item.appendChild(meta);
      item.appendChild(actions);
      el.adminArticlesList.appendChild(item);
    });
  }

  function startEditingArticle(art) {
    state.editingId = art.id;
    el.editingArticleId.value = art.id;
    el.articleLangSelect.value = art.language;
    el.articleCategorySelect.value = String(art.category_id);
    updateSubCategorySuggestions();
    el.articleSubCategoryInput.value = art.sub_category || '';
    el.articleTitleInput.value = art.title;
    el.articleImageInput.value = art.image_url || '';
    el.articleBodyInput.value = art.body;
    el.editorHeading.textContent = 'Edit Article';
    el.publishArticleBtn.textContent = 'Save Changes';
    el.cancelEditBtn.hidden = false;
    el.articleTitleInput.focus();
  }

  function resetEditor() {
    state.editingId = null;
    el.editingArticleId.value = '';
    el.articleForm.reset();
    el.articleLangSelect.value = state.feedLang;
    el.editorHeading.textContent = 'Publish New Article';
    el.publishArticleBtn.textContent = 'Publish Article';
    el.cancelEditBtn.hidden = true;
    updateSubCategorySuggestions();
  }

  async function handlePublishSubmit(e) {
    e.preventDefault();
    const rawImg = el.articleImageInput.value.trim();
    const safeImg = rawImg ? isSafeUrl(rawImg) : '';
    if (rawImg && !safeImg) {
      showToast('Image URL must start with https:// or http://');
      return;
    }

    const existing = state.editingId ? state.articles.find((a) => a.id === state.editingId) : null;
    const now = new Date().toISOString();

    const article = normalizeArticle({
      id: existing ? existing.id : generateId(),
      language: el.articleLangSelect.value,
      category_id: Number(el.articleCategorySelect.value),
      sub_category: el.articleSubCategoryInput.value.trim(),
      title: el.articleTitleInput.value.trim(),
      image_url: safeImg,
      body: el.articleBodyInput.value.trim(),
      created_at: existing ? existing.created_at : now,
      updated_at: now,
    });

    if (!article) {
      showToast('Please fill in language, category, title, and body.');
      return;
    }

    if (existing) {
      state.articles = state.articles.map((a) => (a.id === article.id ? article : a));
    } else {
      state.articles.unshift(article);
    }

    saveLocalArticles();

    const cloudRes = await upsertArticleToSupabase(article);
    if (!cloudRes.ok) {
      showToast(`Saved locally. Cloud note: ${cloudRes.error}`);
    } else if (state.supabaseClient) {
      showToast(existing ? 'Changes synced to Supabase' : 'Published & synced to Supabase');
    } else {
      showToast(existing ? 'Article updated' : 'Article published');
    }

    resetEditor();
    renderAll();
  }

  async function handleDeleteArticle(art) {
    // Inline double-click confirmation avoided via clean native confirm substitute?
    // Actually browser window.confirm can be blocked in sandboxed iframes, so we use a 2-step button or immediate safe undo toast!
    const backup = [...state.articles];
    state.articles = state.articles.filter((a) => a.id !== art.id);
    saveLocalArticles();
    if (state.editingId === art.id) resetEditor();
    renderAll();

    const res = await deleteArticleFromSupabase(art.id);
    if (!res.ok) {
      state.articles = backup;
      saveLocalArticles();
      renderAll();
      showToast(`Delete failed in cloud: ${res.error}`);
      return;
    }
    showToast('Article deleted');
  }

  function applyFormattingSnippet(type) {
    const ta = el.articleBodyInput;
    const start = ta.selectionStart || 0;
    const end = ta.selectionEnd || 0;
    const selected = ta.value.slice(start, end);
    let insert = '';

    if (type === 'bold') insert = `**${selected || 'bold text'}**`;
    if (type === 'italic') insert = `*${selected || 'italic text'}*`;
    if (type === 'heading') insert = `\n## ${selected || 'Section Heading'}\n`;
    if (type === 'quote') insert = `\n> ${selected || 'Quoted passage'}\n`;
    if (type === 'list') insert = `\n- ${selected || 'Point one'}\n- Point two\n`;

    ta.setRangeText(insert, start, end, 'end');
    ta.focus();
  }

  function exportJsonBackup() {
    const payload = {
      exported_at: new Date().toISOString(),
      author: 'Ras Mohammed (@rasmohammed1)',
      version: 1,
      articles: state.articles,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ras-mohammed-articles-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('JSON backup downloaded');
  }

  function importJsonBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed.articles) ? parsed.articles : null;
        if (!list) throw new Error('Invalid JSON structure');

        const map = new Map(state.articles.map((a) => [a.id, a]));
        let added = 0;
        list.forEach((raw) => {
          const clean = normalizeArticle(raw);
          if (clean) {
            map.set(clean.id, clean);
            added++;
          }
        });

        state.articles = Array.from(map.values()).sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        saveLocalArticles();
        renderAll();
        showToast(`Imported ${added} valid articles`);
      } catch {
        showToast('Could not import file. Please select a valid JSON backup.');
      } finally {
        el.importJsonInput.value = '';
      }
    };
    reader.readAsText(file);
  }

  // --------------------------------------------------------------------------
  // Desktop 3D Perspective Card Tilt (Disabled on touch / reduced motion)
  // --------------------------------------------------------------------------
  const canTilt =
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function bindTiltCards() {
    if (!canTilt) return;
    document.querySelectorAll('.tilt-card').forEach((card) => {
      if (card.dataset.tiltBound === '1') return;
      card.dataset.tiltBound = '1';

      let rafId = 0;
      card.addEventListener('pointermove', (ev) => {
        if (ev.pointerType !== 'mouse') return;
        const rect = card.getBoundingClientRect();
        const x = (ev.clientX - rect.left) / rect.width - 0.5;
        const y = (ev.clientY - rect.top) / rect.height - 0.5;
        const maxDeg = card.classList.contains('hero-card') ? 2.2 : 3.2;

        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          card.style.transform = `perspective(1000px) rotateX(${(-y * maxDeg).toFixed(2)}deg) rotateY(${(x * maxDeg).toFixed(2)}deg) translateY(-2px)`;
        });
      });

      card.addEventListener('pointerleave', () => {
        cancelAnimationFrame(rafId);
        card.style.transform = '';
      });
    });
  }

  // --------------------------------------------------------------------------
  // Master Render
  // --------------------------------------------------------------------------
  function renderAll() {
    renderStaticI18n();
    renderSidebarCategories();
    renderAdminView();
    if (state.route === 'public') {
      renderFeed();
      renderTopicsDirectory();
    }
    bindTiltCards();
  }

  // --------------------------------------------------------------------------
  // Event Binding
  // --------------------------------------------------------------------------
  function bindEvents() {
    // Brand & Home
    el.mobileBrandBtn.addEventListener('click', navigateHome);
    el.sidebarBrandBtn.addEventListener('click', navigateHome);
    el.navHomeBtn.addEventListener('click', navigateHome);

    // Drawer
    el.mobileMenuBtn.addEventListener('click', openDrawer);
    el.drawerCloseBtn.addEventListener('click', closeDrawer);
    el.drawerBackdrop.addEventListener('click', closeDrawer);

    // Language switchers
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setLanguage(btn.getAttribute('data-lang'));
      });
    });

    // English UI feed switcher ('am' | 'om')
    document.querySelectorAll('[data-feed-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.feedLang = btn.getAttribute('data-feed-lang');
        state.activeSubCategory = '';
        renderAll();
      });
    });

    // Theme toggle
    el.themeToggleBtn.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    // Hero CTA
    el.exploreTopicsBtn.addEventListener('click', () => {
      if (window.innerWidth < 1024) {
        openDrawer();
      } else {
        el.topicsDirectory.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    // Search
    el.articleSearchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderFeed();
    });

    // Reader Modal
    el.readerCloseBtn.addEventListener('click', closeReader);
    el.readerBackdrop.addEventListener('click', closeReader);
    el.readerFontDecBtn.addEventListener('click', () => {
      state.readerFontPx = Math.max(14, state.readerFontPx - 1);
      el.readerBody.style.fontSize = `${state.readerFontPx}px`;
    });
    el.readerFontIncBtn.addEventListener('click', () => {
      state.readerFontPx = Math.min(24, state.readerFontPx + 1);
      el.readerBody.style.fontSize = `${state.readerFontPx}px`;
    });
    el.readerScroll.addEventListener('scroll', () => {
      const max = el.readerScroll.scrollHeight - el.readerScroll.clientHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (el.readerScroll.scrollTop / max) * 100)) : 0;
      el.readerProgress.style.width = `${pct.toFixed(1)}%`;
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!el.readerOverlay.hidden) closeReader();
        else if (el.sidebarDrawer.classList.contains('is-open')) closeDrawer();
      }
    });

    // Admin Links & Login Gate
    el.gateBackHomeBtn.addEventListener('click', navigateHome);
    el.adminBackHomeBtn.addEventListener('click', navigateHome);
    el.adminLockBtn.addEventListener('click', () => {
      state.adminUnlocked = false;
      resetEditor();
      renderAdminView();
      showToast('Dashboard locked');
    });

    el.adminLoginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const entered = el.adminPasswordInput.value;
      let ok = false;
      const digest = await sha256Hex(entered);
      if (digest) {
        ok = digest === PASSCODE_HASH_HEX;
      } else {
        ok = verifyFallback(entered);
      }

      if (ok) {
        state.adminUnlocked = true;
        el.adminLoginError.hidden = true;
        renderAdminView();
        showToast('Author workspace unlocked');
      } else {
        el.adminLoginError.textContent = 'Incorrect passcode. Please try again.';
        el.adminLoginError.hidden = false;
      }
    });

    // Admin Editor
    el.articleForm.addEventListener('submit', handlePublishSubmit);
    el.articleLangSelect.addEventListener('change', updateSubCategorySuggestions);
    el.articleCategorySelect.addEventListener('change', updateSubCategorySuggestions);
    el.cancelEditBtn.addEventListener('click', resetEditor);

    el.previewDraftBtn.addEventListener('click', () => {
      const draft = normalizeArticle({
        id: 'preview_draft',
        language: el.articleLangSelect.value,
        category_id: Number(el.articleCategorySelect.value),
        sub_category: el.articleSubCategoryInput.value.trim(),
        title: el.articleTitleInput.value.trim() || 'Untitled Draft',
        image_url: el.articleImageInput.value.trim(),
        body: el.articleBodyInput.value.trim() || 'Begin writing to preview formatting.',
        created_at: new Date().toISOString(),
      });
      if (draft) openReader(draft);
    });

    document.querySelectorAll('.fmt-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyFormattingSnippet(btn.getAttribute('data-fmt')));
    });

    document.querySelectorAll('[data-admin-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.adminFilter = btn.getAttribute('data-admin-filter');
        renderAdminView();
      });
    });

    // Backup Export / Import
    el.exportJsonBtn.addEventListener('click', exportJsonBackup);
    el.importJsonInput.addEventListener('change', (e) => {
      importJsonBackup(e.target.files && e.target.files[0]);
    });

    // Optional Supabase Sync Panel
    el.toggleSupabasePanelBtn.addEventListener('click', () => {
      const willOpen = el.supabasePanel.hidden;
      el.supabasePanel.hidden = !willOpen;
      el.toggleSupabasePanelBtn.setAttribute('aria-expanded', String(willOpen));
    });

    el.supabaseConfigForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const url = el.supabaseUrlInput.value.trim().replace(/\/+$/, '');
      const key = el.supabaseKeyInput.value.trim();
      if (!isSafeUrl(url) || !key) {
        el.supabaseStatusMsg.textContent = 'Please enter a valid https:// Supabase URL and publishable/anon key.';
        return;
      }
      localStorage.removeItem(STORAGE_KEYS.supabaseDisabled);
      state.supabaseConfig = { url, key };
      localStorage.setItem(STORAGE_KEYS.supabase, JSON.stringify(state.supabaseConfig));
      el.supabaseStatusMsg.textContent = 'Connecting to Supabase...';
      initSupabaseClient();
      updateStorageSummary();
      await pullFromSupabase(false);
    });

    el.supabaseSyncNowBtn.addEventListener('click', () => pullFromSupabase(false));

    el.supabasePushBtn.addEventListener('click', async () => {
      const client = initSupabaseClient();
      if (!client) {
        el.supabaseStatusMsg.textContent = 'Save a valid Supabase URL and publishable/anon key first.';
        return;
      }
      if (state.articles.length === 0) {
        el.supabaseStatusMsg.textContent = 'No local articles to sync.';
        return;
      }
      el.supabaseStatusMsg.textContent = 'Syncing local articles to cloud...';
      try {
        const { error } = await client.from('articles').upsert(state.articles, { onConflict: 'id' });
        if (error) throw error;
        el.supabaseStatusMsg.textContent = `Synced ${state.articles.length} local articles → Supabase cloud.`;
        showToast('Local articles synced to cloud');
      } catch (err) {
        el.supabaseStatusMsg.textContent = `Sync failed: ${err && err.message ? err.message : 'Verify your Supabase RLS write policy.'}`;
      }
    });

    el.supabaseDisconnectBtn.addEventListener('click', () => {
      state.supabaseConfig = null;
      state.supabaseClient = null;
      localStorage.removeItem(STORAGE_KEYS.supabase);
      localStorage.setItem(STORAGE_KEYS.supabaseDisabled, '1');
      el.supabaseUrlInput.value = DEFAULT_SUPABASE_URL;
      el.supabaseKeyInput.value = '';
      el.supabaseStatusMsg.textContent = 'Disconnected. Instant Mode (localStorage) is active.';
      updateStorageSummary();
      showToast('Returned to Instant Mode');
    });

    // Hash change listener
    window.addEventListener('hashchange', applyHashRoute);
  }

  // --------------------------------------------------------------------------
  // Boot
  // --------------------------------------------------------------------------
  function init() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
    applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

    state.articles = loadLocalArticles();
    state.supabaseConfig = loadSupabaseConfig();
    if (state.supabaseConfig) {
      initSupabaseClient();
    }

    populateAdminCategorySelect();
    bindEvents();
    applyHashRoute();

    // If Supabase is configured, pull silently as soon as CDN client is ready
    if (state.supabaseConfig) {
      const tryInitialSync = () => {
        if (initSupabaseClient()) {
          updateStorageSummary();
          pullFromSupabase(true);
        }
      };
      if (document.readyState === 'complete') {
        tryInitialSync();
      } else {
        window.addEventListener('load', tryInitialSync, { once: true });
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
