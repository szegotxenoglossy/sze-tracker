// ==================== FIREBASE SETUP ====================
const firebaseConfig = {
  apiKey: "AIzaSyDZw_xqiWC3uDwnrmVe2jRJwHHzb2zdIXs",
  authDomain: "sze-tracker.firebaseapp.com",
  projectId: "sze-tracker",
  storageBucket: "sze-tracker.firebasestorage.app",
  messagingSenderId: "1074609826367",
  appId: "1:1074609826367:web:de0e1df1810f8dc2bc668a",
  measurementId: "G-R1T6671S3R"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const googleProvider = new firebase.auth.GoogleAuthProvider();

let currentUser = null;

async function syncToCloud() {
  if (!currentUser) return;
  try {
    await db.collection('users').doc(currentUser.uid).set({
      movies,
      books,
      todos,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
  } catch (err) {
    console.error('Gagal sync ke Firebase:', err);
  }
}

async function loadFromCloud(uid) {
  try {
    const doc = await db.collection('users').doc(uid).get();
    if (doc.exists) {
      const data = doc.data();
      if (Array.isArray(data.movies)) movies = data.movies;
      if (Array.isArray(data.books)) books = data.books;
      if (Array.isArray(data.todos)) todos = data.todos;
      localStorage.setItem('watchedMovies', JSON.stringify(movies));
      localStorage.setItem('trackedBooks', JSON.stringify(books));
      localStorage.setItem('trackedTodos', JSON.stringify(todos));
      renderMovies();
      renderBooks();
      renderTodos();
    } else {
      // Upload data lokal pertama kali saat user baru login
      await syncToCloud();
    }
  } catch (err) {
    console.error('Gagal mengambil data dari Firebase:', err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const loginBtn = document.getElementById('login-btn');
  const logoutBtn = document.getElementById('logout-btn');
  const userInfo = document.getElementById('user-info');
  const userPhoto = document.getElementById('user-photo');
  const userName = document.getElementById('user-name');

  if (loginBtn) {
    loginBtn.addEventListener('click', () => {
      auth.signInWithPopup(googleProvider).catch((err) => {
        alert('Gagal login: ' + err.message);
      });
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      auth.signOut();
    });
  }

  auth.onAuthStateChanged((user) => {
    currentUser = user;
    if (user) {
      loginBtn.hidden = true;
      userInfo.hidden = false;
      userPhoto.src = user.photoURL || '';
      userName.textContent = user.displayName ? user.displayName.split(' ')[0] : 'User';
      loadFromCloud(user.uid);
    } else {
      loginBtn.hidden = false;
      userInfo.hidden = true;
    }
  });
});

// ==================== GLOBAL STATE & I18N ====================
let currentLang = localStorage.getItem('movieTrackerLang') || 'id';
let activeTab = localStorage.getItem('personalTrackerTab') || 'movies';

const countryFlags = {
  'K-Drama': '🇰🇷',
  'C-Drama': '🇨🇳',
  'Amerika': '🇺🇸',
  'Spanyol': '🇪🇸',
  'Jepang': '🇯🇵',
  'Thailand': '🇹🇭',
  'Indonesia': '🇮🇩',
  'Inggris': '🇬🇧',
  'Lainnya': '🌍'
};

const translations = {
  id: {
    tabMovies: '🎬 Movies',
    tabBooks: '📚 Books',
    tabTodo: '✅ To-Do',
    movieSubtitle: 'Catat semua film & series yang sudah kamu tonton',
    titlePlaceholder: 'Judul film / series...',
    countryDefault: 'Negara / Asal',
    yearPlaceholder: 'Tahun (opsional)',
    episodesPlaceholder: 'Episode (opsional)',
    ratingPlaceholder: 'Rating (0.5 - 10)',
    genreLabel: 'Pilih Genre (bisa lebih dari 1):',
    genreError: 'Pilih minimal 1 genre dulu ya!',
    reviewPlaceholder: 'Kesan atau review singkat (opsional)...',
    addBtn: '+ Tambah ke List',
    saveBtn: 'Simpan Perubahan',
    cancelBtn: 'Batal',
    searchPlaceholder: 'Cari judul film...',
    allCountries: 'Semua Negara',
    allGenres: 'Semua Genre',
    sortNewest: 'Urutkan: Terbaru Ditambah',
    sortAZ: 'Judul: A - Z',
    sortZA: 'Judul: Z - A',
    sortYearDesc: 'Tahun: Terbaru',
    sortYearAsc: 'Tahun: Terlama',
    movieStatsPrefix: 'Total ditonton:',
    titlesSuffix: 'judul',
    yearEmpty: 'Tahun tidak diisi',
    epSuffix: 'eps',
    editBtn: 'Edit',
    deleteBtn: 'Hapus',
    movieEmptyNone: 'Belum ada film yang dicatat. Yuk tambah film pertamamu di atas! ✨',
    movieEmptyFiltered: 'Film tidak ditemukan dengan filter saat ini.',
    countries: { 'Amerika': 'Amerika', 'Spanyol': 'Spanyol', 'Jepang': 'Jepang', 'Inggris': 'Inggris', 'Lainnya': 'Lainnya' },

    // Books
    bookSubtitle: 'Catat semua buku yang sudah atau sedang kamu baca',
    bookTitlePh: 'Judul buku...',
    bookAuthorPh: 'Penulis (Author)...',
    bookPagesPh: 'Halaman (opsional)',
    bookIsbnPh: 'ISBN (opsional)',
    bookReviewPh: 'Catatan atau review singkat (opsional)...',
    bookAddBtn: '+ Tambah Buku',
    bookSearchPh: 'Cari judul, penulis, atau ISBN...',
    allStatuses: 'Semua Status',
    statusFinished: 'Selesai Dibaca',
    statusReading: 'Sedang Dibaca',
    statusWishlist: 'Wishlist',
    bookSortPages: 'Halaman: Terbanyak',
    bookStatsPrefix: 'Total buku:',
    pagesSuffix: 'hal',
    isbnLabel: 'ISBN:',
    bookEmptyNone: 'Belum ada buku yang dicatat. Yuk tambah buku pertamamu di atas! 📖',
    bookEmptyFiltered: 'Buku tidak ditemukan dengan filter saat ini.',

    // To-Do
    todoSubtitle: 'Atur tugas & kegiatan harianmu dengan rapi',
    todoTextPh: 'Tulis tugas baru...',
    todoHigh: '🔴 Prioritas Tinggi',
    todoMedium: '🟡 Prioritas Sedang',
    todoLow: '🟢 Prioritas Rendah',
    prioLabelHigh: 'Tinggi',
    prioLabelMedium: 'Sedang',
    prioLabelLow: 'Rendah',
    todoAddBtn: '+ Tambah Tugas',
    todoAll: 'Semua',
    todoActive: 'Belum Selesai',
    todoDone: 'Selesai',
    todoEmpty: 'Belum ada tugas di daftar ini. ✨',
    todoStats: (done, total) => `${done} selesai dari ${total} tugas`
  },
  en: {
    tabMovies: '🎬 Movies',
    tabBooks: '📚 Books',
    tabTodo: '✅ To-Do',
    movieSubtitle: 'Track all the movies & series you have watched',
    titlePlaceholder: 'Movie / series title...',
    countryDefault: 'Country / Origin',
    yearPlaceholder: 'Year (optional)',
    episodesPlaceholder: 'Episodes (optional)',
    ratingPlaceholder: 'Rating (0.5 - 10)',
    genreLabel: 'Select Genre (multiple allowed):',
    genreError: 'Please select at least 1 genre!',
    reviewPlaceholder: 'Short review or thoughts (optional)...',
    addBtn: '+ Add to List',
    saveBtn: 'Save Changes',
    cancelBtn: 'Cancel',
    searchPlaceholder: 'Search movie title...',
    allCountries: 'All Countries',
    allGenres: 'All Genres',
    sortNewest: 'Sort: Recently Added',
    sortAZ: 'Title: A - Z',
    sortZA: 'Title: Z - A',
    sortYearDesc: 'Year: Newest',
    sortYearAsc: 'Year: Oldest',
    movieStatsPrefix: 'Total watched:',
    titlesSuffix: 'titles',
    yearEmpty: 'Year not set',
    epSuffix: 'eps',
    editBtn: 'Edit',
    deleteBtn: 'Delete',
    movieEmptyNone: 'No movies recorded yet. Add your first one above! ✨',
    movieEmptyFiltered: 'No movies match the current filter.',
    countries: { 'Amerika': 'United States', 'Spanyol': 'Spain', 'Jepang': 'Japan', 'Inggris': 'United Kingdom', 'Lainnya': 'Other' },

    // Books
    bookSubtitle: 'Track all the books you have read or are reading',
    bookTitlePh: 'Book title...',
    bookAuthorPh: 'Author...',
    bookPagesPh: 'Pages (optional)',
    bookIsbnPh: 'ISBN (optional)',
    bookReviewPh: 'Short notes or review (optional)...',
    bookAddBtn: '+ Add Book',
    bookSearchPh: 'Search title, author, or ISBN...',
    allStatuses: 'All Statuses',
    statusFinished: 'Finished',
    statusReading: 'Reading',
    statusWishlist: 'Wishlist',
    bookSortPages: 'Pages: Most to Least',
    bookStatsPrefix: 'Total books:',
    pagesSuffix: 'pages',
    isbnLabel: 'ISBN:',
    bookEmptyNone: 'No books recorded yet. Add your first one above! 📖',
    bookEmptyFiltered: 'No books match the current filter.',

    // To-Do
    todoSubtitle: 'Organize your daily tasks & goals',
    todoTextPh: 'Write a new task...',
    todoHigh: '🔴 High Priority',
    todoMedium: '🟡 Medium Priority',
    todoLow: '🟢 Low Priority',
    prioLabelHigh: 'High',
    prioLabelMedium: 'Medium',
    prioLabelLow: 'Low',
    todoAddBtn: '+ Add Task',
    todoAll: 'All',
    todoActive: 'Pending',
    todoDone: 'Completed',
    todoEmpty: 'No tasks in this list yet. ✨',
    todoStats: (done, total) => `${done} of ${total} tasks completed`
  }
};

function applyTwemoji(target = document.body) {
  if (typeof twemoji !== 'undefined') {
    twemoji.parse(target, {
      callback: function (icon) {
        return `https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64/${icon}.png`;
      }
    });
  }
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function formatRating(ratingVal) {
  const num = parseFloat(ratingVal);
  if (isNaN(num)) return ratingVal;
  return Number.isInteger(num) ? `${num}` : `${num}`;
}

// ==================== TAB NAVIGATION ====================
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    switchTab(btn.dataset.tab);
  });
});

function switchTab(tabName) {
  activeTab = tabName;
  localStorage.setItem('personalTrackerTab', tabName);

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-${tabName}`);
  });
}

// ==================== TAB 1: MOVIES ====================
const movieForm = document.getElementById('movie-form');
const movieList = document.getElementById('movie-list');
const searchInput = document.getElementById('search');
const filterCountry = document.getElementById('filter-country');
const filterGenre = document.getElementById('filter-genre');
const sortBy = document.getElementById('sort-by');
const genreError = document.getElementById('genre-error');
const submitBtn = document.getElementById('submit-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');

let editingMovieId = null;
let movies = JSON.parse(localStorage.getItem('watchedMovies')) || [];

function saveMovies() {
  localStorage.setItem('watchedMovies', JSON.stringify(movies));
  syncToCloud();
}

function getMovieGenres(movie) {
  let list = [];
  if (Array.isArray(movie.genres)) list = movie.genres;
  else if (typeof movie.genre === 'string' && movie.genre.trim() !== '') list = [movie.genre];
  return list.map((g) => (g === 'Kedokteran' ? 'Medical' : g));
}

function renderMovies() {
  const t = translations[currentLang];
  const keyword = searchInput.value.toLowerCase();
  const selectedCountry = filterCountry.value;
  const selectedGenre = filterGenre.value;
  const sortMode = sortBy.value;

  const filtered = movies.filter((movie) => {
    const matchTitle = movie.title.toLowerCase().includes(keyword);
    const matchCountry = selectedCountry === 'Semua' || (movie.country || 'Lainnya') === selectedCountry;
    const movieGenres = getMovieGenres(movie);
    const matchGenre = selectedGenre === 'Semua' || movieGenres.includes(selectedGenre);
    return matchTitle && matchCountry && matchGenre;
  });

  filtered.sort((a, b) => {
    if (sortMode === 'title-asc') return a.title.localeCompare(b.title, currentLang, { sensitivity: 'base' });
    if (sortMode === 'title-desc') return b.title.localeCompare(a.title, currentLang, { sensitivity: 'base' });
    if (sortMode === 'year-desc') return (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0);
    if (sortMode === 'year-asc') return (parseInt(a.year, 10) || 9999) - (parseInt(b.year, 10) || 9999);
    return b.id - a.id;
  });

  document.getElementById('movie-stats-text').innerHTML =
    `${t.movieStatsPrefix} <strong>${movies.length}</strong> ${t.titlesSuffix}`;
  movieList.innerHTML = '';

  if (filtered.length === 0) {
    movieList.innerHTML = `<div class="empty-state">${movies.length === 0 ? t.movieEmptyNone : t.movieEmptyFiltered}</div>`;
    applyTwemoji(movieList);
    return;
  }

  filtered.forEach((movie) => {
    const country = movie.country || 'Lainnya';
    const flag = countryFlags[country] || '🌍';
    const countryLabel = t.countries[country] || country;
    const genreBadges = getMovieGenres(movie)
      .map((g) => `<span class="badge badge-genre">${escapeHTML(g)}</span>`)
      .join('');
    const maxScale = movie.ratingScale || 5;
    const yearText = movie.year ? escapeHTML(movie.year) : t.yearEmpty;
    const epText = movie.episodes ? ` • ${escapeHTML(movie.episodes)} ${t.epSuffix}` : '';

    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <div>
        <h3 class="item-title">${escapeHTML(movie.title)}</h3>
        <div class="badges">
          <span class="badge badge-country">${flag} ${escapeHTML(countryLabel)}</span>
          ${genreBadges}
        </div>
        <div class="item-meta">${yearText}${epText}</div>
        <div class="item-rating">⭐ ${formatRating(movie.rating)}/${maxScale}</div>
        ${movie.review ? `<p class="item-review">"${escapeHTML(movie.review)}"</p>` : ''}
      </div>
      <div class="card-actions">
        <button class="btn-edit" onclick="startEditMovie(${movie.id})">${t.editBtn}</button>
        <button class="btn-delete" onclick="deleteMovie(${movie.id})">${t.deleteBtn}</button>
      </div>
    `;
    movieList.appendChild(card);
  });

  applyTwemoji(movieList);
}

function startEditMovie(id) {
  const movie = movies.find((m) => m.id === id);
  if (!movie) return;
  editingMovieId = id;
  document.getElementById('title').value = movie.title || '';
  document.getElementById('country').value = movie.country || 'Lainnya';
  document.getElementById('year').value = movie.year || '';
  document.getElementById('episodes').value = movie.episodes || '';
  document.getElementById('rating').value = movie.rating || '';
  document.getElementById('review').value = movie.review || '';
  const movieGenres = getMovieGenres(movie);
  document.querySelectorAll('#genre-options input[type="checkbox"]').forEach((cb) => {
    cb.checked = movieGenres.includes(cb.value);
  });
  genreError.hidden = true;
  submitBtn.textContent = translations[currentLang].saveBtn;
  cancelEditBtn.hidden = false;
  movieForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function cancelEditMovie() {
  editingMovieId = null;
  movieForm.reset();
  genreError.hidden = true;
  submitBtn.textContent = translations[currentLang].addBtn;
  cancelEditBtn.hidden = true;
}

movieForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const selectedGenres = Array.from(
    document.querySelectorAll('#genre-options input[type="checkbox"]:checked')
  ).map((cb) => cb.value);

  if (selectedGenres.length === 0) {
    genreError.hidden = false;
    return;
  }
  genreError.hidden = true;

  const movieData = {
    title: document.getElementById('title').value.trim(),
    country: document.getElementById('country').value,
    genres: selectedGenres,
    year: document.getElementById('year').value.trim(),
    episodes: document.getElementById('episodes').value.trim(),
    rating: parseFloat(document.getElementById('rating').value),
    ratingScale: 10,
    review: document.getElementById('review').value.trim()
  };

  if (editingMovieId !== null) {
    movies = movies.map((m) => (m.id === editingMovieId ? { ...m, ...movieData } : m));
    cancelEditMovie();
  } else {
    movies.unshift({ id: Date.now(), ...movieData });
    movieForm.reset();
  }

  saveMovies();
  renderMovies();
});

cancelEditBtn.addEventListener('click', cancelEditMovie);

function deleteMovie(id) {
  if (editingMovieId === id) cancelEditMovie();
  movies = movies.filter((m) => m.id !== id);
  saveMovies();
  renderMovies();
}

searchInput.addEventListener('input', renderMovies);
filterCountry.addEventListener('change', renderMovies);
filterGenre.addEventListener('change', renderMovies);
sortBy.addEventListener('change', renderMovies);

// ==================== TAB 2: BOOKS ====================
const bookForm = document.getElementById('book-form');
const bookList = document.getElementById('book-list');
const bookSearch = document.getElementById('book-search');
const bookFilterStatus = document.getElementById('book-filter-status');
const bookSortBy = document.getElementById('book-sort-by');
const bookSubmitBtn = document.getElementById('book-submit-btn');
const bookCancelEditBtn = document.getElementById('book-cancel-edit-btn');

let editingBookId = null;
let books = JSON.parse(localStorage.getItem('trackedBooks')) || [];

function saveBooks() {
  localStorage.setItem('trackedBooks', JSON.stringify(books));
  syncToCloud();
}

function renderBooks() {
  const t = translations[currentLang];
  const kw = bookSearch.value.toLowerCase();
  const statusFilter = bookFilterStatus.value;
  const sortMode = bookSortBy.value;

  const filtered = books.filter((b) => {
    const matchText =
      b.title.toLowerCase().includes(kw) ||
      (b.author || '').toLowerCase().includes(kw) ||
      (b.isbn || '').toLowerCase().includes(kw);
    const matchStatus = statusFilter === 'Semua' || b.status === statusFilter;
    return matchText && matchStatus;
  });

  filtered.sort((a, b) => {
    if (sortMode === 'title-asc') return a.title.localeCompare(b.title, currentLang, { sensitivity: 'base' });
    if (sortMode === 'title-desc') return b.title.localeCompare(a.title, currentLang, { sensitivity: 'base' });
    if (sortMode === 'pages-desc') return (parseInt(b.pages, 10) || 0) - (parseInt(a.pages, 10) || 0);
    return b.id - a.id;
  });

  document.getElementById('book-stats-text').innerHTML =
    `${t.bookStatsPrefix} <strong>${books.length}</strong> ${t.titlesSuffix}`;
  bookList.innerHTML = '';

  if (filtered.length === 0) {
    bookList.innerHTML = `<div class="empty-state">${books.length === 0 ? t.bookEmptyNone : t.bookEmptyFiltered}</div>`;
    applyTwemoji(bookList);
    return;
  }

  filtered.forEach((book) => {
    const statusMap = {
      Finished: { label: t.statusFinished, cls: 'badge-status-finished' },
      Reading: { label: t.statusReading, cls: 'badge-status-reading' },
      Wishlist: { label: t.statusWishlist, cls: 'badge-status-wishlist' }
    };
    const st = statusMap[book.status] || statusMap.Finished;

    const metaParts = [];
    if (book.year) metaParts.push(escapeHTML(book.year));
    if (book.pages) metaParts.push(`${escapeHTML(book.pages)} ${t.pagesSuffix}`);

    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <div>
        <h3 class="item-title">${escapeHTML(book.title)}</h3>
        <div class="item-author"> ${escapeHTML(book.author)}</div>
        <div class="badges">
          <span class="badge ${st.cls}">${st.label}</span>
        </div>
        ${metaParts.length ? `<div class="item-meta">${metaParts.join(' • ')}</div>` : ''}
        ${book.isbn ? `<div class="item-meta"><strong>${t.isbnLabel}</strong> ${escapeHTML(book.isbn)}</div>` : ''}
        ${book.rating ? `<div class="item-rating">⭐ ${formatRating(book.rating)}/10</div>` : ''}
        ${book.review ? `<p class="item-review">"${escapeHTML(book.review)}"</p>` : ''}
      </div>
      <div class="card-actions">
        <button class="btn-edit" onclick="startEditBook(${book.id})">${t.editBtn}</button>
        <button class="btn-delete" onclick="deleteBook(${book.id})">${t.deleteBtn}</button>
      </div>
    `;
    bookList.appendChild(card);
  });

  applyTwemoji(bookList);
}

function startEditBook(id) {
  const book = books.find((b) => b.id === id);
  if (!book) return;
  editingBookId = id;
  document.getElementById('book-title').value = book.title || '';
  document.getElementById('book-author').value = book.author || '';
  document.getElementById('book-pages').value = book.pages || '';
  document.getElementById('book-isbn').value = book.isbn || '';
  document.getElementById('book-year').value = book.year || '';
  document.getElementById('book-status').value = book.status || 'Finished';
  document.getElementById('book-rating').value = book.rating || '';
  document.getElementById('book-review').value = book.review || '';
  bookSubmitBtn.textContent = translations[currentLang].saveBtn;
  bookCancelEditBtn.hidden = false;
  bookForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function cancelEditBook() {
  editingBookId = null;
  bookForm.reset();
  bookSubmitBtn.textContent = translations[currentLang].bookAddBtn;
  bookCancelEditBtn.hidden = true;
}

bookForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const ratingVal = document.getElementById('book-rating').value;
  const bookData = {
    title: document.getElementById('book-title').value.trim(),
    author: document.getElementById('book-author').value.trim(),
    pages: document.getElementById('book-pages').value.trim(),
    isbn: document.getElementById('book-isbn').value.trim(),
    year: document.getElementById('book-year').value.trim(),
    status: document.getElementById('book-status').value,
    rating: ratingVal ? parseFloat(ratingVal) : null,
    review: document.getElementById('book-review').value.trim()
  };

  if (editingBookId !== null) {
    books = books.map((b) => (b.id === editingBookId ? { ...b, ...bookData } : b));
    cancelEditBook();
  } else {
    books.unshift({ id: Date.now(), ...bookData });
    bookForm.reset();
  }

  saveBooks();
  renderBooks();
});

bookCancelEditBtn.addEventListener('click', cancelEditBook);

function deleteBook(id) {
  if (editingBookId === id) cancelEditBook();
  books = books.filter((b) => b.id !== id);
  saveBooks();
  renderBooks();
}

bookSearch.addEventListener('input', renderBooks);
bookFilterStatus.addEventListener('change', renderBooks);
bookSortBy.addEventListener('change', renderBooks);

// ==================== TAB 3: TO-DO LIST ====================
const todoForm = document.getElementById('todo-form');
const todoList = document.getElementById('todo-list');
let todoFilter = 'all';
let todos = JSON.parse(localStorage.getItem('trackedTodos')) || [];

function saveTodos() {
  localStorage.setItem('trackedTodos', JSON.stringify(todos));
  syncToCloud();
}

function getGoogleCalendarUrl(item) {
  const title = encodeURIComponent(item.text);
  const details = encodeURIComponent(`Priority: ${item.priority} | Personal Tracker`);
  let datesParam = '';

  if (item.due) {
    // Format YYYY-MM-DD -> YYYYMMDD
    const start = item.due.replace(/-/g, '');
    const nextDate = new Date(item.due + 'T00:00:00');
    nextDate.setDate(nextDate.getDate() + 1);
    const end = nextDate.toISOString().slice(0, 10).replace(/-/g, '');
    datesParam = `&dates=${start}/${end}`;
  }

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}${datesParam}`;
}

function renderTodos() {
  const t = translations[currentLang];
  const doneCount = todos.filter((x) => x.done).length;
  document.getElementById('todo-stats-text').textContent = t.todoStats(doneCount, todos.length);

  const filtered = todos.filter((item) => {
    if (todoFilter === 'active') return !item.done;
    if (todoFilter === 'done') return item.done;
    return true;
  });

  todoList.innerHTML = '';
  if (filtered.length === 0) {
    todoList.innerHTML = `<div class="empty-state">${t.todoEmpty}</div>`;
    applyTwemoji(todoList);
    return;
  }

  filtered.forEach((item) => {
    const prioMap = {
      High: { label: t.prioLabelHigh, cls: 'prio-high' },
      Medium: { label: t.prioLabelMedium, cls: 'prio-medium' },
      Low: { label: t.prioLabelLow, cls: 'prio-low' }
    };
    const pr = prioMap[item.priority] || prioMap.Medium;

    const row = document.createElement('div');
    row.className = `todo-item${item.done ? ' done' : ''}`;
    row.innerHTML = `
      <div class="todo-left">
        <input type="checkbox" class="todo-checkbox" ${item.done ? 'checked' : ''} onchange="toggleTodo(${item.id})" />
        <div class="todo-content">
          <span class="todo-text">${escapeHTML(item.text)}</span>
          <div class="todo-meta">
            <span class="badge ${pr.cls}">${pr.label}</span>
            ${item.due ? `<span>📅 ${escapeHTML(item.due)}</span>` : ''}
          </div>
        </div>
      </div>
            <div class="todo-actions">
        <a href="${getGoogleCalendarUrl(item)}" target="_blank" rel="noopener" class="btn-calendar" title="Add to Google Calendar">
          📅 Calendar
        </a>
        <button class="btn-delete" onclick="deleteTodo(${item.id})">${t.deleteBtn}</button>
      </div>

    `;
    todoList.appendChild(row);
  });

  applyTwemoji(todoList);
}

todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const newTodo = {
    id: Date.now(),
    text: document.getElementById('todo-text').value.trim(),
    priority: document.getElementById('todo-priority').value,
    due: document.getElementById('todo-due').value,
    done: false
  };
  todos.unshift(newTodo);
  saveTodos();
  renderTodos();
  todoForm.reset();
  document.getElementById('todo-priority').value = 'Medium';
});

function toggleTodo(id) {
  todos = todos.map((item) => (item.id === id ? { ...item, done: !item.done } : item));
  saveTodos();
  renderTodos();
}

function deleteTodo(id) {
  todos = todos.filter((item) => item.id !== id);
  saveTodos();
  renderTodos();
}

document.querySelectorAll('.filter-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    todoFilter = pill.dataset.filter;
    document.querySelectorAll('.filter-pill').forEach((p) => p.classList.toggle('active', p === pill));
    renderTodos();
  });
});

// ==================== LANGUAGE APPLICATION ====================
const langIdBtn = document.getElementById('lang-id');
const langEnBtn = document.getElementById('lang-en');

function applyLanguage() {
  const t = translations[currentLang];
  document.documentElement.lang = currentLang;

  langIdBtn.classList.toggle('active', currentLang === 'id');
  langEnBtn.classList.toggle('active', currentLang === 'en');

  // Tabs
  document.getElementById('tab-btn-movies').textContent = t.tabMovies;
  document.getElementById('tab-btn-books').textContent = t.tabBooks;
  document.getElementById('tab-btn-todo').textContent = t.tabTodo;

  // Movies UI
  document.getElementById('movie-subtitle').textContent = t.movieSubtitle;
  document.getElementById('title').placeholder = t.titlePlaceholder;
  document.getElementById('opt-country-default').textContent = t.countryDefault;
  document.getElementById('year').placeholder = t.yearPlaceholder;
  document.getElementById('episodes').placeholder = t.episodesPlaceholder;
  document.getElementById('rating').placeholder = t.ratingPlaceholder;
  document.getElementById('genre-label-text').textContent = t.genreLabel;
  genreError.textContent = t.genreError;
  document.getElementById('review').placeholder = t.reviewPlaceholder;
  submitBtn.textContent = editingMovieId !== null ? t.saveBtn : t.addBtn;
  cancelEditBtn.textContent = t.cancelBtn;
  searchInput.placeholder = t.searchPlaceholder;
  document.getElementById('opt-filter-country-all').textContent = t.allCountries;
  document.getElementById('opt-filter-genre-all').textContent = t.allGenres;
  document.getElementById('opt-sort-newest').textContent = t.sortNewest;
  document.getElementById('opt-sort-az').textContent = t.sortAZ;
  document.getElementById('opt-sort-za').textContent = t.sortZA;
  document.getElementById('opt-sort-year-desc').textContent = t.sortYearDesc;
  document.getElementById('opt-sort-year-asc').textContent = t.sortYearAsc;
  document.getElementById('opt-country-us').textContent = `🇺🇸 ${t.countries['Amerika']}`;
  document.getElementById('opt-country-es').textContent = `🇪🇸 ${t.countries['Spanyol']}`;
  document.getElementById('opt-country-jp').textContent = `🇯🇵 ${t.countries['Jepang']}`;
  document.getElementById('opt-country-uk').textContent = `🇬🇧 ${t.countries['Inggris']}`;
  document.getElementById('opt-country-other').textContent = `🌍 ${t.countries['Lainnya']}`;
  document.getElementById('opt-filter-country-us').textContent = t.countries['Amerika'];
  document.getElementById('opt-filter-country-es').textContent = t.countries['Spanyol'];
  document.getElementById('opt-filter-country-jp').textContent = t.countries['Jepang'];
  document.getElementById('opt-filter-country-uk').textContent = t.countries['Inggris'];
  document.getElementById('opt-filter-country-other').textContent = t.countries['Lainnya'];

  // Books UI
  document.getElementById('book-subtitle').textContent = t.bookSubtitle;
  document.getElementById('book-title').placeholder = t.bookTitlePh;
  document.getElementById('book-author').placeholder = t.bookAuthorPh;
  document.getElementById('book-pages').placeholder = t.bookPagesPh;
  document.getElementById('book-isbn').placeholder = t.bookIsbnPh;
  document.getElementById('book-year').placeholder = t.yearPlaceholder;
  document.getElementById('book-rating').placeholder = t.ratingPlaceholder;
  document.getElementById('book-review').placeholder = t.bookReviewPh;
  document.getElementById('opt-book-finished').textContent = t.statusFinished;
  document.getElementById('opt-book-reading').textContent = t.statusReading;
  document.getElementById('opt-book-wishlist').textContent = t.statusWishlist;
  bookSubmitBtn.textContent = editingBookId !== null ? t.saveBtn : t.bookAddBtn;
  bookCancelEditBtn.textContent = t.cancelBtn;
  bookSearch.placeholder = t.bookSearchPh;
  document.getElementById('opt-book-filter-all').textContent = t.allStatuses;
  document.getElementById('opt-book-filter-finished').textContent = t.statusFinished;
  document.getElementById('opt-book-filter-reading').textContent = t.statusReading;
  document.getElementById('opt-book-filter-wishlist').textContent = t.statusWishlist;
  document.getElementById('opt-book-sort-newest').textContent = t.sortNewest;
  document.getElementById('opt-book-sort-az').textContent = t.sortAZ;
  document.getElementById('opt-book-sort-za').textContent = t.sortZA;
  document.getElementById('opt-book-sort-pages').textContent = t.bookSortPages;

  // To-Do UI
  document.getElementById('todo-subtitle').textContent = t.todoSubtitle;
  document.getElementById('todo-text').placeholder = t.todoTextPh;
  document.getElementById('opt-todo-high').textContent = t.todoHigh;
  document.getElementById('opt-todo-medium').textContent = t.todoMedium;
  document.getElementById('opt-todo-low').textContent = t.todoLow;
  document.getElementById('todo-submit-btn').textContent = t.todoAddBtn;
  document.getElementById('todo-filter-all').textContent = t.todoAll;
  document.getElementById('todo-filter-active').textContent = t.todoActive;
  document.getElementById('todo-filter-done').textContent = t.todoDone;

  // Apply iOS emojis to static UI
  applyTwemoji(document.querySelector('.tab-nav'));
  document.querySelectorAll('header').forEach((h) => applyTwemoji(h));
  document.querySelectorAll('.search-icon').forEach((ic) => applyTwemoji(ic));

  renderMovies();
  renderBooks();
  renderTodos();
}

langIdBtn.addEventListener('click', () => {
  currentLang = 'id';
  localStorage.setItem('movieTrackerLang', 'id');
  applyLanguage();
});

langEnBtn.addEventListener('click', () => {
  currentLang = 'en';
  localStorage.setItem('movieTrackerLang', 'en');
  applyLanguage();
});

// Init
switchTab(activeTab);
applyLanguage();

