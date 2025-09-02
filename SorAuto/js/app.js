/* js/app.js
   Enhanced SorAuto application with:
   - User registration system
   - Photo upload support
   - Mobile-responsive features
   - Detailed car view modals
   - Improved UX and functionality
*/

'use strict';

const S = window.SorAutoSettings || {};
let listings = [];          // loaded listings (array of objects)
let currentUser = null;     // logged-in user object
let registeredUsers = [];   // dynamically registered users
let uploadedPhotos = [];    // array of base64 photos for current listing
let filteredListings = [];  // current filtered view
let comments = {};          // comments by listing ID
let autoSaveEnabled = true; // automatic saving toggle
let currentLanguage = 'ro'; // current language (ro, ru, en)
let favoriteListings = [];  // user's favorite listings
let viewCounts = {};        // view counts per listing

// UI references (cached)
const refs = {
  // Mobile menu
  menuToggle: null,
  mainNav: null,
  
  // Auth elements
  authSection: null,
  authStatus: null,
  authTabs: null,
  loginForm: null,
  registerForm: null,
  loginEmail: null,
  loginPass: null,
  registerName: null,
  registerEmail: null,
  registerPhone: null,
  registerPass: null,
  registerConfirm: null,
  logoutBtn: null,
  loginStatus: null,
  
  // Admin panel
  adminPanel: null,
  noPostMessage: null,
  newListingForm: null,
  
  // Photo upload
  photoUpload: null,
  photoInput: null,
  photoPreview: null,
  
  // Listings and search
  listingsGrid: null,
  searchInput: null,
  tagFilterInput: null,
  priceMinInput: null,
  priceMaxInput: null,
  applyFiltersBtn: null,
  clearFiltersBtn: null,
  
  // Actions
  downloadBtn: null,
  saveLocalBtn: null,
  loadLocalBtn: null,
  importFileInput: null,
  adminMessage: null,
  
  // Modal
  carModal: null,
  modalClose: null,
  modalTitle: null,
  carMainImage: null,
  carThumbnails: null,
  
  // Edit modal
  editModal: null,
  editModalClose: null,
  editForm: null,
  cancelEditBtn: null
};

function q(id) { return document.getElementById(id); }

/* ---------------------------
   Multi-Language Translation System
   --------------------------- */
const translations = {
  ro: {
    // Header & Navigation
    home: 'Acasă',
    about: 'Despre',
    services: 'Servicii',
    contact: 'Contact',
    
    // Hero section
    welcome: 'Bine ați venit la SorAuto',
    subtitle: 'Vindeți, căutați și filtrați mașini doar din Moldova. (MDL / EUR)',
    searchPlaceholder: 'Cauta (model, marca, descriere)...',
    tagsPlaceholder: 'Filtrează după taguri (ex: SUV,diesel) - separate prin virgulă',
    apply: 'Aplică',
    clear: 'Curăță',
    
    // Listings
    listings: 'Anunțuri',
    noListings: 'Nu există anunțuri.',
    contact_label: 'Contact',
    sold: 'VÂNDUT',
    private: 'PRIVAT',
    views: 'vizualizări',
    
    // Auth
    createListing: 'Creează anunț',
    login: 'Conectare',
    register: 'Înregistrare',
    logout: 'Deconectare',
    loggedInAs: 'Conectat ca',
    email: 'Email',
    password: 'Parolă',
    fullName: 'Nume complet',
    phone: 'Telefon (opțional)',
    confirmPassword: 'Confirmă parola',
    noPostPermission: 'Ești conectat, dar nu ai permisiunea de a crea anunțuri.',
    canBrowse: 'Poți naviga și vizualiza toate anunțurile disponibile.',
    
    // Form fields
    title: 'Titlu',
    brand: 'Marca',
    model: 'Model',
    price: 'Preț (MDL)',
    priceEur: 'Preț (EUR)',
    year: 'An',
    mileage: 'Kilometraj (km)',
    seats: 'Scaune',
    transmission: 'Transmisie',
    fuel: 'Combustibil',
    location: 'Locație',
    contactField: 'Contact (telefon/email)',
    tags: 'Taguri (ex: SUV, familie)',
    tagsPlaceholder: 'Separate prin virgulă',
    description: 'Descriere',
    descriptionPlaceholder: 'Descriere detaliată a mașinii...',
    photos: 'Fotografii',
    photosHelper: 'Faceți clic sau trageți fotografiile aici',
    photosLimit: 'Până la 10 fotografii, max 5MB fiecare',
    
    // Buttons
    createListingBtn: 'Creează anunț',
    downloadJson: 'Descarcă JSON',
    saveLocal: 'Salvează local',
    loadLocal: 'Încarcă local',
    importJson: 'Importă JSON',
    edit: 'Editează',
    markSold: 'Marchează ca vândut',
    markAvailable: 'Marchează ca disponibil',
    setPrivate: 'Setează privat',
    makePublic: 'Fă public',
    delete: 'Șterge',
    save: 'Salvează modificările',
    cancel: 'Anulează',
    addToFavorites: 'Adaugă la favorite',
    removeFromFavorites: 'Elimină din favorite',
    
    // Modal
    carDetails: 'Detalii mașină',
    generalInfo: 'Informații generale',
    specifications: 'Specificații',
    comments: 'Comentarii',
    adminActions: 'Acțiuni Administrator',
    editListing: 'Editează anunțul',
    addComment: 'Adaugă comentariu',
    writeComment: 'Scrie un comentariu...',
    writeReply: 'Scrie un răspuns...',
    reply: 'Răspunde',
    send: 'Trimite',
    noComments: 'Nu există comentarii încă.',
    
    // Fuel types
    diesel: 'Motorină',
    gasoline: 'Benzină',
    hybrid: 'Hibrid',
    electric: 'Electric',
    
    // Transmission
    manual: 'Manual',
    automatic: 'Automatic',
    
    // Messages
    accountCreated: 'Cont creat cu succes! Poți să te conectezi acum.',
    welcome: 'Bun venit',
    loggedOut: 'Te-ai deconectat cu succes.',
    listingCreated: 'Anunț creat cu succes!',
    listingUpdated: 'Anunț actualizat cu succes!',
    listingDeleted: 'Anunț șters cu succes!',
    markedSold: 'Anunț marcat ca vândut!',
    markedAvailable: 'Anunț marcat ca disponibil!',
    setPrivateMsg: 'Anunț setat ca privat!',
    madePublicMsg: 'Anunț făcut public!',
    commentAdded: 'Comentariu adăugat!',
    replyAdded: 'Răspuns adăugat!',
    addedToFavorites: 'Adăugat la favorite!',
    removedFromFavorites: 'Eliminat din favorite!'
  },
  
  ru: {
    // Header & Navigation
    home: 'Главная',
    about: 'О нас',
    services: 'Услуги',
    contact: 'Контакт',
    
    // Hero section
    welcome: 'Добро пожаловать в SorAuto',
    subtitle: 'Продавайте, ищите и фильтруйте автомобили только из Молдовы. (MDL / EUR)',
    searchPlaceholder: 'Поиск (модель, марка, описание)...',
    tagsPlaceholder: 'Фильтр по тегам (например: SUV,дизель) - разделяйте запятыми',
    apply: 'Применить',
    clear: 'Очистить',
    
    // Listings
    listings: 'Объявления',
    noListings: 'Объявлений нет.',
    contact_label: 'Контакт',
    sold: 'ПРОДАН',
    private: 'ЧАСТНЫЙ',
    views: 'просмотров',
    
    // Auth
    createListing: 'Создать объявление',
    login: 'Вход',
    register: 'Регистрация',
    logout: 'Выход',
    loggedInAs: 'Вошли как',
    email: 'Email',
    password: 'Пароль',
    fullName: 'Полное имя',
    phone: 'Телефон (необязательно)',
    confirmPassword: 'Подтвердите пароль',
    noPostPermission: 'Вы вошли в систему, но у вас нет разрешения на создание объявлений.',
    canBrowse: 'Вы можете просматривать все доступные объявления.',
    
    // Form fields
    title: 'Заголовок',
    brand: 'Марка',
    model: 'Модель',
    price: 'Цена (MDL)',
    priceEur: 'Цена (EUR)',
    year: 'Год',
    mileage: 'Пробег (км)',
    seats: 'Места',
    transmission: 'КПП',
    fuel: 'Топливо',
    location: 'Местоположение',
    contactField: 'Контакт (телефон/email)',
    tags: 'Теги (например: SUV, семья)',
    tagsPlaceholder: 'Разделяйте запятыми',
    description: 'Описание',
    descriptionPlaceholder: 'Подробное описание автомобиля...',
    photos: 'Фотографии',
    photosHelper: 'Нажмите или перетащите фотографии сюда',
    photosLimit: 'До 10 фотографий, макс 5МБ каждая',
    
    // Buttons
    createListingBtn: 'Создать объявление',
    downloadJson: 'Скачать JSON',
    saveLocal: 'Сохранить локально',
    loadLocal: 'Загрузить локально',
    importJson: 'Импорт JSON',
    edit: 'Редактировать',
    markSold: 'Отметить как проданный',
    markAvailable: 'Отметить как доступный',
    setPrivate: 'Сделать частным',
    makePublic: 'Сделать публичным',
    delete: 'Удалить',
    save: 'Сохранить изменения',
    cancel: 'Отмена',
    addToFavorites: 'Добавить в избранное',
    removeFromFavorites: 'Убрать из избранного',
    
    // Modal
    carDetails: 'Детали автомобиля',
    generalInfo: 'Общая информация',
    specifications: 'Характеристики',
    comments: 'Комментарии',
    adminActions: 'Действия администратора',
    editListing: 'Редактировать объявление',
    addComment: 'Добавить комментарий',
    writeComment: 'Написать комментарий...',
    writeReply: 'Написать ответ...',
    reply: 'Ответить',
    send: 'Отправить',
    noComments: 'Комментариев пока нет.',
    
    // Fuel types
    diesel: 'Дизель',
    gasoline: 'Бензин',
    hybrid: 'Гибрид',
    electric: 'Электро',
    
    // Transmission
    manual: 'Механика',
    automatic: 'Автомат',
    
    // Messages
    accountCreated: 'Аккаунт создан успешно! Теперь можете войти.',
    welcome: 'Добро пожаловать',
    loggedOut: 'Вы успешно вышли из системы.',
    listingCreated: 'Объявление создано успешно!',
    listingUpdated: 'Объявление обновлено успешно!',
    listingDeleted: 'Объявление удалено успешно!',
    markedSold: 'Объявление отмечено как проданное!',
    markedAvailable: 'Объявление отмечено как доступное!',
    setPrivateMsg: 'Объявление сделано частным!',
    madePublicMsg: 'Объявление сделано публичным!',
    commentAdded: 'Комментарий добавлен!',
    replyAdded: 'Ответ добавлен!',
    addedToFavorites: 'Добавлено в избранное!',
    removedFromFavorites: 'Убрано из избранного!'
  },
  
  en: {
    // Header & Navigation
    home: 'Home',
    about: 'About',
    services: 'Services',
    contact: 'Contact',
    
    // Hero section
    welcome: 'Welcome to SorAuto',
    subtitle: 'Sell, search and filter cars only from Moldova. (MDL / EUR)',
    searchPlaceholder: 'Search (model, brand, description)...',
    tagsPlaceholder: 'Filter by tags (ex: SUV,diesel) - comma separated',
    apply: 'Apply',
    clear: 'Clear',
    
    // Listings
    listings: 'Listings',
    noListings: 'No listings available.',
    contact_label: 'Contact',
    sold: 'SOLD',
    private: 'PRIVATE',
    views: 'views',
    
    // Auth
    createListing: 'Create Listing',
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    loggedInAs: 'Logged in as',
    email: 'Email',
    password: 'Password',
    fullName: 'Full Name',
    phone: 'Phone (optional)',
    confirmPassword: 'Confirm Password',
    noPostPermission: 'You are logged in but do not have permission to create listings.',
    canBrowse: 'You can browse and view all available listings.',
    
    // Form fields
    title: 'Title',
    brand: 'Brand',
    model: 'Model',
    price: 'Price (MDL)',
    priceEur: 'Price (EUR)',
    year: 'Year',
    mileage: 'Mileage (km)',
    seats: 'Seats',
    transmission: 'Transmission',
    fuel: 'Fuel',
    location: 'Location',
    contactField: 'Contact (phone/email)',
    tags: 'Tags (ex: SUV, family)',
    tagsPlaceholder: 'Comma separated',
    description: 'Description',
    descriptionPlaceholder: 'Detailed car description...',
    photos: 'Photos',
    photosHelper: 'Click or drag photos here',
    photosLimit: 'Up to 10 photos, max 5MB each',
    
    // Buttons
    createListingBtn: 'Create Listing',
    downloadJson: 'Download JSON',
    saveLocal: 'Save Local',
    loadLocal: 'Load Local',
    importJson: 'Import JSON',
    edit: 'Edit',
    markSold: 'Mark as Sold',
    markAvailable: 'Mark as Available',
    setPrivate: 'Set Private',
    makePublic: 'Make Public',
    delete: 'Delete',
    save: 'Save Changes',
    cancel: 'Cancel',
    addToFavorites: 'Add to Favorites',
    removeFromFavorites: 'Remove from Favorites',
    
    // Modal
    carDetails: 'Car Details',
    generalInfo: 'General Information',
    specifications: 'Specifications',
    comments: 'Comments',
    adminActions: 'Admin Actions',
    editListing: 'Edit Listing',
    addComment: 'Add Comment',
    writeComment: 'Write a comment...',
    writeReply: 'Write a reply...',
    reply: 'Reply',
    send: 'Send',
    noComments: 'No comments yet.',
    
    // Fuel types
    diesel: 'Diesel',
    gasoline: 'Gasoline',
    hybrid: 'Hybrid',
    electric: 'Electric',
    
    // Transmission
    manual: 'Manual',
    automatic: 'Automatic',
    
    // Messages
    accountCreated: 'Account created successfully! You can now log in.',
    welcome: 'Welcome',
    loggedOut: 'You have been logged out successfully.',
    listingCreated: 'Listing created successfully!',
    listingUpdated: 'Listing updated successfully!',
    listingDeleted: 'Listing deleted successfully!',
    markedSold: 'Listing marked as sold!',
    markedAvailable: 'Listing marked as available!',
    setPrivateMsg: 'Listing set as private!',
    madePublicMsg: 'Listing made public!',
    commentAdded: 'Comment added!',
    replyAdded: 'Reply added!',
    addedToFavorites: 'Added to favorites!',
    removedFromFavorites: 'Removed from favorites!'
  }
};

function t(key) {
  return translations[currentLanguage][key] || translations.ro[key] || key;
}

function switchLanguage() {
  const languages = ['ro', 'ru', 'en'];
  const currentIndex = languages.indexOf(currentLanguage);
  currentLanguage = languages[(currentIndex + 1) % languages.length];
  localStorage.setItem('sorauto_language', currentLanguage);
  updateUILanguage();
}

function loadLanguagePreference() {
  const saved = localStorage.getItem('sorauto_language');
  if (saved && ['ro', 'ru', 'en'].includes(saved)) {
    currentLanguage = saved;
  }
}

function updateUILanguage() {
  // Update static text elements
  const elementsToTranslate = {
    'welcome-title': 'welcome',
    'welcome-subtitle': 'subtitle',
    'listings-title': 'listings',
    'create-listing-title': 'createListing',
    'auth-login-tab': 'login',
    'auth-register-tab': 'register',
    'logout-btn': 'logout',
    'apply-filters': 'apply',
    'clear-filters': 'clear',
    'download-json': 'downloadJson',
    'save-local': 'saveLocal',
    'load-local': 'loadLocal'
  };
  
  Object.entries(elementsToTranslate).forEach(([id, key]) => {
    const el = q(id);
    if (el) el.textContent = t(key);
  });
  
  // Update placeholders
  const placeholdersToTranslate = {
    'search-input': 'searchPlaceholder',
    'filter-tags': 'tagsPlaceholder'
  };
  
  Object.entries(placeholdersToTranslate).forEach(([id, key]) => {
    const el = q(id);
    if (el) el.placeholder = t(key);
  });
  
  // Update language button
  const langBtn = q('language-toggle');
  if (langBtn) {
    const flags = { ro: '🇷🇴', ru: '🇷🇺', en: '🇺🇸' };
    const names = { ro: 'RO', ru: 'РУ', en: 'EN' };
    langBtn.innerHTML = `${flags[currentLanguage]} ${names[currentLanguage]}`;
  }
  
  // Re-render listings to apply translations
  renderListings(filteredListings);
}

/* ---------------------------
   Favorites System
   --------------------------- */
function loadFavorites() {
  const saved = localStorage.getItem('sorauto_favorites');
  if (saved) {
    try {
      favoriteListings = JSON.parse(saved);
    } catch (e) {
      favoriteListings = [];
    }
  }
}

function saveFavorites() {
  localStorage.setItem('sorauto_favorites', JSON.stringify(favoriteListings));
}

function toggleFavorite(listingId) {
  if (!currentUser) {
    showMessage(t('loginRequired'), 'error');
    return;
  }
  
  const index = favoriteListings.indexOf(listingId);
  if (index === -1) {
    favoriteListings.push(listingId);
    showMessage(t('addedToFavorites'), 'success');
  } else {
    favoriteListings.splice(index, 1);
    showMessage(t('removedFromFavorites'), 'success');
  }
  
  saveFavorites();
  updateFavoriteButtons();
}

function isFavorite(listingId) {
  return favoriteListings.includes(listingId);
}

function updateFavoriteButtons() {
  // Update favorite button in modal if visible
  const favoriteBtn = q('favorite-btn');
  if (favoriteBtn && window.currentListingId) {
    const isFav = isFavorite(window.currentListingId);
    favoriteBtn.innerHTML = isFav ? '❤️ ' + t('removeFromFavorites') : '🤍 ' + t('addToFavorites');
  }
}

/* ---------------------------
   View Counter System
   --------------------------- */
function loadViewCounts() {
  const saved = localStorage.getItem('sorauto_views');
  if (saved) {
    try {
      viewCounts = JSON.parse(saved);
    } catch (e) {
      viewCounts = {};
    }
  }
}

function saveViewCounts() {
  localStorage.setItem('sorauto_views', JSON.stringify(viewCounts));
}

function incrementViewCount(listingId) {
  if (!viewCounts[listingId]) {
    viewCounts[listingId] = 0;
  }
  viewCounts[listingId]++;
  saveViewCounts();
}

function getViewCount(listingId) {
  return viewCounts[listingId] || 0;
}

/* ---------------------------
   Initialization & UI Setup
   --------------------------- */
function init() {
  // Cache UI references
  refs.menuToggle = q('menu-toggle');
  refs.mainNav = q('main-nav');
  refs.authSection = q('auth-section');
  refs.authStatus = q('auth-status');
  refs.authTabs = document.querySelectorAll('.auth-tab');
  refs.loginForm = q('login-form');
  refs.registerForm = q('register-form');
  refs.loginEmail = q('login-email');
  refs.loginPass = q('login-pass');
  refs.registerName = q('register-name');
  refs.registerEmail = q('register-email');
  refs.registerPhone = q('register-phone');
  refs.registerPass = q('register-pass');
  refs.registerConfirm = q('register-confirm');
  refs.logoutBtn = q('logout-btn');
  refs.loginStatus = q('login-status');
  refs.adminPanel = q('admin-panel');
  refs.noPostMessage = q('no-post-message');
  refs.newListingForm = q('new-listing-form');
  refs.photoUpload = q('photo-upload');
  refs.photoInput = q('photo-input');
  refs.photoPreview = q('photo-preview');
  refs.listingsGrid = q('listings-grid');
  refs.searchInput = q('search-input');
  refs.tagFilterInput = q('filter-tags');
  refs.priceMinInput = q('price-min');
  refs.priceMaxInput = q('price-max');
  refs.applyFiltersBtn = q('apply-filters');
  refs.clearFiltersBtn = q('clear-filters');
  refs.downloadBtn = q('download-json');
  refs.saveLocalBtn = q('save-local');
  refs.loadLocalBtn = q('load-local');
  refs.importFileInput = q('import-file');
  refs.adminMessage = q('admin-message');
  refs.carModal = q('car-modal');
  refs.modalClose = q('modal-close');
  refs.modalTitle = q('modal-title');
  refs.carMainImage = q('car-main-image');
  refs.carThumbnails = q('car-thumbnails');

  // Load registered users from localStorage
  loadRegisteredUsers();
  
  // Check for saved login state and restore it
  const savedUser = loadLoginState();
  if (savedUser) {
    currentUser = savedUser;
  }
  
  // Load comments from localStorage
  loadComments();
  
  // Load favorites and view counts
  loadFavorites();
  loadViewCounts();
  
  // Load language preference
  loadLanguagePreference();

  // Site title and contact
  q('site-title').textContent = (S.site && S.site.title) || 'SorAuto';
  q('contact-info').textContent = S.site.contact || '';

  // Wire events
  setupEventListeners();
  
  // Setup mobile features
  setupMobileFeatures();

  // Set initial UI state based on login status
  setAuthUIState(!!currentUser);
  
  // Apply initial translations
  updateUILanguage();

  // Load listings
  loadListingsFromDataPath().then(() => {
    if (!listings.length) {
      const saved = localStorage.getItem('sorauto_listings');
      if (saved) {
        try {
          listings = JSON.parse(saved);
        } catch (e) { listings = []; }
      }
    }
    filteredListings = getVisibleListings();
    renderListings(filteredListings);
  });
}

/* ---------------------------
   Event Listeners Setup
   --------------------------- */
function setupEventListeners() {
  // Mobile menu toggle
  refs.menuToggle.addEventListener('click', toggleMobileMenu);

  // Auth tabs
  refs.authTabs.forEach(tab => {
    tab.addEventListener('click', () => switchAuthTab(tab.dataset.tab));
  });

  // Auth forms
  refs.loginForm.addEventListener('submit', handleLogin);
  refs.registerForm.addEventListener('submit', handleRegister);
  refs.logoutBtn.addEventListener('click', handleLogout);

  // Admin panel
  refs.newListingForm.addEventListener('submit', handleNewListing);
  
  // Dynamic form field handlers
  setupDynamicFormFields();

  // Photo upload
  refs.photoUpload.addEventListener('click', () => refs.photoInput.click());
  refs.photoUpload.addEventListener('dragover', handleDragOver);
  refs.photoUpload.addEventListener('drop', handlePhotoDrop);
  refs.photoInput.addEventListener('change', handlePhotoSelect);

  // Search and filters
  refs.applyFiltersBtn.addEventListener('click', applyFilters);
  refs.clearFiltersBtn.addEventListener('click', clearFilters);
  refs.searchInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') applyFilters();
  });
  refs.tagFilterInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') applyFilters();
  });

  // Data management
  refs.downloadBtn.addEventListener('click', downloadListingsJson);
  refs.saveLocalBtn.addEventListener('click', saveToLocalStorage);
  refs.loadLocalBtn.addEventListener('click', loadFromLocalStorage);
  refs.importFileInput.addEventListener('change', handleImportFile);

  // Modal
  refs.modalClose.addEventListener('click', closeModal);
  refs.carModal.addEventListener('click', (e) => {
    if (e.target === refs.carModal) closeModal();
  });

  // Close modal on escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
  
  // Language toggle
  const langToggle = q('language-toggle');
  if (langToggle) {
    langToggle.addEventListener('click', switchLanguage);
  }
  
  // Sorting
  const sortSelect = q('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', handleSort);
  }
  
  // Favorites filter
  const favoritesFilter = q('favorites-filter');
  if (favoritesFilter) {
    favoritesFilter.addEventListener('click', toggleFavoritesFilter);
  }
}

/* ---------------------------
   Mobile Menu
   --------------------------- */
function toggleMobileMenu() {
  refs.mainNav.classList.toggle('show');
}

/* ---------------------------
   Authentication Tabs
   --------------------------- */
function switchAuthTab(tabName) {
  // Update tab buttons
  refs.authTabs.forEach(tab => {
    if (tab.dataset.tab === tabName) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });

  // Show/hide forms
  const loginForm = refs.loginForm;
  const registerForm = refs.registerForm;
  
  if (tabName === 'login') {
    loginForm.classList.add('active');
    registerForm.classList.remove('active');
  } else {
    loginForm.classList.remove('active');
    registerForm.classList.add('active');
  }
}

/* ---------------------------
   User Registration
   --------------------------- */
function loadRegisteredUsers() {
  const saved = localStorage.getItem('sorauto_users');
  if (saved) {
    try {
      registeredUsers = JSON.parse(saved);
    } catch (e) {
      registeredUsers = [];
    }
  }
}

function saveRegisteredUsers() {
  localStorage.setItem('sorauto_users', JSON.stringify(registeredUsers));
}

function handleRegister(e) {
  e.preventDefault();
  
  const name = refs.registerName.value.trim();
  const email = refs.registerEmail.value.trim();
  const phone = refs.registerPhone.value.trim(); // Now optional
  const password = refs.registerPass.value;
  const confirm = refs.registerConfirm.value;
  
  // Validation (phone is now optional)
  if (!name || !email || !password) {
    showMessage('Completează numele, email-ul și parola.', 'error');
    return;
  }
  
  if (!isValidEmail(email)) {
    showMessage('Email-ul nu este valid.', 'error');
    return;
  }
  
  if (password !== confirm) {
    showMessage('Parolele nu coincid.', 'error');
    return;
  }
  
  if (password.length < 6) {
    showMessage('Parola trebuie să aibă cel puțin 6 caractere.', 'error');
    return;
  }
  
  // Check if email already exists
  const allUsers = [...(S.allowedUsers || []), ...registeredUsers];
  if (allUsers.find(u => u.email === email)) {
    showMessage('Email-ul este deja înregistrat.', 'error');
    return;
  }
  
  // Create new user (registered users cannot post by default)
  const newUser = {
    email,
    password,
    name,
    phone: phone || null,
    canPost: false, // New registered users cannot post
    registered_at: new Date().toISOString()
  };
  
  registeredUsers.push(newUser);
  saveRegisteredUsers();
  
  showMessage('Cont creat cu succes! Poți să te conectezi acum.', 'success');
  refs.registerForm.reset();
  switchAuthTab('login');
}

/* ---------------------------
   Login / Logout (Enhanced)
   --------------------------- */
function handleLogin(e) {
  e && e.preventDefault();
  const email = refs.loginEmail.value.trim();
  const pass = refs.loginPass.value;
  if (!email || !pass) {
    showMessage('Introdu e-mail și parola.', 'error');
    return;
  }
  
  // Check both predefined users and registered users
  const allUsers = [...(S.allowedUsers || []), ...registeredUsers];
  const user = allUsers.find(u => u.email === email && u.password === pass);
  
  if (!user) {
    showMessage('E-mail sau parolă incorectă.', 'error');
    return;
  }
  
  currentUser = user;
  
  // Save login state to localStorage
  saveLoginState(user);
  
  refs.loginForm.reset();
  setAuthUIState(true);
  showMessage(`Bun venit, ${user.name || user.email}!`, 'success');
}

function handleLogout(e) {
  e && e.preventDefault();
  currentUser = null;
  uploadedPhotos = [];
  refs.photoPreview.innerHTML = '';
  
  // Clear login state from localStorage
  clearLoginState();
  
  setAuthUIState(false);
  showMessage('Te-ai deconectat cu succes.', 'info');
}

/* ---------------------------
   Auth UI State Management
   --------------------------- */
function setAuthUIState(loggedIn) {
  if (loggedIn) {
    // Hide auth forms, show status
    refs.authSection.classList.add('hidden');
    refs.authStatus.classList.remove('hidden');
    refs.loginStatus.textContent = `Conectat ca: ${currentUser.name || currentUser.email}`;
    
    // Check if user has posting permissions
    // Only sorauto@gmail.com has posting permissions, all others are viewers
    const canPost = currentUser.canPost === true;
    
    if (canPost) {
      refs.adminPanel.classList.remove('hidden');
      refs.noPostMessage.classList.add('hidden');
    } else {
      refs.adminPanel.classList.add('hidden');
      refs.noPostMessage.classList.remove('hidden');
    }
  } else {
    // Show auth forms, hide everything else
    refs.authSection.classList.remove('hidden');
    refs.authStatus.classList.add('hidden');
    refs.adminPanel.classList.add('hidden');
    refs.noPostMessage.classList.add('hidden');
  }
}

/* ---------------------------
   Dynamic Form Field Handlers
   --------------------------- */
function setupDynamicFormFields() {
  // Handle custom mileage field
  const mileageSelect = document.querySelector('select[name="mileage"]');
  const mileageCustom = document.querySelector('input[name="mileage_custom"]');
  
  if (mileageSelect && mileageCustom) {
    mileageSelect.addEventListener('change', function() {
      if (this.value === 'custom') {
        mileageCustom.style.display = 'block';
        mileageCustom.required = true;
      } else {
        mileageCustom.style.display = 'none';
        mileageCustom.required = false;
        mileageCustom.value = '';
      }
    });
  }
  
  // Handle tag checkboxes
  const tagCheckboxes = document.querySelectorAll('input[type="checkbox"][name^="tag_"]');
  const customTagsInput = document.querySelector('input[name="tags_custom"]');
  
  tagCheckboxes.forEach(checkbox => {
    checkbox.addEventListener('change', updateTagsPreview);
  });
  
  if (customTagsInput) {
    customTagsInput.addEventListener('input', updateTagsPreview);
  }
}

function updateTagsPreview() {
  // Collect selected tags from checkboxes
  const selectedTags = [];
  const tagCheckboxes = document.querySelectorAll('input[type="checkbox"][name^="tag_"]:checked');
  
  tagCheckboxes.forEach(checkbox => {
    selectedTags.push(checkbox.value);
  });
  
  // Add custom tags
  const customTagsInput = document.querySelector('input[name="tags_custom"]');
  if (customTagsInput && customTagsInput.value.trim()) {
    const customTags = customTagsInput.value.split(',').map(s => s.trim()).filter(Boolean);
    selectedTags.push(...customTags);
  }
  
  // Update hidden tags field (if exists)
  const tagsHidden = document.querySelector('input[name="tags"]');
  if (tagsHidden) {
    tagsHidden.value = selectedTags.join(', ');
  }
}

/* ---------------------------
   Creating Listings (Enhanced)
   --------------------------- */
function handleNewListing(e) {
  e.preventDefault();
  if (!currentUser) { 
    showMessage('Trebuie să fii conectat pentru a crea un anunț.', 'error'); 
    return; 
  }

  const fd = new FormData(refs.newListingForm);
  
  // Handle mileage (custom vs predefined)
  let mileageValue = fd.get('mileage');
  if (mileageValue === 'custom') {
    mileageValue = fd.get('mileage_custom') || '';
  }
  
  // Collect tags from checkboxes and custom input
  const selectedTags = [];
  const tagCheckboxes = refs.newListingForm.querySelectorAll('input[type="checkbox"][name^="tag_"]:checked');
  tagCheckboxes.forEach(checkbox => {
    selectedTags.push(checkbox.value);
  });
  
  const customTags = (fd.get('tags_custom') || '').split(',').map(s => s.trim()).filter(Boolean);
  selectedTags.push(...customTags);
  
  const item = {
    id: 'id-' + Date.now(),
    title: (fd.get('title') || '').trim(),
    brand: (fd.get('brand') || '').trim(),
    model: (fd.get('model') || '').trim(),
    price: Number(fd.get('price')) || 0,
    price_eur: Number(fd.get('price_eur')) || null,
    year: fd.get('year') || '',
    mileage: mileageValue || '',
    body_type: fd.get('body_type') || '',
    color: fd.get('color') || '',
    seats: fd.get('seats') || null,
    transmission: fd.get('transmission') || '',
    fuel: fd.get('fuel') || '',
    drive_type: fd.get('drive_type') || '',
    engine_size: fd.get('engine_size') || '',
    condition: fd.get('condition') || '',
    previous_owners: fd.get('previous_owners') || '',
    location: fd.get('location') || '',
    contact: fd.get('contact') || '',
    description: fd.get('description') || '',
    // Include uploaded photos
    images: [...uploadedPhotos],
    // Combined tags from checkboxes and custom input
    tags: selectedTags,
    created_by: currentUser.email,
    created_at: new Date().toISOString()
  };

  // Validation
  if (!item.title || !item.price || !item.contact) {
    showMessage('Completează cel puțin titlul, prețul și contactul.', 'error');
    return;
  }

  listings.unshift(item);
  filteredListings = getVisibleListings();
  renderListings(filteredListings);
  
  // Trigger auto-save
  triggerAutoSave();

  showMessage('Anunț creat cu succes!', 'success');
  refs.newListingForm.reset();
  uploadedPhotos = [];
  refs.photoPreview.innerHTML = '';
  
  // Reset dynamic fields
  const mileageCustom = document.querySelector('input[name="mileage_custom"]');
  if (mileageCustom) {
    mileageCustom.style.display = 'none';
  }
}

/* ---------------------------
   Photo Upload Functionality
   --------------------------- */
function handleDragOver(e) {
  e.preventDefault();
  refs.photoUpload.classList.add('dragover');
}

function handlePhotoDrop(e) {
  e.preventDefault();
  refs.photoUpload.classList.remove('dragover');
  const files = e.dataTransfer.files;
  handlePhotoFiles(files);
}

function handlePhotoSelect(e) {
  const files = e.target.files;
  handlePhotoFiles(files);
}

function handlePhotoFiles(files) {
  if (!files || files.length === 0) return;
  
  const maxFiles = 10;
  const maxSize = 5 * 1024 * 1024; // 5MB
  
  if (uploadedPhotos.length + files.length > maxFiles) {
    showMessage(`Poți încărca maximum ${maxFiles} fotografii.`, 'error');
    return;
  }
  
  Array.from(files).forEach(file => {
    if (!file.type.startsWith('image/')) {
      showMessage(`${file.name} nu este o imagine validă.`, 'error');
      return;
    }
    
    if (file.size > maxSize) {
      showMessage(`${file.name} este prea mare. Maximum 5MB.`, 'error');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
      const base64 = e.target.result;
      uploadedPhotos.push(base64);
      renderPhotoPreview();
    };
    reader.readAsDataURL(file);
  });
}

function renderPhotoPreview() {
  refs.photoPreview.innerHTML = '';
  uploadedPhotos.forEach((photo, index) => {
    const photoItem = document.createElement('div');
    photoItem.className = 'photo-item';
    
    const img = document.createElement('img');
    img.src = photo;
    img.alt = `Fotografie ${index + 1}`;
    
    const removeBtn = document.createElement('button');
    removeBtn.className = 'photo-remove';
    removeBtn.innerHTML = '×';
    removeBtn.onclick = () => removePhoto(index);
    
    photoItem.appendChild(img);
    photoItem.appendChild(removeBtn);
    refs.photoPreview.appendChild(photoItem);
  });
}

function removePhoto(index) {
  uploadedPhotos.splice(index, 1);
  renderPhotoPreview();
}

/* ---------------------------
   Render / Search / Filters (Enhanced)
   --------------------------- */
function renderListings(items) {
  const grid = refs.listingsGrid;
  grid.innerHTML = '';
  
  // Filter listings based on user permissions
  const visibleItems = items ? getVisibleListings().filter(listing => 
    items.includes(listing)
  ) : getVisibleListings();
  
  if (!visibleItems || !visibleItems.length) {
    grid.innerHTML = '<div class="muted text-center">Nu există anunțuri.</div>';
    return;
  }

  visibleItems.forEach(item => {
    const card = document.createElement('div');
    card.className = 'listing';
    
    // Add status classes
    if (item.status === 'sold') {
      card.classList.add('sold');
    }
    
    card.onclick = () => handleListingClick(item);
    
    const img = document.createElement('img');
    img.src = (item.images && item.images[0]) || 'images/car-placeholder.jpg';
    img.alt = item.title || 'Mașină';
    
    // Add status indicator
    if (item.status === 'sold') {
      const statusBadge = document.createElement('div');
      statusBadge.className = 'listing-status sold';
      statusBadge.textContent = 'VÂNDUT';
      card.appendChild(statusBadge);
    } else if (item.status === 'private' && currentUser && currentUser.canPost === true) {
      const statusBadge = document.createElement('div');
      statusBadge.className = 'listing-status private';
      statusBadge.textContent = 'PRIVAT';
      card.appendChild(statusBadge);
    }
    
    const info = document.createElement('div');
    info.className = 'info';
    
    const title = document.createElement('h4');
    title.textContent = item.title;
    
    const meta = document.createElement('div');
    meta.className = 'muted';
    const metaParts = [];
    if (item.brand) metaParts.push(item.brand);
    if (item.model) metaParts.push(item.model);
    if (item.year) metaParts.push(item.year);
    if (item.location) metaParts.push(item.location);
    meta.textContent = metaParts.join(' • ');
    
    const price = document.createElement('div');
    price.className = 'price';
    
    if (item.status === 'sold') {
      price.innerHTML = `<s>${item.price} ${S.site?.defaultCurrency || 'MDL'}</s> <span class="muted">VÂNDUT</span>`;
    } else {
      price.textContent = `${item.price} ${S.site?.defaultCurrency || 'MDL'}`;
      if (item.price_eur) {
        price.textContent += ` / ${item.price_eur} EUR`;
      }
    }
    
    const tags = document.createElement('div');
    tags.className = 'tags';
    if (item.tags && item.tags.length) {
      item.tags.slice(0, 3).forEach(t => {
        const span = document.createElement('span');
        span.className = 'tag';
        span.textContent = t;
        tags.appendChild(span);
      });
      if (item.tags.length > 3) {
        const moreSpan = document.createElement('span');
        moreSpan.className = 'tag';
        moreSpan.textContent = `+${item.tags.length - 3}`;
        tags.appendChild(moreSpan);
      }
    }
    
    const contact = document.createElement('div');
    contact.className = 'muted';
    contact.innerHTML = `Contact: <a href="tel:${encodeURIComponent(item.contact)}" onclick="event.stopPropagation()">${item.contact}</a>`;

    info.appendChild(title);
    info.appendChild(meta);
    info.appendChild(price);
    info.appendChild(tags);
    info.appendChild(contact);

    card.appendChild(img);
    card.appendChild(info);
    grid.appendChild(card);
  });
}

function applyFilters() {
  const qText = (refs.searchInput.value || '').trim().toLowerCase();
  const tagFilter = (refs.tagFilterInput.value || '').split(',').map(s => s.trim()).filter(Boolean).map(s => s.toLowerCase());
  const result = listings.filter(it => {
    if (qText) {
      const hay = (it.title + ' ' + (it.brand || '') + ' ' + (it.model || '') + ' ' + (it.description || '')).toLowerCase();
      if (!hay.includes(qText)) return false;
    }
    if (tagFilter.length) {
      const lowerTags = (it.tags || []).map(t => t.toLowerCase());
      // require every filter tag to be present
      if (!tagFilter.every(f => lowerTags.includes(f))) return false;
    }
    return true;
  });
  renderListings(result);
}

function clearFilters() {
  refs.searchInput.value = '';
  refs.tagFilterInput.value = '';
  if (refs.priceMinInput) refs.priceMinInput.value = '';
  if (refs.priceMaxInput) refs.priceMaxInput.value = '';
  
  // Reset favorites filter
  showFavoritesOnly = false;
  const favBtn = q('favorites-filter');
  if (favBtn) {
    favBtn.textContent = '⭐ Doar favorite';
    favBtn.classList.remove('active');
  }
  
  // Reset sort to default
  const sortSelect = q('sort-select');
  if (sortSelect) {
    sortSelect.value = '';
  }
  
  filteredListings = getVisibleListings();
  renderListings(filteredListings);
}

/* ---------------------------
   Publish / Download / Import
   --------------------------- */
function downloadListingsJson() {
  // Trigger download of current listings array
  const blob = new Blob([JSON.stringify(listings, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'listings.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  q('admin-message').textContent = 'Fișierul listings.json a fost generat. Încarcă-l pe hosting pentru publicare.';
}

function saveToLocalStorage() {
  localStorage.setItem('sorauto_listings', JSON.stringify(listings));
  q('admin-message').textContent = 'Anunțurile au fost salvate în localStorage (browser).';
}

function loadFromLocalStorage() {
  const raw = localStorage.getItem('sorauto_listings');
  if (!raw) { alert('Nu există date salvate local.'); return; }
  try {
    listings = JSON.parse(raw);
    renderListings(listings);
    q('admin-message').textContent = 'Date încărcate din localStorage.';
  } catch (e) {
    alert('Eroare la încărcare localStorage: ' + e.message);
  }
}

function handleImportFile(e) {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = function(evt) {
    try {
      const data = JSON.parse(evt.target.result);
      if (!Array.isArray(data)) {
        alert('Fișier invalid: trebuie un array de listings.');
        return;
      }
      listings = data;
      renderListings(listings);
      q('admin-message').textContent = 'listings.json importat local pentru previzualizare.';
    } catch (err) {
      alert('Eroare la parsare JSON: ' + err.message);
    }
  };
  reader.readAsText(f);
}

/* ---------------------------
   Listing Click Handler
   --------------------------- */
function handleListingClick(item) {
  // Always open in modal popup
  openCarModal(item);
}

/* ---------------------------
   Car Detail Modal
   --------------------------- */
function openCarModal(item) {
  // Track current listing ID for comments
  window.currentListingId = item.id;
  
  // Set modal title
  refs.modalTitle.textContent = item.title;
  
  // Set main image
  const mainImage = (item.images && item.images[0]) || 'images/car-placeholder.jpg';
  refs.carMainImage.src = mainImage;
  refs.carMainImage.alt = item.title;
  
  // Set thumbnails
  refs.carThumbnails.innerHTML = '';
  if (item.images && item.images.length > 1) {
    item.images.forEach((imgSrc, index) => {
      const thumb = document.createElement('img');
      thumb.src = imgSrc;
      thumb.className = 'car-thumbnail';
      thumb.alt = `${item.title} ${index + 1}`;
      if (index === 0) thumb.classList.add('active');
      
      thumb.onclick = () => {
        refs.carMainImage.src = imgSrc;
        refs.carThumbnails.querySelectorAll('.car-thumbnail').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      };
      
      refs.carThumbnails.appendChild(thumb);
    });
  }
  
  // Set details
  q('detail-brand').textContent = item.brand || '-';
  q('detail-model').textContent = item.model || '-';
  q('detail-year').textContent = item.year || '-';
  q('detail-mileage').textContent = item.mileage ? `${item.mileage} km` : '-';
  q('detail-transmission').textContent = item.transmission || '-';
  q('detail-fuel').textContent = item.fuel || '-';
  q('detail-seats').textContent = item.seats || '-';
  q('detail-location').textContent = item.location || '-';
  
  // Set price
  q('detail-price').textContent = `${item.price} ${S.site?.defaultCurrency || 'MDL'}`;
  q('detail-price-eur').textContent = item.price_eur ? `${item.price_eur} EUR` : '';
  
  // Set description
  q('detail-description').textContent = item.description || 'Nicio descriere disponibilă.';
  
  // Set contact
  const contactLink = q('detail-contact');
  contactLink.textContent = item.contact;
  contactLink.href = item.contact.includes('@') ? `mailto:${item.contact}` : `tel:${item.contact}`;
  
  // Set tags
  const tagsContainer = q('detail-tags');
  tagsContainer.innerHTML = '';
  if (item.tags && item.tags.length) {
    item.tags.forEach(tag => {
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = tag;
      tagsContainer.appendChild(span);
    });
  }
  
  // Setup comments section
  setupCommentsSection(item.id);
  
  // Setup admin actions
  setupAdminActions(item);
  
  // Show modal
  refs.carModal.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function setupCommentsSection(listingId) {
  const commentForm = q('comment-form');
  const commentTextarea = q('new-comment-text');
  
  // Show/hide comment form based on login status
  if (currentUser) {
    commentForm.style.display = 'block';
    commentTextarea.placeholder = 'Scrie un comentariu...';
  } else {
    commentForm.style.display = 'none';
  }
  
  // Clear any existing comment text
  commentTextarea.value = '';
  
  // Render existing comments
  renderComments(listingId);
}

function closeModal() {
  refs.carModal.classList.remove('show');
  document.body.style.overflow = '';
}

/* ---------------------------
   Utility Functions
   --------------------------- */
function showMessage(text, type = 'info') {
  // Clear existing message
  refs.adminMessage.innerHTML = '';
  
  // Create new message
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${type}`;
  messageDiv.textContent = text;
  
  refs.adminMessage.appendChild(messageDiv);
  
  // Auto-hide after 5 seconds
  setTimeout(() => {
    if (messageDiv.parentNode) {
      messageDiv.parentNode.removeChild(messageDiv);
    }
  }, 5000);
}

function formatNumber(num) {
  return num ? num.toLocaleString('ro-RO') : '';
}

function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

/* ---------------------------
   Persistent Login System
   --------------------------- */
function saveLoginState(user) {
  try {
    const loginData = {
      email: user.email,
      name: user.name,
      canPost: user.canPost,
      phone: user.phone,
      loginTime: new Date().toISOString()
    };
    localStorage.setItem('sorauto_login_state', JSON.stringify(loginData));
  } catch (e) {
    console.warn('Failed to save login state:', e);
  }
}

function loadLoginState() {
  try {
    const saved = localStorage.getItem('sorauto_login_state');
    if (!saved) return null;
    
    const loginData = JSON.parse(saved);
    
    // Check if login is recent (within 30 days)
    const loginTime = new Date(loginData.loginTime);
    const daysSinceLogin = (Date.now() - loginTime.getTime()) / (1000 * 60 * 60 * 24);
    
    if (daysSinceLogin > 30) {
      // Login expired, clear it
      clearLoginState();
      return null;
    }
    
    // Find the user in registered users or predefined users
    const allUsers = [...(S.allowedUsers || []), ...registeredUsers];
    const user = allUsers.find(u => u.email === loginData.email);
    
    if (user) {
      return user;
    } else {
      // User not found, clear invalid login state
      clearLoginState();
      return null;
    }
  } catch (e) {
    console.warn('Failed to load login state:', e);
    clearLoginState();
    return null;
  }
}

function clearLoginState() {
  localStorage.removeItem('sorauto_login_state');
}

/* ---------------------------
   Automatic Saving System
   --------------------------- */
function autoSave() {
  if (!autoSaveEnabled) return;
  
  try {
    localStorage.setItem('sorauto_listings', JSON.stringify(listings));
    localStorage.setItem('sorauto_comments', JSON.stringify(comments));
    console.log('Auto-saved data to localStorage');
  } catch (e) {
    console.warn('Auto-save failed:', e);
  }
}

// Auto-save every 30 seconds
setInterval(autoSave, 30000);

// Auto-save when data changes
function triggerAutoSave() {
  // Debounced auto-save (wait 2 seconds after last change)
  clearTimeout(window.autoSaveTimeout);
  window.autoSaveTimeout = setTimeout(autoSave, 2000);
}

/* ---------------------------
   Comments System
   --------------------------- */
function loadComments() {
  const saved = localStorage.getItem('sorauto_comments');
  if (saved) {
    try {
      comments = JSON.parse(saved);
    } catch (e) {
      comments = {};
    }
  }
}

function saveComments() {
  localStorage.setItem('sorauto_comments', JSON.stringify(comments));
  triggerAutoSave();
}

function addComment(listingId, commentText) {
  if (!currentUser) {
    showMessage('Trebuie să fii conectat pentru a comenta.', 'error');
    return false;
  }
  
  if (!commentText.trim()) {
    showMessage('Comentariul nu poate fi gol.', 'error');
    return false;
  }
  
  if (!comments[listingId]) {
    comments[listingId] = [];
  }
  
  const comment = {
    id: 'comment-' + Date.now(),
    text: commentText.trim(),
    author: currentUser.name || currentUser.email,
    author_email: currentUser.email,
    created_at: new Date().toISOString(),
    replies: []
  };
  
  comments[listingId].push(comment);
  saveComments();
  return true;
}

function addReply(listingId, commentId, replyText) {
  if (!currentUser) {
    showMessage('Trebuie să fii conectat pentru a răspunde.', 'error');
    return false;
  }
  
  if (!replyText.trim()) {
    showMessage('Răspunsul nu poate fi gol.', 'error');
    return false;
  }
  
  const comment = comments[listingId]?.find(c => c.id === commentId);
  if (!comment) return false;
  
  const reply = {
    id: 'reply-' + Date.now(),
    text: replyText.trim(),
    author: currentUser.name || currentUser.email,
    author_email: currentUser.email,
    created_at: new Date().toISOString()
  };
  
  comment.replies.push(reply);
  saveComments();
  return true;
}

function renderComments(listingId) {
  const listingComments = comments[listingId] || [];
  const container = q('comments-container');
  
  if (!container) return;
  
  container.innerHTML = '';
  
  if (listingComments.length === 0) {
    container.innerHTML = '<div class="muted text-center">Nu există comentarii încă.</div>';
    return;
  }
  
  listingComments.forEach(comment => {
    const commentEl = document.createElement('div');
    commentEl.className = 'comment';
    commentEl.innerHTML = `
      <div class="comment-header">
        <strong>${comment.author}</strong>
        <span class="muted">${formatDate(comment.created_at)}</span>
      </div>
      <div class="comment-text">${escapeHtml(comment.text)}</div>
      <div class="comment-actions">
        ${currentUser ? `<button class="reply-btn" onclick="showReplyForm('${comment.id}')">Răspunde</button>` : ''}
      </div>
      <div id="reply-form-${comment.id}" class="reply-form hidden">
        <textarea placeholder="Scrie un răspuns..."></textarea>
        <div class="reply-actions">
          <button onclick="submitReply('${listingId}', '${comment.id}')">Trimite</button>
          <button onclick="hideReplyForm('${comment.id}')">Anulează</button>
        </div>
      </div>
      <div class="replies">${renderReplies(comment.replies)}</div>
    `;
    container.appendChild(commentEl);
  });
}

function renderReplies(replies) {
  if (!replies || replies.length === 0) return '';
  
  return replies.map(reply => `
    <div class="reply">
      <div class="comment-header">
        <strong>${reply.author}</strong>
        <span class="muted">${formatDate(reply.created_at)}</span>
      </div>
      <div class="comment-text">${escapeHtml(reply.text)}</div>
    </div>
  `).join('');
}

function showReplyForm(commentId) {
  const form = q(`reply-form-${commentId}`);
  if (form) {
    form.classList.remove('hidden');
    form.querySelector('textarea').focus();
  }
}

function hideReplyForm(commentId) {
  const form = q(`reply-form-${commentId}`);
  if (form) {
    form.classList.add('hidden');
    form.querySelector('textarea').value = '';
  }
}

function submitReply(listingId, commentId) {
  const form = q(`reply-form-${commentId}`);
  const textarea = form?.querySelector('textarea');
  const replyText = textarea?.value.trim();
  
  if (replyText && addReply(listingId, commentId, replyText)) {
    renderComments(listingId);
    showMessage('Răspuns adăugat!', 'success');
  }
}

function submitComment(listingId) {
  const textarea = q('new-comment-text');
  const commentText = textarea?.value.trim();
  
  if (commentText && addComment(listingId, commentText)) {
    renderComments(listingId);
    textarea.value = '';
    showMessage('Comentariu adăugat!', 'success');
  }
}

function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString('ro-RO') + ' ' + date.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/* ---------------------------
   Admin Listing Management
   --------------------------- */
let editingListingId = null;

function setupAdminActions(item) {
  const adminActions = q('admin-actions');
  const editBtn = q('edit-listing-btn');
  const toggleSoldBtn = q('toggle-sold-btn');
  const togglePrivateBtn = q('toggle-private-btn');
  const deleteBtn = q('delete-listing-btn');
  
  // Show admin actions only for admin users
  if (currentUser && currentUser.canPost === true) {
    adminActions.classList.remove('hidden');
    
    // Update button states based on listing status
    toggleSoldBtn.textContent = item.status === 'sold' ? '↩️ Marchează ca disponibil' : '✅ Marchează ca vândut';
    togglePrivateBtn.textContent = item.status === 'private' ? '👁️ Fă public' : '🔒 Setează privat';
    
    // Wire up event handlers
    editBtn.onclick = () => openEditModal(item);
    toggleSoldBtn.onclick = () => toggleListingSold(item.id);
    togglePrivateBtn.onclick = () => toggleListingPrivate(item.id);
    deleteBtn.onclick = () => deleteListing(item.id);
  } else {
    adminActions.classList.add('hidden');
  }
}

function openEditModal(item) {
  editingListingId = item.id;
  
  // Populate edit form
  q('edit-title').value = item.title || '';
  q('edit-brand').value = item.brand || '';
  q('edit-model').value = item.model || '';
  q('edit-price').value = item.price || '';
  q('edit-price-eur').value = item.price_eur || '';
  q('edit-year').value = item.year || '';
  q('edit-mileage').value = item.mileage || '';
  q('edit-seats').value = item.seats || '';
  q('edit-transmission').value = item.transmission || 'Manual';
  q('edit-fuel').value = item.fuel || 'Motorină';
  q('edit-location').value = item.location || '';
  q('edit-contact').value = item.contact || '';
  q('edit-tags').value = (item.tags || []).join(', ');
  q('edit-description').value = item.description || '';
  
  // Setup edit modal event handlers
  const editModal = q('edit-modal');
  const editForm = q('edit-listing-form');
  const editModalClose = q('edit-modal-close');
  const cancelEditBtn = q('cancel-edit-btn');
  
  // Remove existing event handlers
  editForm.onsubmit = null;
  editModalClose.onclick = null;
  cancelEditBtn.onclick = null;
  
  // Add new event handlers
  editForm.onsubmit = handleEditListing;
  editModalClose.onclick = closeEditModal;
  cancelEditBtn.onclick = closeEditModal;
  
  // Show edit modal
  editModal.classList.add('show');
}

function closeEditModal() {
  const editModal = q('edit-modal');
  editModal.classList.remove('show');
  editingListingId = null;
  q('edit-message').innerHTML = '';
}

function handleEditListing(e) {
  e.preventDefault();
  
  if (!editingListingId) return;
  
  const listingIndex = listings.findIndex(l => l.id === editingListingId);
  if (listingIndex === -1) {
    showEditMessage('Anunțul nu a fost găsit.', 'error');
    return;
  }
  
  const fd = new FormData(q('edit-listing-form'));
  const originalListing = listings[listingIndex];
  
  // Update listing with new data
  listings[listingIndex] = {
    ...originalListing,
    title: (fd.get('title') || '').trim(),
    brand: (fd.get('brand') || '').trim(),
    model: (fd.get('model') || '').trim(),
    price: Number(fd.get('price')) || 0,
    price_eur: Number(fd.get('price_eur')) || null,
    year: fd.get('year') || '',
    mileage: fd.get('mileage') || '',
    seats: Number(fd.get('seats')) || null,
    transmission: fd.get('transmission') || '',
    fuel: fd.get('fuel') || '',
    location: fd.get('location') || '',
    contact: fd.get('contact') || '',
    description: fd.get('description') || '',
    tags: (fd.get('tags') || '').split(',').map(s => s.trim()).filter(Boolean),
    updated_at: new Date().toISOString()
  };
  
  // Validation
  if (!listings[listingIndex].title || !listings[listingIndex].price || !listings[listingIndex].contact) {
    showEditMessage('Completează cel puțin titlul, prețul și contactul.', 'error');
    return;
  }
  
  triggerAutoSave();
  renderListings(getVisibleListings());
  closeEditModal();
  closeModal();
  showMessage('Anunț actualizat cu succes!', 'success');
}

function toggleListingSold(listingId) {
  const listing = listings.find(l => l.id === listingId);
  if (!listing) return;
  
  listing.status = listing.status === 'sold' ? 'active' : 'sold';
  listing.updated_at = new Date().toISOString();
  
  triggerAutoSave();
  renderListings(getVisibleListings());
  closeModal();
  
  const message = listing.status === 'sold' ? 'Anunț marcat ca vândut!' : 'Anunț marcat ca disponibil!';
  showMessage(message, 'success');
}

function toggleListingPrivate(listingId) {
  const listing = listings.find(l => l.id === listingId);
  if (!listing) return;
  
  listing.status = listing.status === 'private' ? 'active' : 'private';
  listing.updated_at = new Date().toISOString();
  
  triggerAutoSave();
  renderListings(getVisibleListings());
  closeModal();
  
  const message = listing.status === 'private' ? 'Anunț setat ca privat!' : 'Anunț făcut public!';
  showMessage(message, 'success');
}

function deleteListing(listingId) {
  if (!confirm('Ești sigur că vrei să ștergi acest anunț? Această acțiune nu poate fi anulată.')) {
    return;
  }
  
  const listingIndex = listings.findIndex(l => l.id === listingId);
  if (listingIndex === -1) return;
  
  // Remove listing
  listings.splice(listingIndex, 1);
  
  // Remove associated comments
  delete comments[listingId];
  saveComments();
  
  triggerAutoSave();
  renderListings(getVisibleListings());
  closeModal();
  showMessage('Anunț șters cu succes!', 'success');
}

function getVisibleListings() {
  // Admin can see all listings, regular users only see active and sold (not private)
  if (currentUser && currentUser.canPost === true) {
    return listings; // Admin sees everything
  }
  
  return listings.filter(listing => {
    return !listing.status || listing.status === 'active' || listing.status === 'sold';
  });
}

function showEditMessage(text, type = 'info') {
  const messageContainer = q('edit-message');
  messageContainer.innerHTML = '';
  
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${type}`;
  messageDiv.textContent = text;
  
  messageContainer.appendChild(messageDiv);
  
  setTimeout(() => {
    if (messageDiv.parentNode) {
      messageDiv.parentNode.removeChild(messageDiv);
    }
  }, 5000);
}

/* ---------------------------
   Load remote listings.json (if available)
   --------------------------- */
async function loadListingsFromDataPath() {
  if (!S.dataPath) return;
  try {
    const res = await fetch(S.dataPath, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data)) listings = data;
  } catch (err) {
    // ignore
  }
}

/* ---------------------------
   Boot
   --------------------------- */
/* ---------------------------
   Sorting and Filtering Enhanced
   --------------------------- */
let showFavoritesOnly = false;

function handleSort(e) {
  const sortBy = e.target.value;
  let sortedListings = [...filteredListings];
  
  switch (sortBy) {
    case 'price-asc':
      sortedListings.sort((a, b) => (a.price || 0) - (b.price || 0));
      break;
    case 'price-desc':
      sortedListings.sort((a, b) => (b.price || 0) - (a.price || 0));
      break;
    case 'year-desc':
      sortedListings.sort((a, b) => (b.year || 0) - (a.year || 0));
      break;
    case 'year-asc':
      sortedListings.sort((a, b) => (a.year || 0) - (b.year || 0));
      break;
    case 'newest':
      sortedListings.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      break;
    case 'oldest':
      sortedListings.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      break;
    case 'views-desc':
      sortedListings.sort((a, b) => getViewCount(b.id) - getViewCount(a.id));
      break;
    default:
      // No sorting
      break;
  }
  
  renderListings(sortedListings);
}

function toggleFavoritesFilter() {
  showFavoritesOnly = !showFavoritesOnly;
  const favBtn = q('favorites-filter');
  if (favBtn) {
    favBtn.textContent = showFavoritesOnly ? '⭐ Toate anunțurile' : '⭐ Doar favorite';
    favBtn.classList.toggle('active', showFavoritesOnly);
  }
  applyFilters();
}

function getFilteredListings() {
  let items = getVisibleListings();
  
  // Apply text, tag, and price filters
  const qText = (refs.searchInput.value || '').trim().toLowerCase();
  const tagFilter = (refs.tagFilterInput.value || '').split(',').map(s => s.trim()).filter(Boolean).map(s => s.toLowerCase());
  const priceMin = refs.priceMinInput ? Number(refs.priceMinInput.value) || 0 : 0;
  const priceMax = refs.priceMaxInput ? Number(refs.priceMaxInput.value) || Infinity : Infinity;
  
  items = items.filter(it => {
    // Text search
    if (qText) {
      const hay = (it.title + ' ' + (it.brand || '') + ' ' + (it.model || '') + ' ' + (it.description || '')).toLowerCase();
      if (!hay.includes(qText)) return false;
    }
    
    // Tag filter
    if (tagFilter.length) {
      const lowerTags = (it.tags || []).map(t => t.toLowerCase());
      if (!tagFilter.every(f => lowerTags.includes(f))) return false;
    }
    
    // Price range filter
    const itemPrice = it.price || 0;
    if (priceMin > 0 && itemPrice < priceMin) return false;
    if (priceMax < Infinity && itemPrice > priceMax) return false;
    
    return true;
  });
  
  // Apply favorites filter
  if (showFavoritesOnly && currentUser) {
    items = items.filter(item => isFavorite(item.id));
  }
  
  return items;
}

/* ---------------------------
   Mobile Features Enhancement
   --------------------------- */
function setupMobileFeatures() {
  // Touch gesture support
  setupTouchGestures();
  
  // Pull to refresh
  setupPullToRefresh();
  
  // Mobile swipe navigation
  setupMobileSwipe();
  
  // Improved touch interactions
  optimizeTouchInteractions();
}

function setupTouchGestures() {
  let touchStartX = 0;
  let touchStartY = 0;
  let touchEndX = 0;
  let touchEndY = 0;
  
  document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });
  
  document.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    handleGesture();
  }, { passive: true });
  
  function handleGesture() {
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    const minSwipeDistance = 100;
    
    // Horizontal swipe for modal navigation
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
      if (refs.carModal.classList.contains('show')) {
        if (deltaX > 0) {
          // Swipe right - previous image
          navigateCarImage(-1);
        } else {
          // Swipe left - next image
          navigateCarImage(1);
        }
      }
    }
  }
}

function navigateCarImage(direction) {
  const thumbnails = refs.carThumbnails.querySelectorAll('.car-thumbnail');
  if (thumbnails.length <= 1) return;
  
  const activeThumb = refs.carThumbnails.querySelector('.car-thumbnail.active');
  let activeIndex = Array.from(thumbnails).indexOf(activeThumb);
  
  if (activeIndex === -1) activeIndex = 0;
  
  let newIndex = activeIndex + direction;
  if (newIndex < 0) newIndex = thumbnails.length - 1;
  if (newIndex >= thumbnails.length) newIndex = 0;
  
  thumbnails[newIndex].click();
}

function setupPullToRefresh() {
  let startY = 0;
  let pullDistance = 0;
  let isPulling = false;
  const threshold = 100;
  
  // Create pull indicator
  const pullIndicator = document.createElement('div');
  pullIndicator.id = 'pull-indicator';
  pullIndicator.innerHTML = '↓ Trage pentru a reîmprospăta';
  pullIndicator.style.cssText = `
    position: fixed;
    top: -60px;
    left: 0;
    width: 100%;
    height: 60px;
    background: var(--primary-color);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.3s ease;
    z-index: 1000;
  `;
  document.body.appendChild(pullIndicator);
  
  document.addEventListener('touchstart', (e) => {
    if (window.scrollY <= 0) {
      startY = e.touches[0].clientY;
      isPulling = true;
    }
  }, { passive: true });
  
  document.addEventListener('touchmove', (e) => {
    if (!isPulling || window.scrollY > 0) return;
    
    pullDistance = e.touches[0].clientY - startY;
    if (pullDistance > 0) {
      e.preventDefault();
      const progress = Math.min(pullDistance / threshold, 1);
      pullIndicator.style.transform = `translateY(${progress * 60}px)`;
      
      if (pullDistance > threshold) {
        pullIndicator.innerHTML = '↑ Eliberează pentru a reîmprospăta';
      } else {
        pullIndicator.innerHTML = '↓ Trage pentru a reîmprospăta';
      }
    }
  }, { passive: false });
  
  document.addEventListener('touchend', () => {
    if (isPulling && pullDistance > threshold) {
      // Trigger refresh
      refreshListings();
    }
    
    // Reset pull state
    isPulling = false;
    pullDistance = 0;
    pullIndicator.style.transform = 'translateY(-60px)';
    pullIndicator.innerHTML = '↓ Trage pentru a reîmprospăta';
  }, { passive: true });
}

function refreshListings() {
  // Show loading state
  const pullIndicator = q('pull-indicator');
  if (pullIndicator) {
    pullIndicator.innerHTML = '🔄 Se reîmprospătează...';
    pullIndicator.style.transform = 'translateY(0)';
  }
  
  // Simulate refresh delay
  setTimeout(async () => {
    await loadListingsFromDataPath();
    filteredListings = getVisibleListings();
    renderListings(filteredListings);
    
    if (pullIndicator) {
      pullIndicator.style.transform = 'translateY(-60px)';
      pullIndicator.innerHTML = '✓ Reîmprospătat!';
      
      setTimeout(() => {
        pullIndicator.innerHTML = '↓ Trage pentru a reîmprospăta';
      }, 1000);
    }
  }, 1000);
}

function setupMobileSwipe() {
  // Add swipe support for modal image navigation on mobile
  if ('ontouchstart' in window) {
    refs.carMainImage.style.touchAction = 'pan-y';
  }
}

function optimizeTouchInteractions() {
  // Add better touch feedback for interactive elements
  const interactiveElements = document.querySelectorAll('button, .listing, .car-thumbnail, .tag, a');
  
  interactiveElements.forEach(el => {
    el.addEventListener('touchstart', function() {
      this.style.opacity = '0.7';
    }, { passive: true });
    
    el.addEventListener('touchend', function() {
      this.style.opacity = '';
    }, { passive: true });
    
    el.addEventListener('touchcancel', function() {
      this.style.opacity = '';
    }, { passive: true });
  });
}

/* ---------------------------
   Enhanced Modal Features
   --------------------------- */
function openCarModal(item) {
  // Increment view count
  incrementViewCount(item.id);
  
  // Track current listing ID for comments and favorites
  window.currentListingId = item.id;
  
  // Set modal title
  refs.modalTitle.textContent = item.title;
  
  // Set main image
  const mainImage = (item.images && item.images[0]) || 'images/car-placeholder.jpg';
  refs.carMainImage.src = mainImage;
  refs.carMainImage.alt = item.title;
  
  // Set thumbnails with enhanced navigation
  refs.carThumbnails.innerHTML = '';
  if (item.images && item.images.length > 1) {
    item.images.forEach((imgSrc, index) => {
      const thumb = document.createElement('img');
      thumb.src = imgSrc;
      thumb.className = 'car-thumbnail';
      thumb.alt = `${item.title} ${index + 1}`;
      if (index === 0) thumb.classList.add('active');
      
      thumb.onclick = () => {
        refs.carMainImage.src = imgSrc;
        refs.carThumbnails.querySelectorAll('.car-thumbnail').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      };
      
      refs.carThumbnails.appendChild(thumb);
    });
  }
  
  // Set details with translations
  q('detail-brand').textContent = item.brand || '-';
  q('detail-model').textContent = item.model || '-';
  q('detail-year').textContent = item.year || '-';
  q('detail-mileage').textContent = item.mileage ? `${item.mileage} km` : '-';
  q('detail-transmission').textContent = t(item.transmission?.toLowerCase()) || item.transmission || '-';
  q('detail-fuel').textContent = t(item.fuel?.toLowerCase()) || item.fuel || '-';
  q('detail-seats').textContent = item.seats || '-';
  q('detail-location').textContent = item.location || '-';
  
  // Set price
  q('detail-price').textContent = `${item.price} ${S.site?.defaultCurrency || 'MDL'}`;
  q('detail-price-eur').textContent = item.price_eur ? `${item.price_eur} EUR` : '';
  
  // Set description
  q('detail-description').textContent = item.description || t('noDescription') || 'Nicio descriere disponibilă.';
  
  // Set contact
  const contactLink = q('detail-contact');
  contactLink.textContent = item.contact;
  contactLink.href = item.contact.includes('@') ? `mailto:${item.contact}` : `tel:${item.contact}`;
  
  // Set tags
  const tagsContainer = q('detail-tags');
  tagsContainer.innerHTML = '';
  if (item.tags && item.tags.length) {
    item.tags.forEach(tag => {
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = tag;
      tagsContainer.appendChild(span);
    });
  }
  
  // Set view count
  const viewCountEl = q('view-count');
  if (viewCountEl) {
    const count = getViewCount(item.id);
    viewCountEl.textContent = `${count} ${t('views')}`;
  }
  
  // Setup favorite button
  setupFavoriteButton(item.id);
  
  // Setup comments section
  setupCommentsSection(item.id);
  
  // Setup admin actions
  setupAdminActions(item);
  
  // Show modal
  refs.carModal.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function setupFavoriteButton(listingId) {
  const favoriteBtn = q('favorite-btn');
  if (!favoriteBtn) return;
  
  if (currentUser) {
    favoriteBtn.style.display = 'block';
    const isFav = isFavorite(listingId);
    favoriteBtn.innerHTML = isFav ? '❤️ ' + t('removeFromFavorites') : '🤍 ' + t('addToFavorites');
    favoriteBtn.onclick = () => {
      toggleFavorite(listingId);
      setupFavoriteButton(listingId); // Update button immediately
    };
  } else {
    favoriteBtn.style.display = 'none';
  }
}

/* ---------------------------
   Social Sharing Features
   --------------------------- */
function shareListingFacebook(item) {
  const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote=${encodeURIComponent(item.title + ' - ' + item.price + ' MDL')}`;
  window.open(url, '_blank', 'width=600,height=400');
}

function shareListingWhatsApp(item) {
  const text = `${item.title}\n${item.price} MDL\n${item.contact}\n${window.location.href}`;
  const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

function shareListingCopy(item) {
  const text = `${item.title}\n${item.price} MDL\nContact: ${item.contact}\n${window.location.href}`;
  
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      showMessage('Link copiat în clipboard!', 'success');
    }).catch(() => {
      fallbackCopyToClipboard(text);
    });
  } else {
    fallbackCopyToClipboard(text);
  }
}

function fallbackCopyToClipboard(text) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  
  try {
    document.execCommand('copy');
    showMessage('Link copiat în clipboard!', 'success');
  } catch (err) {
    showMessage('Eroare la copierea linkului.', 'error');
  }
  
  document.body.removeChild(textArea);
}

/* ---------------------------
   Listing Expiration System
   --------------------------- */
function checkExpiredListings() {
  const now = Date.now();
  const expirationDays = 30; // Listings expire after 30 days
  
  listings.forEach(listing => {
    if (!listing.created_at) return;
    
    const createdDate = new Date(listing.created_at).getTime();
    const daysSinceCreated = (now - createdDate) / (1000 * 60 * 60 * 24);
    
    if (daysSinceCreated > expirationDays && listing.status !== 'expired') {
      listing.status = 'expired';
      listing.expired_at = new Date().toISOString();
    }
  });
}

/* ---------------------------
   Negotiation System
   --------------------------- */
function openNegotiationModal(listingId) {
  if (!currentUser) {
    showMessage('Trebuie să fii conectat pentru a negocia.', 'error');
    return;
  }
  
  const listing = listings.find(l => l.id === listingId);
  if (!listing) return;
  
  // Create negotiation modal content
  const modalContent = `
    <div class="negotiation-modal">
      <h3>Negociază pentru: ${escapeHtml(listing.title)}</h3>
      <p><strong>Preț actual:</strong> ${listing.price} MDL</p>
      <div class="form-group">
        <label for="offer-price">Oferta ta (MDL):</label>
        <input type="number" id="offer-price" min="1" max="${listing.price}" placeholder="Introdu oferta...">
      </div>
      <div class="form-group">
        <label for="offer-message">Mesaj (opțional):</label>
        <textarea id="offer-message" placeholder="Adaugă un mesaj pentru vânzător..."></textarea>
      </div>
      <div class="form-actions">
        <button onclick="submitNegotiation('${listingId}')">Trimite oferta</button>
        <button onclick="closeNegotiationModal()">Anulează</button>
      </div>
    </div>
  `;
  
  // Show in existing modal or create new overlay
  showCustomModal(modalContent);
}

function submitNegotiation(listingId) {
  const offerPrice = Number(q('offer-price').value);
  const message = q('offer-message').value.trim();
  
  if (!offerPrice || offerPrice <= 0) {
    showMessage('Introdu o ofertă validă.', 'error');
    return;
  }
  
  const listing = listings.find(l => l.id === listingId);
  if (offerPrice >= listing.price) {
    showMessage('Oferta trebuie să fie mai mică decât prețul curent.', 'error');
    return;
  }
  
  // Store negotiation (in real app, this would go to backend)
  const negotiation = {
    id: 'neg-' + Date.now(),
    listingId,
    buyerEmail: currentUser.email,
    buyerName: currentUser.name || currentUser.email,
    offerPrice,
    message,
    status: 'pending',
    created_at: new Date().toISOString()
  };
  
  // Save to localStorage for demo
  let negotiations = JSON.parse(localStorage.getItem('sorauto_negotiations') || '[]');
  negotiations.push(negotiation);
  localStorage.setItem('sorauto_negotiations', JSON.stringify(negotiations));
  
  closeCustomModal();
  showMessage('Oferta a fost trimisă!', 'success');
}

function showCustomModal(content) {
  const overlay = document.createElement('div');
  overlay.className = 'custom-modal-overlay';
  overlay.innerHTML = `
    <div class="custom-modal-content">
      <span class="custom-modal-close" onclick="closeCustomModal()">&times;</span>
      ${content}
    </div>
  `;
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
}

function closeCustomModal() {
  const overlay = document.querySelector('.custom-modal-overlay');
  if (overlay) {
    overlay.remove();
    document.body.style.overflow = '';
  }
}

function closeNegotiationModal() {
  closeCustomModal();
}

/* ---------------------------
   Comparison System
   --------------------------- */
let comparisonList = [];

function addToComparison(listingId) {
  if (comparisonList.length >= 3) {
    showMessage('Poți compara maximum 3 mașini.', 'error');
    return;
  }
  
  if (comparisonList.includes(listingId)) {
    showMessage('Mașina este deja în comparație.', 'error');
    return;
  }
  
  comparisonList.push(listingId);
  updateComparisonUI();
  showMessage('Adăugat la comparație!', 'success');
}

function removeFromComparison(listingId) {
  const index = comparisonList.indexOf(listingId);
  if (index > -1) {
    comparisonList.splice(index, 1);
    updateComparisonUI();
  }
}

function updateComparisonUI() {
  const compareBtn = q('compare-btn');
  if (compareBtn) {
    compareBtn.style.display = comparisonList.length > 0 ? 'block' : 'none';
    compareBtn.textContent = `Compară (${comparisonList.length})`;
  }
}

function openComparisonModal() {
  if (comparisonList.length < 2) {
    showMessage('Adaugă cel puțin 2 mașini pentru comparație.', 'error');
    return;
  }
  
  const compareListings = comparisonList.map(id => listings.find(l => l.id === id)).filter(Boolean);
  
  const comparisonHTML = `
    <div class="comparison-modal">
      <h3>Compară Mașini</h3>
      <div class="comparison-table">
        <div class="comparison-row">
          <div class="comparison-label">Mașină</div>
          ${compareListings.map(l => `<div class="comparison-item"><strong>${escapeHtml(l.title)}</strong></div>`).join('')}
        </div>
        <div class="comparison-row">
          <div class="comparison-label">Preț</div>
          ${compareListings.map(l => `<div class="comparison-item">${l.price} MDL</div>`).join('')}
        </div>
        <div class="comparison-row">
          <div class="comparison-label">An</div>
          ${compareListings.map(l => `<div class="comparison-item">${l.year || '-'}</div>`).join('')}
        </div>
        <div class="comparison-row">
          <div class="comparison-label">Kilometraj</div>
          ${compareListings.map(l => `<div class="comparison-item">${l.mileage || '-'}</div>`).join('')}
        </div>
        <div class="comparison-row">
          <div class="comparison-label">Combustibil</div>
          ${compareListings.map(l => `<div class="comparison-item">${l.fuel || '-'}</div>`).join('')}
        </div>
        <div class="comparison-row">
          <div class="comparison-label">Transmisie</div>
          ${compareListings.map(l => `<div class="comparison-item">${l.transmission || '-'}</div>`).join('')}
        </div>
      </div>
      <div class="comparison-actions">
        <button onclick="clearComparison()">Curăță comparația</button>
        <button onclick="closeCustomModal()">Închide</button>
      </div>
    </div>
  `;
  
  showCustomModal(comparisonHTML);
}

function clearComparison() {
  comparisonList = [];
  updateComparisonUI();
  closeCustomModal();
  showMessage('Comparația a fost curățată.', 'info');
}

/* ---------------------------
   Updated applyFilters to use new filtering
   --------------------------- */
function applyFilters() {
  filteredListings = getFilteredListings();
  renderListings(filteredListings);
}

document.addEventListener('DOMContentLoaded', init);
