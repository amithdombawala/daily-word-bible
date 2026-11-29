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

const ADMIN_EMAILS = ["admin@dailyword.app","amithdombawala@gmail.com"];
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

const november2026 = {
  20: 0, 21: 1, 22: 2, 23: 3, 24: 4, 25: 5,
  26: 6, 27: 7, 28: 8, 29: 9, 30: 10
};

const novPlan = [
  { ref: 'යෙසායා 6:8 / Isaiah 6:8', si: 'එවිට: මම කවරෙකු යවම්ද? අප උදෙසා යන්නේ කවුදැයි කියන්නා වූ ස්වාමීන්වහන්සේගේ හඬ මට ඇසුණේය. මමද: මෙන්න මම මෙහිය; මා යැවුව මැනවයි කීමි.', en: 'Then I heard the Lord ask whom to send, and I answered, "Here I am; send me."', meaningSi: 'දෙවියන්වහන්සේගේ කැඳවීමට කැමැත්තෙන් ප්‍රතිචාර දක්වා සේවයට සූදානම් වීම.', meaningEn: 'Respond willingly to God’s call and be ready to serve.', related: [['Exodus 3:10', 'දෙවියන්වහන්සේ මෝසෙස්ව යැවූ සේක.'], ['1 Samuel 3:10', 'කතා කළ මැනව; ඔබගේ සේවකයා අසයි.']] },
  { ref: 'කොලොස්සි 4:5–6 / Colossians 4:5-6', si: '5 නුඹලා ප්‍රස්තාව අල්ලාගනිමින්, පිටත සිටින්නන් කෙරෙහි ප්‍රඥාවෙන් ක්‍රියාකරන්න. 6 නුඹලා එකිනෙකාට උත්තරදිය යුතු කෙසේදැයි දැනගන්නා පිණිස, නුඹලාගේ කථාව නිතරම ලුණෙන් රසවත්වූ, අනුග්‍රහයෙන් යුක්තවූ කථාවක් වේවා.', en: 'Act wisely toward outsiders, make the most of every opportunity, and let your speech always be gracious.', meaningSi: 'අන් අය සමඟ ප්‍රඥාවෙන් හා කරුණාවෙන් හැසිරෙන්න.', meaningEn: 'Live wisely and speak to others with grace and kindness.', related: [['Ephesians 5:15-16', 'ප්‍රඥාවෙන් ජීවත් වී කාලය ප්‍රයෝජනයට ගන්න.'], ['Proverbs 15:1', 'මෘදු පිළිතුර කෝපය පහ කරයි.']] },
  { ref: 'මතෙව් 9:37-38 / Matthew 9:37-38', si: '37 එවිට උන්වහන්සේ තමන් ගෝලයන්ට කථාකොට: ගොයම නම් බොහෝය, නුමුත් ගොවියෝ ස්වල්ප දෙනෙක්ය. 38 එබැවින් තමන් ගොයම් කැපීමට ගොවියන් එවන ලෙස ගොයමේ ස්වාමීන්වහන්සේට යාච්ඤාකරන්නැයි කීසේක.', en: 'The harvest is plentiful, but the workers are few; pray to the Lord of the harvest to send out workers.', meaningSi: 'ශුභාරංචිය අවශ්‍ය අය වෙනුවෙන් යාච්ඤා කරන්න.', meaningEn: 'Pray for those who need the good news and for willing workers.', related: [['Luke 10:2', 'අස්වැන්නට සේවකයන් එවන ලෙස යාච්ඤා කරන්න.'], ['John 4:35', 'අස්වැන්න සඳහා ඇස් ඔසවා බලන්න.']] },
  { ref: 'ක්‍රියා 13:47 / Acts 13:47', si: 'මක්නිසාද ස්වාමීන්වහන්සේ අපට මෙසේ අණකළසේක, කෙසේදයත්: නුඹ පොළොවේ සීමා දක්වා ගැළවීම වන පිණිස අන්‍යජාතීන්ට නුඹ එළියක් කොට තැබුවෙමියි කියා තිබේයයි කීවෝය.', en: 'I have made you a light for the nations so that salvation may reach to the ends of the earth.', meaningSi: 'දෙවියන්වහන්සේගේ ගැළවීමේ පණිවිඩය බෙදාගන්න.', meaningEn: 'Share God’s message of salvation with people everywhere.', related: [['Isaiah 49:6', 'ජාතීන්ට ආලෝකයක් වීමේ කැඳවීම.'], ['Matthew 28:19', 'සියලු ජාතීන් වෙත ගොස් ගෝලයන් කරන්න.']] },
  { ref: 'ක්‍රියා 1:8 / Acts 1:8', si: 'නුමුත් ශුද්ධාත්මයාණන්වහන්සේ නුඹලා කෙරෙහි පැමිණි කල නුඹලා බලය ලබන්නහුය. එවිට නුඹලා යෙරුසලමෙහිද මුළු යුදයෙහිද සමාරියෙහිද පොළොවේ සීමාව දක්වාද මාගේ සාක්ෂිකාරයෝ වන්නහුයයි කීසේක.', en: 'You will receive power when the Holy Spirit comes on you, and you will be my witnesses to the ends of the earth.', meaningSi: 'ශුද්ධාත්මයාණන්ගේ උපකාරයෙන් යේසුස්වහන්සේ ගැන සාක්ෂි දරන්න.', meaningEn: 'Witness for Jesus with the help of the Holy Spirit.', related: [['Matthew 28:19-20', 'ගෝලයන් කරන්න.'], ['2 Timothy 1:8', 'ස්වාමීන් ගැන සාක්ෂි දැරීමට ලජ්ජා නොවන්න.']] },
  { ref: 'රෝම 10:14-15 / Romans 10:14-15', si: '14 එසේ නම් ඔවුන් තමුන් විසින් අදහා නොගත්තාවූ කෙනෙකුට යාච්ඤාකරන්නේ කොහොමද? තමුන් නොඇසුවාවූ කෙනෙකු අදහන්නේ කොහොමද? දේශනාකරන්නෙකු නැතුව අසන්නේ කොහොමද? 15 සමහරු යවනු ලැබුවොත් මිස දේශනාකරන්නේ කොහොමද? මේ සම්බන්ධව: යහපත් දේ ගැන ශුභාරංචිය ගෙනෙන්නන්ගේ පාද කොපමණ අලංකාරද කියා ලියා තිබේ.', en: 'How can people believe without hearing, and how can they hear unless messengers are sent with good news?', meaningSi: 'අන් අයට ශුභාරංචිය ඇසීමට එය බෙදාගන්නා අය අවශ්‍යය.', meaningEn: 'People need to hear the good news.', related: [['Isaiah 52:7', 'සාමයේ ශුභාරංචිය ගෙන එන්නා.'], ['Mark 16:15', 'මුළු ලෝකයටම ශුභාරංචිය දේශනා කරන්න.']] },
  { ref: '2 තිමෝති 4:2 / 2 Timothy 4:2', si: 'වචනය දේශනා කරන්න; කලටත් අකලටත් වැඩේ යෙදී සිටින්න; සියලු ආකාර ඉවසිලිවන්තකමෙන් සහ ඉගැන්වීමෙන් තරවටුකර, අවවාදකර, අනුශාසනාකරන්න කියාය.', en: 'Preach the word and be ready at all times, correcting, encouraging, and teaching with patience.', meaningSi: 'දෙවියන්වහන්සේගේ වචනය ඉවසීමෙන් හා ප්‍රේමයෙන් බෙදාගන්න.', meaningEn: 'Be ready to share God’s word with patience and love.', related: [['1 Peter 3:15', 'බලාපොරොත්තුව ගැන මෘදුකමින් පිළිතුරු දෙන්න.'], ['Colossians 4:5-6', 'ප්‍රඥාවෙන් හැසිරෙමින් කරුණාවෙන් කතා කරන්න.']] },
  { ref: 'ගීතාවලිය 96:3 / Psalm 96:3', si: 'උන්වහන්සේගේ මහිමය ජාතීන් අතරේද උන්වහන්සේගේ ආශ්චර්ය ක්‍රියා සියලු මනුෂ්‍ය වර්ගයන් අතරේද ප්‍රකාශ කරව්.', en: 'Declare God’s glory among the nations and wonderful deeds among all peoples.', meaningSi: 'දෙවියන්වහන්සේගේ යහපත් ක්‍රියා අන් අය සමඟ බෙදාගන්න.', meaningEn: 'Share God’s goodness and wonderful works with others.', related: [['Psalm 105:1', 'ස්වාමීන්වහන්සේගේ ක්‍රියා ප්‍රකාශ කරන්න.'], ['Mark 5:19', 'ස්වාමීන් කළ දේ ගැන කියන්න.']] },
  { ref: 'මතෙව් 5:14 / Matthew 5:14', si: 'නුඹලා ලෝකයේ ආලෝකයය. කන්දක් මුදුනෙහි තිබෙන නුවරක් සඟවන්ට නොහැකිය.', en: 'You are the light of the world; a city set on a hill cannot be hidden.', meaningSi: 'කරුණාව හා යහපත් ක්‍රියා තුළින් අන් අයට ආලෝකයක් වන්න.', meaningEn: 'Be a light to others through kindness and good deeds.', related: [['Matthew 5:16', 'ඔබගේ ආලෝකය බැබළෙන්නට ඉඩ දෙන්න.'], ['Philippians 2:15', 'ලෝකය තුළ ආලෝකයන් ලෙස බැබළෙන්න.']] },
  { ref: 'පිලිප්පි 2:14-15 / Philippians 2:14-15', si: '14 මැසිවිලිද විවාදද නැතුව සියල්ල කරපල්ලා; 15 වංකවූ හිතුවක්කාරවූ පරම්පරාවක් අතරේ නුඹලා නිදොස්ව, අහිංසකව, දෙවියන්වහන්සේගේ නිර්දෝෂ දරුවන් වන පිණිස, ඔවුන් අතරේ ජීවනයේ වචනය පාමින් ආලෝකවල් මෙන් ලෝකයෙහි දක්නා ලැබෙන්නහුය.', en: 'Do everything without grumbling or arguing so you shine as lights in the world holding out the word of life.', meaningSi: 'ස්තුතිවන්තකම හා සාමය තෝරාගෙන අන් අයට ආදර්ශයක් වන්න.', meaningEn: 'Choose gratitude and peace instead of grumbling and arguments.', related: [['Colossians 3:23', 'සෑම දෙයක්ම හදවතින් කරන්න.'], ['Ephesians 4:29', 'අන් අය ගොඩනඟන වචන කතා කරන්න.']] },
  { ref: '1 පේත්‍රස් 2:9 / 1 Peter 2:9', si: 'නුමුත් අන්ධකාරයෙන් තමන්ගේ විස්මපත් ආලෝකයට නුඹලා කැඳවාගත් තැනන්වහන්සේගේ උත්කෘෂ්ටතාවන් දක්වන පිණිස නුඹලා වනාහි තෝරාගත් වංශයක්ද රාජකීය පූජකයෝද ශුද්ධවූ ජාතියක්ද දෙවියන්වහන්සේ සන්තක සෙනඟක්ද වන්නහුය.', en: 'You are a chosen people and royal priesthood called out of darkness into wonderful light to declare God’s praise.', meaningSi: 'දෙවියන්වහන්සේගේ යහපත්කම ඔබගේ ජීවිතයෙන් පෙන්වන්න.', meaningEn: 'Let your life reflect God’s goodness.', related: [['Isaiah 43:21', 'දෙවියන්වහන්සේගේ ප්‍රශංසාව ප්‍රකාශ කරන්න.'], ['Ephesians 5:8', 'ආලෝකයේ දරුවන් ලෙස ජීවත් වන්න.']] }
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
  verseDetail.style.border = '1px solid #d5dfd8';
  verseDetail.style.borderRadius = '14px';
  verseDetail.style.background = '#f3f7f4';

  const verseTitle = document.createElement('h3');
  verseTitle.style.color = '#172d22';
  const verseText = document.createElement('p');
  verseText.style.fontSize = '1.12rem';
  verseText.style.lineHeight = '1.9';
  verseText.style.color = '#172d22';

  const backButton = document.createElement('button');
  backButton.type = 'button';
  backButton.textContent = '← නැවත පද ලැයිස්තුවට';
  backButton.style.fontFamily = 'inherit';
  backButton.style.fontWeight = '600';
  backButton.style.borderRadius = '12px';
  backButton.style.padding = '10px 14px';
  backButton.style.border = 'none';
  backButton.style.background = '#1d3b2b';
  backButton.style.color = '#f5f2eb';
  backButton.style.cursor = 'pointer';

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
    const isTodayBtn = dayNum === currentNovDay;
    const bg = isTodayBtn ? '#1d3b2b' : '#f3f7f4';
    const fg = isTodayBtn ? '#ffffff' : '#172d22';
    return `
      <button type="button"
        class="nov-verse-button"
        data-index="${index}"
        data-day="${dayNum}"
        style="display:block;width:100%;text-align:left;margin-bottom:10px;padding:12px 14px;border-radius:12px;border:1px solid #d5dfd8;background:${bg};color:${fg};font-family:inherit;font-weight:600;cursor:pointer;">
        November ${dayNum} — ${verse.ref}
      </button>
    `;
  }).join('');

  novemberList.querySelectorAll('.nov-verse-button').forEach(button => {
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

function parseLineToVerseObject(rawLine, englishTranslation) {
  const trimmed = rawLine.trim();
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

  container.innerHTML = customCloudVerses.map(item => `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;background:#ffffff;border:1px solid #d5dfd8;border-radius:12px;padding:12px;margin-top:8px;">
      <span>
        <strong>${item.ref}</strong><br>
        ${item.si}<br>
        <small style="color:#52695c;">${item.en || ''}</small>
      </span>
      <button type="button" class="delete-custom-verse-btn" data-id="${item.id}" style="font-family:inherit;font-weight:600;border-radius:10px;padding:8px 12px;border:none;background:#1d3b2b;color:#f5f2eb;cursor:pointer;">Delete</button>
    </div>
  `).join('');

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

    const arrayBuffer = await file.arrayBuffer();
    const result = await window.mammoth.extractRawText({ arrayBuffer });
    extractedDocxLines = result.value
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean);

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

setupAdminPanel();
startLiveCustomVersesSync();
renderFavorites();
loadReflectionForRef(today.ref);
loadReflectionHistory();
