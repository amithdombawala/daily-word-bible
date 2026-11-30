import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js';
import {
  getAuth,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyCsC5eU1ZjxObi6ARA49BoFLmV8U8vDm9I",
  authDomain: "daily-word-7a44a.firebaseapp.com",
  projectId: "daily-word-7a44a",
  storageBucket: "daily-word-7a44a.firebasestorage.app",
  messagingSenderId: "747206481642",
  appId: "1:747206481642:web:3d4cce30c1b58e0c8e6993"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

const ADMIN_EMAILS = ["admin@dailyword.app", "amithdombawala@gmail.com"];
const CUSTOM_VERSES_CACHE_KEY = "dailyword-custom-verses-cache";

const verses = [
  {
    ref: 'Philippians 4:13',
    si: 'මා ශක්තිමත් කරන ක්‍රිස්තුස්වහන්සේ තුළින් මට සියල්ල කළ හැකිය.',
    en: 'I have strength for everything through Christ who empowers me.',
    meaningSi: 'අපගේ ශක්තිය අප තුළින් පමණක් නොව ක්‍රිස්තුස්වහන්සේ තුළින් ලැබේ. අභියෝග හමුවේ තනිවම නොසිට උන්වහන්සේගේ උපකාරය විශ්වාස කරන්න.',
    meaningEn: 'Our strength does not come only from ourselves. Through Christ, we can face challenges with courage and trust.',
    related: [
      ['Isaiah 40:31', 'දෙවියන්වහන්සේ කෙරෙහි බලා සිටින අයට අලුත් ශක්තිය ලැබේ.'],
      ['Psalm 28:7', 'ස්වාමීන්වහන්සේ අපගේ ශක්තිය සහ පලිහය.'],
      ['Ephesians 6:10', 'ස්වාමීන්වහන්සේ තුළ ශක්තිමත් වන්න.']
    ]
  },
  {
    ref: 'Proverbs 3:5',
    si: 'ඔබගේ මුළු හදවතින්ම ස්වාමීන්වහන්සේ කෙරෙහි විශ්වාස කරන්න; ඔබගේම අවබෝධය මත පමණක් රඳා නොසිටින්න.',
    en: 'Trust in the Lord with all your heart and do not rely only on your own insight.',
    meaningSi: 'සෑම දෙයක්ම අපට පැහැදිලි නොවන අවස්ථාවලදීත් දෙවියන්වහන්සේ කෙරෙහි විශ්වාසය තබන්න.',
    meaningEn: 'When life is unclear, trust God beyond what you can understand.',
    related: [
      ['Proverbs 3:6', 'ඔබගේ සියලු මාර්ගවල උන්වහන්සේ පිළිගන්න.'],
      ['Psalm 37:5', 'ඔබගේ මාර්ගය ස්වාමීන්වහන්සේට භාර දෙන්න.'],
      ['Isaiah 26:3', 'දෙවියන්වහන්සේ කෙරෙහි විශ්වාස කරන අයට සාමය ලැබේ.']
    ]
  },
  {
    ref: 'Matthew 11:28',
    si: 'වෙහෙසට පත්ව බර උසුලන සියල්ලෙනි, මා වෙත එන්න; මම ඔබට විවේකය දෙන්නෙමි.',
    en: 'Come to me, all who are tired and carrying heavy loads, and I will give you rest.',
    meaningSi: 'ඔබගේ සිතේ බර, වෙහෙස සහ කනස්සල්ල තනිවම දරාගැනීමට අවශ්‍ය නැත. යේසුස්වහන්සේ වෙත පැමිණ විවේකය ලබන්න.',
    meaningEn: 'You do not have to carry every burden alone; rest is offered to your heart.',
    related: [
      ['Psalm 55:22', 'ඔබගේ බර ස්වාමීන්වහන්සේ මත තබන්න.'],
      ['1 Peter 5:7', 'ඔබගේ සියලු කනස්සල්ල උන්වහන්සේ මත තබන්න.'],
      ['John 14:27', 'යේසුස්වහන්සේ තම සාමය අපට දෙන සේක.']
    ]
  },
  {
    ref: 'Psalm 23:1',
    si: 'ස්වාමීන්වහන්සේ මාගේ එඬේරාය; මට කිසි අඩුවක් නොවන්නේය.',
    en: 'The Lord is my shepherd; I lack nothing that I need.',
    meaningSi: 'එඬේරෙකු තම බැටළුවන් රැකබලා ගන්නා සේ දෙවියන්වහන්සේ අපගේ මඟපෙන්වීම සහ රැකවරණය සපයන සේක.',
    meaningEn: 'Like a shepherd caring for sheep, God guides, protects, and provides.',
    related: [
      ['John 10:11', 'යේසුස්වහන්සේ යහපත් එඬේරාය.'],
      ['Psalm 34:10', 'ස්වාමීන්වහන්සේ සොයන අයට යහපත් දේවලින් අඩුවක් නොවේ.'],
      ['Isaiah 40:11', 'උන්වහන්සේ තම රැළ මෘදු ලෙස රැකබලා ගන්නා සේක.']
    ]
  }
];

const localDate = new Date();
const dayStart = new Date(localDate.getFullYear(), localDate.getMonth(), localDate.getDate());

const dateEl = document.getElementById('date');
if (dateEl) {
  dateEl.textContent = localDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

let customCloudVerses = [];
let activeVerse = null;

function getAllVerses() {
  return [...customCloudVerses, ...verses];
}

function getDecemberVerses() {
  return customCloudVerses
    .filter(v => v.month === 'december')
    .sort((a, b) => {
      const dayA = Number(a.day || 999);
      const dayB = Number(b.day || 999);
      if (dayA !== dayB) return dayA - dayB;
      return String(a.id || '').localeCompare(String(b.id || ''));
    });
}

function displayVerse(verse) {
  if (!verse) return;
  const refEl = document.getElementById('reference');
  const siEl = document.getElementById('sinhala');
  const enEl = document.getElementById('english');
  const meaningSiEl = document.getElementById('meaningSi');
  const meaningEnEl = document.getElementById('meaningEn');
  const relatedEl = document.getElementById('related');

  if (refEl) refEl.textContent = verse.ref;
  if (siEl) siEl.textContent = `“${verse.si}”`;
  if (enEl) enEl.textContent = `“${verse.en || ''}”`;
  if (meaningSiEl) meaningSiEl.textContent = verse.meaningSi || '';
  if (meaningEnEl) meaningEnEl.textContent = verse.meaningEn || '';

  if (relatedEl) {
    const relatedList = Array.isArray(verse.related) ? verse.related : [];
    relatedEl.innerHTML = relatedList.map(([ref, desc], index) => `
      <div style="margin-bottom:10px;">
        <button type="button"
          class="related-verse-button"
          data-related-index="${index}"
          style="display:block;width:100%;text-align:left;padding:11px 14px;border-radius:12px;border:1px solid #d5dfd8;background:#f3f7f4;color:#172d22;font-family:inherit;font-weight:600;cursor:pointer;">
          ${ref} — පදයේ අදහස / පදය බලන්න
        </button>
        <div style="display:none;margin-top:8px;padding:10px 14px;border-radius:12px;background:#eef3ef;line-height:1.8;color:#3d5448;">
          ${desc}
        </div>
      </div>
    `).join('');

    relatedEl.querySelectorAll('.related-verse-button').forEach(button => {
      button.addEventListener('click', () => {
        const verseText = button.nextElementSibling;
        const isHidden = verseText.style.display === 'none';
        verseText.style.display = isHidden ? 'block' : 'none';
        button.textContent = button.textContent.replace(
          isHidden ? 'පදයේ අදහස / පදය බලන්න' : 'පදය සඟවන්න',
          isHidden ? 'පදය සඟවන්න' : 'පදයේ අදහස / පදය බලන්න'
        );
      });
    });
  }
}

function resolveDefaultVerse() {
  const decVerses = getDecemberVerses();
  const isDecember = localDate.getMonth() === 11; // 11 = December

  if (isDecember && decVerses.length > 0) {
    const todayDay = localDate.getDate();
    const exactDayMatch = decVerses.find(v => Number(v.day) === todayDay);
    if (exactDayMatch) return exactDayMatch;
    const indexByDay = (todayDay - 1) % decVerses.length;
    return decVerses[indexByDay];
  }

  const pool = getAllVerses();
  const dayIndex = Math.floor(dayStart.getTime() / 86400000) % pool.length;
  return pool[dayIndex];
}

function renderDecemberList() {
  const sectionEl = document.getElementById('decemberSection');
  const listEl = document.getElementById('decemberList');
  if (!sectionEl || !listEl) return;

  const decVerses = getDecemberVerses();
  if (!decVerses.length) {
    sectionEl.style.display = 'none';
    listEl.innerHTML = '';
    return;
  }

  sectionEl.style.display = 'block';
  const currentDecDay = localDate.getMonth() === 11 ? localDate.getDate() : null;

  listEl.innerHTML = decVerses.map((verse, idx) => {
    const dayNum = verse.day || (idx + 1);
    const isTodayBtn = Number(dayNum) === Number(currentDecDay);
    const bg = isTodayBtn ? '#1d3b2b' : '#f3f7f4';
    const fg = isTodayBtn ? '#ffffff' : '#172d22';
    return `
      <button type="button"
        class="dec-verse-button"
        data-id="${verse.id}"
        style="display:block;width:100%;text-align:left;margin-bottom:10px;padding:12px 14px;border-radius:12px;border:1px solid #d5dfd8;background:${bg};color:${fg};font-family:inherit;font-weight:600;cursor:pointer;">
        December ${dayNum} — ${verse.ref}
      </button>
    `;
  }).join('');

  listEl.querySelectorAll('.dec-verse-button').forEach(btn => {
    btn.addEventListener('click', () => {
      const selected = decVerses.find(v => String(v.id) === String(btn.dataset.id));
      if (!selected) return;
      activeVerse = selected;
      displayVerse(selected);
      loadReflectionForRef(selected.ref);
      document.getElementById('reference')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    });
  });
}

const today = resolveDefaultVerse();
activeVerse = today;
displayVerse(activeVerse);

function toast(message) {
  const element = document.getElementById('toast');
  if (!element) return;
  element.textContent = message;
  element.style.display = 'block';
  setTimeout(() => {
    element.style.display = 'none';
  }, 2200);
}

document.getElementById('logoRefreshBtn')?.addEventListener('click', () => {
  toast('Refreshing...');
  window.location.reload();
});

function getFavorites() {
  return JSON.parse(localStorage.getItem('dailyword-favorites') || '[]');
}

function renderFavorites() {
  const favorites = getFavorites();
  const element = document.getElementById('favorites');
  if (!element) return;

  if (!favorites.length) {
    element.innerHTML =
      '<div style="color:#52695c;font-size:13px">තවම සුරැකි පද නැත. · No saved verses yet.</div>';
    return;
  }

  element.innerHTML = favorites.map(verse => `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;background:#ffffff;border:1px solid #d5dfd8;border-radius:12px;padding:12px;margin-bottom:8px;">
      <span><strong>${verse.ref}</strong><br>${verse.si}</span>
      <button type="button" data-ref="${verse.ref}" style="font-family:inherit;font-weight:600;border-radius:10px;padding:8px 12px;border:none;background:#1d3b2b;color:#f5f2eb;cursor:pointer;">ඉවත් කරන්න · Remove</button>
    </div>
  `).join('');

  element.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => {
      const updated = getFavorites().filter(
        verse => verse.ref !== button.dataset.ref
      );
      localStorage.setItem('dailyword-favorites', JSON.stringify(updated));
      renderFavorites();
    });
  });
}

document.getElementById('save')?.addEventListener('click', () => {
  const targetVerse = activeVerse || today;
  const favorites = getFavorites();

  if (favorites.some(verse => verse.ref === targetVerse.ref)) {
    toast('මෙම පදය දැනටමත් සුරකින ලදී · Already saved');
    return;
  }

  favorites.unshift({
    ref: targetVerse.ref,
    si: targetVerse.si,
    en: targetVerse.en
  });

  localStorage.setItem('dailyword-favorites', JSON.stringify(favorites));
  renderFavorites();
  toast('පදය සුරකින ලදී · Verse saved');
});

document.getElementById('share')?.addEventListener('click', async () => {
  const targetVerse = activeVerse || today;
  const text = `Daily Word – ${targetVerse.ref}\n\n${targetVerse.si}\n\n${targetVerse.en}`;

  if (navigator.share) {
    try {
      await navigator.share({ title: 'Daily Word', text });
    } catch {
      console.log('Share cancelled');
    }
  } else {
    try {
      await navigator.clipboard.writeText(text);
      toast('පදය copy කරන ලදී · Copied to clipboard');
    } catch {
      toast('Share කළ නොහැක');
    }
  }
});

const reflectionBox = document.getElementById('reflection');
const saveReflectionButton = document.getElementById('saveReflection');

let currentUser = null;

async function connectFirebase() {
  if (auth.currentUser) return auth.currentUser;
  if (currentUser) return currentUser;
  const result = await signInAnonymously(auth);
  currentUser = result.user;
  return currentUser;
}

function reflectionDocumentId(ref) {
  return encodeURIComponent(ref);
}

async function saveReflectionToFirebase(ref, value) {
  const user = await connectFirebase();
  const reflectionDoc = doc(
    db,
    'users',
    user.uid,
    'reflections',
    reflectionDocumentId(ref)
  );

  await setDoc(reflectionDoc, {
    verseRef: ref,
    reflection: value,
    updatedAt: serverTimestamp()
  }, { merge: true });
}

async function deleteReflectionFromFirebase(docId) {
  const user = await connectFirebase();
  const reflectionDoc = doc(db, 'users', user.uid, 'reflections', docId);
  await deleteDoc(reflectionDoc);
}

async function getReflectionFromFirebase(ref) {
  const user = await connectFirebase();
  const reflectionDoc = doc(
    db,
    'users',
    user.uid,
    'reflections',
    reflectionDocumentId(ref)
  );
  return await getDoc(reflectionDoc);
}

async function loadReflectionForRef(ref) {
  if (!reflectionBox) return;
  reflectionBox.value = localStorage.getItem('dailyword-reflection-' + ref) || '';
  try {
    const snapshot = await getReflectionFromFirebase(ref);
    if (snapshot.exists()) {
      const data = snapshot.data();
      reflectionBox.value = data.reflection || '';
      localStorage.setItem('dailyword-reflection-' + ref, reflectionBox.value);
    }
  } catch (error) {
    console.error('Could not load reflection:', error);
  }
}

async function loadReflectionHistory() {
  if (!saveReflectionButton) return;
  const historyId = 'reflectionHistory';

  let historyElement = document.getElementById(historyId);
  if (!historyElement) {
    historyElement = document.createElement('div');
    historyElement.id = historyId;
    historyElement.style.marginTop = '20px';
    saveReflectionButton.insertAdjacentElement('afterend', historyElement);
  }

  historyElement.innerHTML = `
    <h3 style="margin:0 0 4px;color:#172d22;">මෙනෙහි කිරීම් ඉතිහාසය · Reflection History</h3>
    <div style="font-size:0.88rem;color:#52695c;margin-bottom:10px;">ඔබ කලින් සුරකින ලද පෞද්ගලික සටහන්</div>
  `;

  try {
    const user = await connectFirebase();
    const reflectionsRef = collection(db, 'users', user.uid, 'reflections');
    const historyQuery = query(reflectionsRef, orderBy('updatedAt', 'desc'));
    const snapshot = await getDocs(historyQuery);

    if (snapshot.empty) {
      historyElement.innerHTML += '<p style="color:#52695c;">තවම සුරැකි සටහන් නැත. · No saved reflections yet.</p>';
      return;
    }

    snapshot.forEach(item => {
      const data = item.data();

      const entry = document.createElement('div');
      entry.style.padding = '12px';
      entry.style.margin = '8px 0';
      entry.style.border = '1px solid #d5dfd8';
      entry.style.borderRadius = '10px';
      entry.style.background = '#ffffff';

      const heading = document.createElement('strong');
      heading.textContent = data.verseRef || 'සුරැකි සටහන · Saved reflection';

      const paragraph = document.createElement('p');
      paragraph.textContent = data.reflection || '';

      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.textContent = 'මකන්න · Delete';
      deleteButton.style.backgroundColor = '#1d3b2b';
      deleteButton.style.color = '#f5f2eb';
      deleteButton.style.border = 'none';
      deleteButton.style.padding = '8px 14px';
      deleteButton.style.borderRadius = '8px';
      deleteButton.style.fontFamily = 'inherit';
      deleteButton.style.fontWeight = '600';
      deleteButton.style.cursor = 'pointer';

      deleteButton.addEventListener('click', async () => {
        try {
          await deleteReflectionFromFirebase(item.id);
          localStorage.removeItem('dailyword-reflection-' + (data.verseRef || ''));
          toast('සටහන මකන ලදී · Reflection deleted');
          await loadReflectionHistory();
        } catch (error) {
          console.error('Could not delete reflection:', error);
          toast('සටහන මැකිය නොහැක · Unable to delete reflection');
        }
      });

      entry.append(heading, paragraph, deleteButton);
      historyElement.appendChild(entry);
    });
  } catch (error) {
    console.error('Could not load reflection history:', error);
    historyElement.innerHTML += '<p style="color:#52695c;">ඉතිහාසය load කළ නොහැක. · Unable to load reflection history.</p>';
  }
}

saveReflectionButton?.addEventListener('click', async () => {
  if (!reflectionBox) return;
  const targetRef = (activeVerse || today).ref;
  const value = reflectionBox.value.trim();
  localStorage.setItem('dailyword-reflection-' + targetRef, value);

  try {
    await saveReflectionToFirebase(targetRef, value);
    toast('සටහන සුරකින ලදී · Reflection saved');
    await loadReflectionHistory();
  } catch (error) {
    console.error('Could not save reflection:', error);
    toast('Local වල සුරැකුණා; cloud sync අසාර්ථකයි');
  }
});

let extractedDocxLines = [];

function detectDecemberInfo(line) {
  const lower = line.toLowerCase();
  const hasDecWord = /\bdec(?:ember)?\b|දෙසැම්බර්/i.test(line) || lower.includes('december');
  const isoDayMatch = line.match(/\b\d{4}-12-(\d{1,2})\b/);
  const textDayMatch = line.match(/(?:\bdec(?:ember)?\b|දෙසැම්බර්)\s*(\d{1,2})\b/i);

  const isDecember = hasDecWord || Boolean(isoDayMatch);
  const rawDay = isoDayMatch?.[1] || textDayMatch?.[1] || null;
  const day = rawDay ? Math.min(31, Math.max(1, Number(rawDay))) : null;

  return { isDecember, day };
}

function parseLineToVerseObject(rawLine, englishTranslation) {
  let trimmed = rawLine.trim();
  const { isDecember, day } = detectDecemberInfo(trimmed);

  // මුලින් "December 1:" හෝ "2026-12-01:" වැනි දිනයක් තිබේ නම් එය වෙන් කර ගැනීම
  trimmed = trimmed
    .replace(/^(?:\d{4}-12-\d{1,2}|(?:december|dec|දෙසැම්බර්)\s*\d{1,2})\s*[:\-–—|]?\s*/i, '')
    .trim();

  const match = trimmed.match(/^([1-3]?\s*[A-Za-z\u0D80-\u0DFF]+\s+\d+:\d+(?:-\d+)?)\s*[:\-–—]\s*(.+)$/);

  const ref = match ? match[1].trim() : `Admin Verse · ${trimmed.slice(0, 24)}`;
  const si = match ? match[2].trim() : trimmed;

  const related = [
    ['Psalm 119:105', 'ඔබගේ වචනය මාගේ පාදවලට පහනක්ද මාගේ මාවතට ආලෝකයක්ද වේ.'],
    ['John 17:17', 'සත්‍යය තුළින් ඔවුන් ශුද්ධ කරන්න; ඔබගේ වචනය සත්‍යයය.']
  ];

  return {
    ref,
    si,
    en: englishTranslation || '',
    month: isDecember ? 'december' : 'general',
    day,
    meaningSi: 'මෙම පදයේ මූලික අදහස හා දෛනික මඟ පෙන්වීම මෙනෙහි කරන්න.',
    meaningEn: 'Reflect on the core message and daily guidance of this passage in context.',
    related
  };
}

async function translateSiToEnOnline(text) {
  if (!text) return '';
  try {
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=si|en`
    );
    if (!res.ok) return '';
    const data = await res.json();
    return data?.responseData?.translatedText || '';
  } catch (err) {
    console.warn('Translation error:', err);
    return '';
  }
}

function renderCustomVersesManagerList() {
  const container = document.getElementById('customVersesList');
  if (!container) return;

  if (!customCloudVerses.length) {
    container.innerHTML = '<div style="color:#52695c;font-size:13px;">No admin-uploaded verses yet.</div>';
    return;
  }

  container.innerHTML = customCloudVerses.map(item => {
    const tag = item.month === 'december'
      ? ` <span style="background:#e6efe9;color:#1d3b2b;padding:2px 8px;border-radius:999px;font-size:12px;">December${item.day ? ` ${item.day}` : ''}</span>`
      : '';
    return `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;background:#ffffff;border:1px solid #d5dfd8;border-radius:12px;padding:12px;margin-top:8px;">
        <span>
          <strong>${item.ref}</strong>${tag}<br>
          ${item.si}<br>
          <small style="color:#52695c;">${item.en || ''}</small>
        </span>
        <button type="button" class="delete-custom-verse-btn" data-id="${item.id}" style="font-family:inherit;font-weight:600;border-radius:10px;padding:8px 12px;border:none;background:#1d3b2b;color:#f5f2eb;cursor:pointer;">Delete</button>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.delete-custom-verse-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const docId = btn.dataset.id;
      if (!docId) return;
      try {
        await deleteDoc(doc(db, 'customVerses', docId));
        toast('Uploaded verse removed');
      } catch (err) {
        console.error('Failed to delete custom verse:', err);
        toast('Unable to delete (check Admin login)');
      }
    });
  });
}

function startLiveCustomVersesSync() {
  try {
    const cached = localStorage.getItem(CUSTOM_VERSES_CACHE_KEY);
    if (cached) {
      customCloudVerses = JSON.parse(cached) || [];
      renderCustomVersesManagerList();
      renderDecemberList();
    }
  } catch {}

  const q = query(collection(db, 'customVerses'), orderBy('createdAt', 'desc'));
  onSnapshot(
    q,
    snapshot => {
      customCloudVerses = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      localStorage.setItem(CUSTOM_VERSES_CACHE_KEY, JSON.stringify(customCloudVerses));
      renderCustomVersesManagerList();
      renderDecemberList();

      const resolved = resolveDefaultVerse();
      if (resolved) {
        activeVerse = resolved;
        displayVerse(activeVerse);
        loadReflectionForRef(activeVerse.ref);
      }
    },
    err => {
      console.warn('Live verses listener error:', err);
    }
  );
}

function isAdminRequestedByUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('admin') === '1' || window.location.hash === '#admin';
}

function setupAdminPanel() {
  const adminSection = document.getElementById('adminSection');
  const openAdminBtn = document.getElementById('openAdminPortalBtn');
  const emailInput = document.getElementById('adminEmail');
  const passInput = document.getElementById('adminPassword');
  const loginBtn = document.getElementById('adminLoginBtn');
  const logoutBtn = document.getElementById('adminLogoutBtn');
  const loginSection = document.getElementById('adminLoginSection');
  const editorSection = document.getElementById('adminEditorSection');
  const loggedInUserEl = document.getElementById('adminLoggedInUser');
  const docxFileInput = document.getElementById('docxFileInput');
  const previewBox = document.getElementById('docxPreviewBox');
  const publishBtn = document.getElementById('publishDocxBtn');

  let portalOpenedManually = isAdminRequestedByUrl();
  let currentIsAdmin = false;

  function updateAdminVisibility() {
    if (!adminSection) return;
    const shouldShowSection = currentIsAdmin || portalOpenedManually;
    adminSection.style.display = shouldShowSection ? 'block' : 'none';

    if (loginSection) loginSection.style.display = currentIsAdmin ? 'none' : 'block';
    if (editorSection) editorSection.style.display = currentIsAdmin ? 'block' : 'none';
  }

  openAdminBtn?.addEventListener('click', () => {
    portalOpenedManually = true;
    updateAdminVisibility();
    adminSection?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#admin') {
      portalOpenedManually = true;
      updateAdminVisibility();
    }
  });

  onAuthStateChanged(auth, user => {
    const email = (user?.email || '').toLowerCase();
    currentIsAdmin = Boolean(user && !user.isAnonymous && ADMIN_EMAILS.includes(email));
    if (loggedInUserEl) {
      loggedInUserEl.textContent = currentIsAdmin ? `Admin: ${user.email}` : '';
    }
    updateAdminVisibility();
  });

  loginBtn?.addEventListener('click', async () => {
    const email = (emailInput?.value || '').trim();
    const password = passInput?.value || '';
    if (!email || !password) {
      toast('Enter admin email and password');
      return;
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const signedInEmail = (cred.user?.email || '').toLowerCase();
      if (!ADMIN_EMAILS.includes(signedInEmail)) {
        await signOut(auth);
        toast('This email is not authorized as Admin');
        return;
      }
      toast('Admin logged in');
    } catch (err) {
      console.error('Admin login failed:', err);
      toast('Invalid admin credentials');
    }
  });

  logoutBtn?.addEventListener('click', async () => {
    try {
      await signOut(auth);
      portalOpenedManually = false;
      toast('Admin logged out');
    } catch (err) {
      console.error('Logout error:', err);
    }
  });

  docxFileInput?.addEventListener('change', async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!window.mammoth) {
      toast('mammoth.js not loaded');
      return;
    }

    const isDecFile = /dec(?:ember)?|දෙසැම්බර්/i.test(file.name);
    const arrayBuffer = await file.arrayBuffer();
    const result = await window.mammoth.extractRawText({ arrayBuffer });
    extractedDocxLines = result.value
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean)
      .map((line, index) => {
        const info = detectDecemberInfo(line);
        if (isDecFile && !info.isDecember) {
          return `December ${index + 1}: ${line}`;
        }
        return line;
      });

    if (previewBox) {
      previewBox.innerHTML =
        `<strong>${extractedDocxLines.length} lines found in "${file.name}":</strong><br>` +
        extractedDocxLines.slice(0, 6).map(l => `• ${l}`).join('<br>');
    }
  });

  publishBtn?.addEventListener('click', async () => {
    if (!currentIsAdmin) {
      toast('Admin login required');
      return;
    }
    if (!extractedDocxLines.length) {
      toast('Select a .docx Word file first');
      return;
    }

    publishBtn.disabled = true;
    publishBtn.textContent = 'Translating & Publishing...';

    try {
      for (const line of extractedDocxLines) {
        const enText = await translateSiToEnOnline(line);
        const verseObj = parseLineToVerseObject(line, enText);
        const docId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

        await setDoc(doc(db, 'customVerses', docId), {
          ...verseObj,
          createdAt: serverTimestamp()
        });
      }

      toast(`Published ${extractedDocxLines.length} verses & saved to app`);
      extractedDocxLines = [];
      if (docxFileInput) docxFileInput.value = '';
      if (previewBox) previewBox.innerHTML = '';
    } catch (err) {
      console.error('Publish failed:', err);
      toast('Publish failed — check Firestore rules & Admin login');
    } finally {
      publishBtn.disabled = false;
      publishBtn.textContent = 'Translate & Publish';
    }
  });
}

renderFavorites();
renderDecemberList();
startLiveCustomVersesSync();
setupAdminPanel();
loadReflectionForRef((activeVerse || today).ref);
loadReflectionHistory();
