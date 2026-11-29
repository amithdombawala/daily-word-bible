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

const ADMIN_EMAILS = ["admin@dailyword.app"];
const CUSTOM_VERSES_CACHE_KEY = "dailyword-custom-verses-cache";

let tinyLineStyleReady = false;

function ensureTinyShineLineKeyframes() {
  if (tinyLineStyleReady) return;
  tinyLineStyleReady = true;

  const styleEl = document.createElement("style");
  styleEl.textContent = `
    @keyframes dailywordTinyLineMove {
      0% { left: -24px; opacity: 0; }
      15% { opacity: 0.9; }
      85% { opacity: 0.9; }
      100% { left: calc(100% + 24px); opacity: 0; }
    }
  `;
  document.head.appendChild(styleEl);
}

function apply3DButtonStyle(btn, isTodayHighlight = false) {
  if (!btn) return;
  ensureTinyShineLineKeyframes();

  btn.style.position = "relative";
  btn.style.overflow = "hidden";
  btn.style.fontFamily = "inherit";
  btn.style.fontWeight = "600";
  btn.style.borderRadius = "14px";
  btn.style.padding = "12px 16px";
  btn.style.cursor = "pointer";
  btn.style.transition = "transform 0.12s ease, box-shadow 0.12s ease";

  const restShadow = isTodayHighlight
    ? "inset 0 1px 0 rgba(255,255,255,0.18), 0 4px 0 #0d1f17, 0 8px 18px rgba(25,56,42,0.22)"
    : "inset 0 1px 0 rgba(255,255,255,0.92), 0 4px 0 #b4c2b8, 0 8px 16px rgba(25,56,42,0.08)";

  const pressShadow = isTodayHighlight
    ? "inset 0 2px 5px rgba(0,0,0,0.28), 0 1px 0 #0d1f17, 0 3px 8px rgba(25,56,42,0.14)"
    : "inset 0 2px 4px rgba(25,56,42,0.15), 0 1px 0 #b4c2b8, 0 3px 8px rgba(25,56,42,0.08)";

  if (isTodayHighlight) {
    btn.style.background = "linear-gradient(180deg, #25523e 0%, #19382a 100%)";
    btn.style.color = "#f5f2eb";
    btn.style.border = "1px solid #11261d";
  } else {
    btn.style.background = "linear-gradient(180deg, #fdfcf9 0%, #efe9dc 100%)";
    btn.style.color = "#19382a";
    btn.style.border = "1px solid #cad5cd";
  }

  btn.style.boxShadow = restShadow;

  if (!btn.querySelector(".dw-tiny-shine-line")) {
    const line = document.createElement("span");
    line.className = "dw-tiny-shine-line";
    line.style.position = "absolute";
    line.style.top = "0";
    line.style.left = "-24px";
    line.style.width = "2px";
    line.style.height = "100%";
    line.style.pointerEvents = "none";
    line.style.background = isTodayHighlight
      ? "rgba(245, 242, 235, 0.72)"
      : "rgba(25, 56, 42, 0.28)";
    line.style.boxShadow = isTodayHighlight
      ? "0 0 8px rgba(245, 242, 235, 0.75)"
      : "0 0 6px rgba(255, 255, 255, 0.9)";
    line.style.animation = "dailywordTinyLineMove 3.2s linear infinite";
    btn.appendChild(line);
  }

  btn.addEventListener("pointerdown", () => {
    btn.style.transform = "translateY(3px)";
    btn.style.boxShadow = pressShadow;
  });

  const release = () => {
    btn.style.transform = "translateY(0)";
    btn.style.boxShadow = restShadow;
  };

  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointerleave", release);
}

function decorateStaticButtons() {
  document.querySelectorAll("button").forEach(btn => {
    if (!btn.classList.contains("nov-verse-button")) {
      apply3DButtonStyle(btn, true);
    }
  });
}

const verses = [
  {
    ref: 'Philippians 4:13',
    si: 'ක්‍රිස්තුස්වහන්සේ දෙන ශක්තිය තුළින් අභියෝග හමුවේ ඉදිරියට යාමට හැකියාව ලැබේ.',
    en: 'Strength is found through Christ to face every situation.',
    meaningSi: 'අපගේ ශක්තිය අප තුළින් පමණක් නොව දෙවියන්වහන්සේගේ උපකාරයෙන් ලැබෙන බව සිහි කරන්න.',
    meaningEn: 'Our strength is not self-made; it is renewed through trust and reliance on God.',
    related: [
      ['Isaiah 40:31', 'දෙවියන්වහන්සේ කෙරෙහි බලා සිටින අයට අලුත් ශක්තිය ලැබේ.'],
      ['Psalm 28:7', 'ස්වාමීන්වහන්සේ අපගේ ශක්තිය සහ පලිහය.'],
      ['Ephesians 6:10', 'ස්වාමීන්වහන්සේ තුළ ශක්තිමත් වන්න.']
    ]
  },
  {
    ref: 'Proverbs 3:5',
    si: 'ඔබගේම අවබෝධය මත පමණක් රඳා නොසිට මුළු හදවතින්ම ස්වාමීන්වහන්සේ කෙරෙහි විශ්වාස කරන්න.',
    en: 'Trust in the Lord with all your heart and do not lean only on your own understanding.',
    meaningSi: 'සෑම දෙයක්ම පැහැදිලි නැති අවස්ථාවලදීත් දෙවියන්වහන්සේගේ මඟපෙන්වීම කෙරෙහි විශ්වාසය තබන්න.',
    meaningEn: 'Even when the path ahead is uncertain, trusting God brings steady direction.',
    related: [
      ['Proverbs 3:6', 'ඔබගේ සියලු මාර්ගවල උන්වහන්සේ පිළිගන්න.'],
      ['Psalm 37:5', 'ඔබගේ මාර්ගය ස්වාමීන්වහන්සේට භාර දෙන්න.'],
      ['Isaiah 26:3', 'දෙවියන්වහන්සේ කෙරෙහි විශ්වාස කරන අයට සාමය ලැබේ.']
    ]
  },
  {
    ref: 'Matthew 11:28',
    si: 'වෙහෙසට පත්ව බර උසුලන සැමට විවේකය සහ සැනසීම ලැබේ.',
    en: 'Rest and relief are offered to all who are weary and burdened.',
    meaningSi: 'සිතේ බර සහ වෙහෙස තනිවම දරාගැනීමට වඩා විවේකය හා සාමය සොයන්න.',
    meaningEn: 'You do not have to carry heavy burdens alone; rest is available for your spirit.',
    related: [
      ['Psalm 55:22', 'ඔබගේ බර ස්වාමීන්වහන්සේ මත තබන්න.'],
      ['1 Peter 5:7', 'ඔබගේ සියලු කනස්සල්ල උන්වහන්සේ මත තබන්න.'],
      ['John 14:27', 'සාමය දීමේ පොරොන්දුව.']
    ]
  },
  {
    ref: 'Psalm 23:1',
    si: 'ස්වාමීන්වහන්සේ එඬේරෙකු මෙන් රැකබලා ගන්නා බැවින් කිසි අඩුවක් නොවේ.',
    en: 'With the Lord caring like a shepherd, nothing essential is lacking.',
    meaningSi: 'එඬේරෙකු රැළ රැකබලා ගන්නා සේ දෙවියන්වහන්සේගේ රැකවරණය සහ මඟපෙන්වීම ලැබේ.',
    meaningEn: 'Like a shepherd guiding the flock, God provides care, protection, and direction.',
    related: [
      ['John 10:11', 'යහපත් එඬේරාගේ රැකවරණය.'],
      ['Psalm 34:10', 'ස්වාමීන්වහන්සේ සොයන අයට යහපත් දේවලින් අඩුවක් නොවේ.'],
      ['Isaiah 40:11', 'මෘදු ලෙස රැකබලා ගැනීමේ පොරොන්දුව.']
    ]
  }
];

const localDate = new Date();
const dayStart = new Date(localDate.getFullYear(), localDate.getMonth(), localDate.getDate());

const dateEl = document.getElementById('date');
if (dateEl) {
  dateEl.textContent = localDate.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

const november2026 = {
  20: 0, 21: 1, 22: 2, 23: 3, 24: 4, 25: 5,
  26: 6, 27: 7, 28: 8, 29: 9, 30: 10
};

const novPlan = [
  { ref: 'යෙසායා 6:8 / Isaiah 6:8', si: 'දෙවියන්වහන්සේගේ කැඳවීමට කැමැත්තෙන් ඉදිරිපත් වීමේ ආකල්පය.', en: 'Willingness to answer the call to serve.', meaningSi: 'දෙවියන්වහන්සේගේ කැඳවීමට කැමැත්තෙන් ප්‍රතිචාර දක්වා සේවයට සූදානම් වීම.', meaningEn: 'Respond willingly to God’s call and be ready to serve.', related: [['Exodus 3:10', 'කැඳවීම සහ යැවීම.'], ['1 Samuel 3:10', 'සවන් දීමට සූදානම් වීම.']] },
  { ref: 'කොලොස්සි 4:5–6 / Colossians 4:5-6', si: 'ප්‍රඥාවෙන් හා කරුණාවෙන් යුත් හැසිරීම හා කතාව.', en: 'Walking in wisdom and speaking with grace.', meaningSi: 'අන් අය සමඟ ප්‍රඥාවෙන් හා කරුණාවෙන් හැසිරෙන්න.', meaningEn: 'Live wisely and speak to others with grace and kindness.', related: [['Ephesians 5:15-16', 'ප්‍රඥාවෙන් ජීවත් වී කාලය ප්‍රයෝජනයට ගන්න.'], ['Proverbs 15:1', 'මෘදු පිළිතුර කෝපය පහ කරයි.']] },
  { ref: 'මතෙව් 9:37-38 / Matthew 9:37-38', si: 'අස්වැන්න බොහෝ වුවත් සේවකයන් ස්වල්ප වීම ගැන යාච්ඤා කිරීම.', en: 'Praying for laborers for a plentiful harvest.', meaningSi: 'ශුභාරංචිය අවශ්‍ය අය වෙනුවෙන් යාච්ඤා කරන්න.', meaningEn: 'Pray for those who need the good news and for willing workers.', related: [['Luke 10:2', 'සේවකයන් එවන ලෙස යාච්ඤා කිරීම.'], ['John 4:35', 'අස්වැන්න දෙස බැලීම.']] },
  { ref: 'ක්‍රියා 13:47 / Acts 13:47', si: 'ජාතීන් අතර ගැළවීමේ ආලෝකයක් ලෙස සිටීම.', en: 'Being a light of salvation among the nations.', meaningSi: 'දෙවියන්වහන්සේගේ ගැළවීමේ පණිවිඩය බෙදාගන්න.', meaningEn: 'Share God’s message of salvation with people everywhere.', related: [['Isaiah 49:6', 'ජාතීන්ට ආලෝකයක් වීම.'], ['Matthew 28:19', 'ගෝලයන් කිරීමේ කැඳවීම.']] },
  { ref: 'ක්‍රියා 1:8 / Acts 1:8', si: 'ශුද්ධාත්මයාණන්ගේ බලයෙන් සාක්ෂි දැරීම.', en: 'Receiving power through the Holy Spirit to bear witness.', meaningSi: 'ශුද්ධාත්මයාණන්ගේ උපකාරයෙන් සාක්ෂි දරන්න.', meaningEn: 'Witness with the help of the Holy Spirit.', related: [['Matthew 28:19-20', 'ගෝලයන් කිරීම.'], ['2 Timothy 1:8', 'සාක්ෂි දැරීමේ ධෛර්යය.']] },
  { ref: 'රෝම 10:14-15 / Romans 10:14-15', si: 'පණිවිඩය ඇසීමට සහ බෙදාගැනීමට ඇති වැදගත්කම.', en: 'The importance of hearing and sharing the message.', meaningSi: 'අන් අයට පණිවිඩය ඇසීමට එය බෙදාගන්නා අය අවශ්‍යය.', meaningEn: 'People need to hear the message shared.', related: [['Isaiah 52:7', 'යහපත් පණිවිඩය ගෙන එන්නා.'], ['Mark 16:15', 'පණිවිඩය බෙදාගැනීම.']] },
  { ref: '2 තිමෝති 4:2 / 2 Timothy 4:2', si: 'සෑම අවස්ථාවකම ඉවසීමෙන් හා ඉගැන්වීමෙන් වචනය බෙදාගැනීම.', en: 'Being ready with patience and instruction to share the word.', meaningSi: 'දෙවියන්වහන්සේගේ වචනය ඉවසීමෙන් හා ප්‍රේමයෙන් බෙදාගන්න.', meaningEn: 'Be ready to share the word with patience and love.', related: [['1 Peter 3:15', 'මෘදුකමින් පිළිතුරු දීම.'], ['Colossians 4:5-6', 'කරුණාවෙන් කතා කිරීම.']] },
  { ref: 'ගීතාවලිය 96:3 / Psalm 96:3', si: 'සියලු ජනයා අතර මහිමය සහ ආශ්චර්ය ක්‍රියා ප්‍රකාශ කිරීම.', en: 'Declaring glory and wonderful works among all people.', meaningSi: 'දෙවියන්වහන්සේගේ යහපත් ක්‍රියා අන් අය සමඟ බෙදාගන්න.', meaningEn: 'Share goodness and wonderful works with others.', related: [['Psalm 105:1', 'ස්වාමීන්වහන්සේගේ ක්‍රියා ප්‍රකාශ කිරීම.'], ['Mark 5:19', 'සිදු වූ යහපත් දේ පැවසීම.']] },
  { ref: 'මතෙව් 5:14 / Matthew 5:14', si: 'ලෝකය තුළ ආලෝකයක් ලෙස පැවතීම.', en: 'Standing as a light in the world.', meaningSi: 'කරුණාව හා යහපත් ක්‍රියා තුළින් අන් අයට ආලෝකයක් වන්න.', meaningEn: 'Be a light to others through kindness and good deeds.', related: [['Matthew 5:16', 'යහපත් ක්‍රියා තුළින් ආලෝකය බැබළීම.'], ['Philippians 2:15', 'ලෝකය තුළ ආලෝකයන් ලෙස සිටීම.']] },
  { ref: 'පිලිප්පි 2:14-15 / Philippians 2:14-15', si: 'මැසිවිලි හා විවාද නැතිව සාමයෙන් හා නිදොස්ව ක්‍රියා කිරීම.', en: 'Doing all things without grumbling or arguing.', meaningSi: 'ස්තුතිවන්තකම හා සාමය තෝරාගෙන අන් අයට ආදර්ශයක් වන්න.', meaningEn: 'Choose gratitude and peace instead of grumbling and arguments.', related: [['Colossians 3:23', 'සෑම දෙයක්ම හදවතින් කිරීම.'], ['Ephesians 4:29', 'ගොඩනඟන වචන කතා කිරීම.']] },
  { ref: '1 පේත්‍රස් 2:9 / 1 Peter 2:9', si: 'තෝරාගත් සෙනඟක් ලෙස ආලෝකයේ ගුණාංග පෙන්වීම.', en: 'Reflecting the virtues of light as a chosen people.', meaningSi: 'දෙවියන්වහන්සේගේ යහපත්කම ඔබගේ ජීවිතයෙන් පෙන්වන්න.', meaningEn: 'Let your life reflect goodness and gratitude.', related: [['Isaiah 43:21', 'ප්‍රශංසාව ප්‍රකාශ කිරීම.'], ['Ephesians 5:8', 'ආලෝකයේ දරුවන් ලෙස ජීවත් වීම.']] }
];

novPlan.forEach(verse => {
  verse.fromNovPlan = true;
});

let customCloudVerses = [];
let activeVerse = null;

function getAllVerses() {
  return [...customCloudVerses, ...verses];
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
          style="display:block;width:100%;text-align:left;padding:10px;color:#94713c;">
          ${ref} — සම්පූර්ණ පදය බලන්න
        </button>
        <div style="display:none;margin-top:10px;line-height:1.8;color:#647067;">
          ${desc}
        </div>
      </div>
    `).join('');

    relatedEl.querySelectorAll('.related-verse-button').forEach(button => {
      apply3DButtonStyle(button, false);
      button.addEventListener('click', () => {
        const verseText = button.nextElementSibling;
        const isHidden = verseText.style.display === 'none';
        verseText.style.display = isHidden ? 'block' : 'none';
        button.textContent = button.textContent.replace(
          isHidden ? 'සම්පූර්ණ පදය බලන්න' : 'පදය සඟවන්න',
          isHidden ? 'පදය සඟවන්න' : 'සම්පූර්ණ පදය බලන්න'
        );
      });
    });
  }
}

function resolveDefaultVerse() {
  const pool = getAllVerses();
  const dayIndex = Math.floor(dayStart.getTime() / 86400000) % pool.length;
  return (
    localDate.getFullYear() === 2026 &&
    localDate.getMonth() === 10 &&
    november2026[localDate.getDate()] !== undefined
  )
    ? novPlan[november2026[localDate.getDate()]]
    : pool[dayIndex];
}

const today = resolveDefaultVerse();
activeVerse = today;
displayVerse(activeVerse);

const novemberList = document.getElementById('novemberList');

if (novemberList) {
  const verseDetail = document.createElement('section');
  verseDetail.style.display = 'none';
  verseDetail.style.padding = '18px';
  verseDetail.style.marginTop = '12px';
  verseDetail.style.border = '1px solid #d8e2da';
  verseDetail.style.borderRadius = '12px';

  const verseTitle = document.createElement('h3');
  const verseText = document.createElement('p');
  verseText.style.fontSize = '1.15rem';
  verseText.style.lineHeight = '1.9';

  const backButton = document.createElement('button');
  backButton.type = 'button';
  backButton.textContent = '← නැවත පද ලැයිස්තුවට';
  apply3DButtonStyle(backButton, true);
  backButton.addEventListener('click', () => {
    verseDetail.style.display = 'none';
    novemberList.style.display = '';
  });

  verseDetail.append(verseTitle, verseText, backButton);
  novemberList.insertAdjacentElement('afterend', verseDetail);

  const currentNovDay =
    localDate.getFullYear() === 2026 && localDate.getMonth() === 10
      ? localDate.getDate()
      : null;

  novemberList.innerHTML = novPlan.map((verse, index) => {
    const dayNum = index + 20;
    return `
      <button type="button"
        class="nov-verse-button"
        data-index="${index}"
        data-day="${dayNum}"
        style="display:block;width:100%;text-align:left;margin-bottom:12px;padding:14px 16px;cursor:pointer;">
        November ${dayNum} — ${verse.ref}
      </button>
    `;
  }).join('');

  novemberList.querySelectorAll('.nov-verse-button').forEach(button => {
    const isTodayBtn = Number(button.dataset.day) === currentNovDay;
    apply3DButtonStyle(button, isTodayBtn);

    button.addEventListener('click', () => {
      const verse = novPlan[Number(button.dataset.index)];
      if (!verse) return;

      activeVerse = verse;
      verseTitle.textContent = verse.ref;
      verseText.textContent = verse.si;
      novemberList.style.display = 'none';
      verseDetail.style.display = 'block';

      displayVerse(verse);
      loadReflectionForRef(activeVerse.ref);
      document.getElementById('reference')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    });
  });
}

function toast(message) {
  const element = document.getElementById('toast');
  if (!element) return;
  element.textContent = message;
  element.style.display = 'block';
  setTimeout(() => {
    element.style.display = 'none';
  }, 2200);
}

function getFavorites() {
  return JSON.parse(localStorage.getItem('dailyword-favorites') || '[]');
}

function renderFavorites() {
  const favorites = getFavorites();
  const element = document.getElementById('favorites');
  if (!element) return;

  if (!favorites.length) {
    element.innerHTML =
      '<div style="color:#768078;font-size:13px">No saved verses yet.</div>';
    return;
  }

  element.innerHTML = favorites.map(verse => `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;background:#ffffff;border:1px solid #d8e2da;border-radius:12px;padding:12px;margin-bottom:8px;">
      <span><strong>${verse.ref}</strong><br>${verse.si}</span>
      <button type="button" data-ref="${verse.ref}">Remove</button>
    </div>
  `).join('');

  element.querySelectorAll('button').forEach(button => {
    apply3DButtonStyle(button, true);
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
    toast('This verse is already saved');
    return;
  }

  favorites.unshift({
    ref: targetVerse.ref,
    si: targetVerse.si,
    en: targetVerse.en
  });

  localStorage.setItem('dailyword-favorites', JSON.stringify(favorites));
  renderFavorites();
  toast('Verse saved to favorites');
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
      toast('Verse copied to clipboard');
    } catch {
      toast('Unable to share');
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

  historyElement.innerHTML = '<h3>Reflection History</h3>';

  try {
    const user = await connectFirebase();
    const reflectionsRef = collection(db, 'users', user.uid, 'reflections');
    const historyQuery = query(reflectionsRef, orderBy('updatedAt', 'desc'));
    const snapshot = await getDocs(historyQuery);

    if (snapshot.empty) {
      historyElement.innerHTML += '<p>No saved reflections yet.</p>';
      return;
    }

    snapshot.forEach(item => {
      const data = item.data();

      const entry = document.createElement('div');
      entry.style.padding = '12px';
      entry.style.margin = '8px 0';
      entry.style.border = '1px solid #ddd';
      entry.style.borderRadius = '8px';

      const heading = document.createElement('strong');
      heading.textContent = data.verseRef || 'Saved reflection';

      const paragraph = document.createElement('p');
      paragraph.textContent = data.reflection || '';

      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.textContent = 'Delete';
      deleteButton.style.backgroundColor = '#dc3545';
      deleteButton.style.color = 'white';
      deleteButton.style.border = 'none';
      deleteButton.style.padding = '8px 14px';
      deleteButton.style.borderRadius = '5px';
      deleteButton.style.cursor = 'pointer';

      deleteButton.addEventListener('click', async () => {
        try {
          await deleteReflectionFromFirebase(item.id);
          localStorage.removeItem('dailyword-reflection-' + (data.verseRef || ''));
          toast('Reflection deleted');
          await loadReflectionHistory();
        } catch (error) {
          console.error('Could not delete reflection:', error);
          toast('Unable to delete reflection');
        }
      });

      entry.append(heading, paragraph, deleteButton);
      historyElement.appendChild(entry);
    });
  } catch (error) {
    console.error('Could not load reflection history:', error);
    historyElement.innerHTML += '<p>Unable to load reflection history.</p>';
  }
}

saveReflectionButton?.addEventListener('click', async () => {
  if (!reflectionBox) return;
  const targetRef = (activeVerse || today).ref;
  const value = reflectionBox.value.trim();
  localStorage.setItem('dailyword-reflection-' + targetRef, value);

  try {
    await saveReflectionToFirebase(targetRef, value);
    toast('Reflection saved');
    await loadReflectionHistory();
  } catch (error) {
    console.error('Could not save reflection:', error);
    toast('Saved locally; cloud sync failed');
  }
});

let extractedDocxLines = [];

function parseLineToVerseObject(rawLine, englishTranslation) {
  const trimmed = rawLine.trim();
  const match = trimmed.match(/^([1-3]?\s*[A-Za-z\u0D80-\u0DFF]+\s+\d+:\d+(?:-\d+)?)\s*[:\-–—]\s*(.+)$/);

  const ref = match ? match[1].trim() : `Admin Verse · ${trimmed.slice(0, 24)}`;
  const si = match ? match[2].trim() : trimmed;

  const related = [
    ['Psalm 119:105', 'මාර්ගයට ආලෝකය සහ මඟපෙන්වීම ලබා දෙන වචනය.'],
    ['John 17:17', 'සත්‍යය තුළින් ස්ථිර කිරීමේ මඟපෙන්වීම.']
  ];

  return {
    ref,
    si,
    en: englishTranslation || '',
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
    container.innerHTML = '<div style="color:#768078;font-size:13px;">No admin-uploaded verses yet.</div>';
    return;
  }

  container.innerHTML = customCloudVerses.map(item => `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;background:#ffffff;border:1px solid #d8e2da;border-radius:12px;padding:12px;margin-top:8px;">
      <span>
        <strong>${item.ref}</strong><br>
        ${item.si}<br>
        <small style="color:#647067;">${item.en || ''}</small>
      </span>
      <button type="button" class="delete-custom-verse-btn" data-id="${item.id}">Delete</button>
    </div>
  `).join('');

  container.querySelectorAll('.delete-custom-verse-btn').forEach(btn => {
    apply3DButtonStyle(btn, true);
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
    }
  } catch {}

  const q = query(collection(db, 'customVerses'), orderBy('createdAt', 'desc'));
  onSnapshot(
    q,
    snapshot => {
      customCloudVerses = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      localStorage.setItem(CUSTOM_VERSES_CACHE_KEY, JSON.stringify(customCloudVerses));
      renderCustomVersesManagerList();

      if (customCloudVerses.length > 0 && !activeVerse?.fromNovPlan) {
        activeVerse = customCloudVerses[0];
        displayVerse(activeVerse);
      }
    },
    err => {
      console.warn('Live verses listener error:', err);
    }
  );
}

function setupAdminPanel() {
  const emailInput = document.getElementById('adminEmail');
  const passInput = document.getElementById('adminPassword');
  const loginBtn = document.getElementById('adminLoginBtn');
  const logoutBtn = document.getElementById('adminLogoutBtn');
  const loginSection = document.getElementById('adminLoginSection');
  const editorSection = document.getElementById('adminEditorSection');
  const docxFileInput = document.getElementById('docxFileInput');
  const previewBox = document.getElementById('docxPreviewBox');
  const publishBtn = document.getElementById('publishDocxBtn');

  onAuthStateChanged(auth, user => {
    const isAdmin = Boolean(
      user && !user.isAnonymous && ADMIN_EMAILS.includes((user.email || '').toLowerCase())
    );
    if (loginSection) loginSection.style.display = isAdmin ? 'none' : 'block';
    if (editorSection) editorSection.style.display = isAdmin ? 'block' : 'none';
  });

  loginBtn?.addEventListener('click', async () => {
    const email = (emailInput?.value || '').trim();
    const password = passInput?.value || '';
    if (!email || !password) {
      toast('Enter admin email and password');
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast('Admin logged in');
    } catch (err) {
      console.error('Admin login failed:', err);
      toast('Invalid admin credentials');
    }
  });

  logoutBtn?.addEventListener('click', async () => {
    try {
      await signOut(auth);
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

    const arrayBuffer = await file.arrayBuffer();
    const result = await window.mammoth.extractRawText({ arrayBuffer });
    extractedDocxLines = result.value
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean);

    if (previewBox) {
      previewBox.innerHTML =
        `<strong>${extractedDocxLines.length} lines found:</strong><br>` +
        extractedDocxLines.slice(0, 6).map(l => `• ${l}`).join('<br>');
    }
  });

  publishBtn?.addEventListener('click', async () => {
    if (!extractedDocxLines.length) {
      toast('Select a .docx file first');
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

      toast(`Published ${extractedDocxLines.length} verses to all users`);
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

decorateStaticButtons();
setupAdminPanel();
startLiveCustomVersesSync();
renderFavorites();
loadReflectionForRef(today.ref);
loadReflectionHistory();
