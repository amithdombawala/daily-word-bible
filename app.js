import { readingPlan2027 } from './reading-plan-2027.js?v=20261229-full-v2';
import { relatedVerseSinhala } from './related-verses-si.js?v=20261229-full-v1';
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
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  limit,
  onSnapshot,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';
import { getMessaging, getToken, onMessage, isSupported } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-messaging.js';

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

const VAPID_PUBLIC_KEY = "BHbaV8Ta7SIB976ynBfRjWxqcb7TEJUAbh_VqvsIAGr0BDmRCPTNehhjJnz0HoZNZ0z6E6bihFJrDV6_AgQyAv8";

const ADMIN_EMAILS = ["admin@dailyword.app", "amithdombawala@gmail.com"];
const DAILY_DISCUSSION_ADMIN_UID = "9rGuu4P7pGXqWNnjqsRZemEGtzz1";
const CUSTOM_VERSES_CACHE_KEY = "dailyword-custom-verses-cache";

const verses = [
  {
    "ref": "Isaiah 9:6",
    "si": "6මක්නිසාද අපට ළදරුවෙක් උපන්නේය, අපට පුත්‍රයෙක් දෙනලද්දේය; ආණ්ඩුවද උන්වහන්සේගේ කර පිට තිබෙන්නේය. උන්වහන්සේගේ නාමය අපූර්වය, මන්ත්‍රීවරයාය, පරාක්‍රමවත් දෙවියන්වහන්සේය, සදාකාල පියාණෝය, සමාදානයේ කුමාරයායයි කියනු ලබන්නේය.",
    "en": "Foretells the child born and son given to us, carrying government on his shoulders and bearing the titles Wonderful Counselor, Mighty God, Everlasting Father, and Prince of Peace.",
    "month": "december",
    "day": 1,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Micah 5:2", "බෙත්ලෙහෙම්හි සිට ඉශ්‍රායෙල් කෙරෙහි ආණ්ඩුකාරයාණන් පැමිණෙනසේක.", "The promised ruler will come from Bethlehem, and His origins are from ancient times."],
      ["Luke 1:32–33", "උන්වහන්සේ මහෝත්තමයාණන්ගේ පුත්‍රයාණෝය; උන්වහන්සේගේ රාජ්‍යයට කෙළවරක් නැත.", "Jesus will reign forever, and His kingdom will never end."]
    ]
  },
  {
    "ref": "Micah 5:2",
    "si": "2නුමුත් බෙත්-ලෙහෙම් එප්‍රාතා, යූදාගේ දහස් ගණන් අතරෙහි සිටීමට කුඩාව සිටින නුඹෙන්, ඉශ්‍රායෙල් කෙරෙහි ආණ්ඩුකාරයා වීමට මා වෙතට කෙනෙක් නික්ම එන්නේය; උන්වහන්සේගේ නික්මීම පුරාණයේ පටන්ද සදාකාලයේ සිටද වූයේය.",
    "en": "Declares that from small Bethlehem Ephrathah will come the ruler over Israel whose origins are from ancient times.",
    "month": "december",
    "day": 2,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Matthew 2:1", "යේසුස්වහන්සේ බෙත්ලෙහෙම්හි උපන්සේක.", "Jesus was born in Bethlehem during the reign of King Herod."],
      ["John 7:42", "ක්‍රිස්තුස් දාවිත්ගේ වංශයෙන්ද බෙත්ලෙහෙම් නුවරින්ද පැමිණෙන බව ලියවිල්ල කියයි.", "Scripture foretold that the Messiah would come from David's family and Bethlehem."]
    ]
  },
  {
    "ref": "Isaiah 7:14",
    "si": "14එබැවින් ස්වාමීන්වහන්සේම නුඹලාට ලකුණක් දෙනසේක; බලව, කන්‍යාව ගර්භිණීව පුත්‍රයෙකු වදා, එම්මානුවෙල් යන නම ඔහුට තබන්නීය.",
    "en": "Promises a sign from the Lord: a virgin will conceive, give birth to a son, and call him Immanuel (\"God with us\").",
    "month": "december",
    "day": 3,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Matthew 1:22–23", "කන්‍යාව පුත්‍රයෙකු බිහිකරන බවත් උන්වහන්සේ එම්මානුවෙල් බවත් ඉටුවිය.", "Jesus' birth fulfilled the prophecy that Immanuel, God with us, would come."],
      ["Luke 1:35", "උපදින ශුද්ධ තැනන්වහන්සේ දෙවියන්වහන්සේගේ පුත්‍රයාණෝය.", "Jesus' birth would be through the power of the Holy Spirit; He is the Son of God."]
    ]
  },
  {
    "ref": "Jeremiah 23:5",
    "si": "5බලව, මා විසින් දාවිත්ට ධර්මිෂ්ඨවූ පැළැටියක් නැගුටුවන දවස් පැමිණෙන්නේය, උන්වහන්සේ රජෙක්ව රජකම්කරමින් නුවණින් ක්‍රියාකොට, ධර්මිෂ්ඨකමත් යුක්තියත් දේශයෙහි ඉෂ්ටකරනවා ඇතැයි ස්වාමීන්වහන්සේ කියනසේක",
    "en": "Promises a righteous Branch raised up for David—a king who will reign wisely and execute justice and righteousness in the land.",
    "month": "december",
    "day": 4,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Luke 1:32–33", "දාවිත්ගේ සිංහාසනය උන්වහන්සේට දී උන්වහන්සේ සදාකාලයටම රජකම් කරනසේක.", "Jesus will reign forever, and His kingdom will never end."],
      ["Psalm 89:3–4", "දාවිත්ගේ වංශය සදාකාලයටම ස්ථිර කරන බවට දෙවියන්වහන්සේ පොරොන්දු වූසේක.", "God promised to establish David's descendants and throne for generations."]
    ]
  },
  {
    "ref": "Luke 1:30–31",
    "si": "30දේවදූතයා ඈට කථාකොට: මරියා, භය නොවන්න. මක්නිසාද නුඹට දෙවියන්වහන්සේගෙන් කරුණාව ලැබුණේය. 31බලව, නුඹ භාර්භණීව පුත්‍රයෙකු බිහිකරන්නීය, උන්වහන්සේට යේසුස් යන නාමය තබන්න.",
    "en": "The angel tells Mary not to be afraid, announcing she will conceive, bear a son, and name him Jesus.",
    "month": "december",
    "day": 5,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Isaiah 7:14", "කන්‍යාව පුත්‍රයෙකු බිහිකර එම්මානුවෙල් යන නම තබන්නීය.", "The promised child would be called Immanuel, meaning God is with us."],
      ["Luke 1:30", "මරියාට භය නොවන්නැයි දේවදූතයා පැවසීය; ඇයට දෙවියන්වහන්සේගේ කරුණාව ලැබුණි.", "The angel reassured Mary that she had found favor with God."]
    ]
  },
  {
    "ref": "Matthew 1:21",
    "si": "21ඈ පුත්‍රයෙකු බිහිකරන්නීය; උන්වහන්සේට යේසුස් යන නාමය තබන්න; මක්නිසාද තමන්ගේ සෙනඟ ඔවුන්ගේ පාපවලින් ගළවන්නේ උන්වහන්සේයයි කීවේය.",
    "en": "Explains that his name is Jesus because he will save his people from their sins.",
    "month": "december",
    "day": 6,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Luke 2:11", "දාවිත්ගේ නුවර ගැළවුම්කාරයාණන් වන ක්‍රිස්තුස්වහන්සේ උපන්සේක.", "The Savior, Christ the Lord, was born for all people."],
      ["Acts 4:12", "ගැළවීම ලැබෙන්නේ යේසුස් ක්‍රිස්තුස්වහන්සේ කරණකොටගෙනය.", "Salvation is found in Jesus Christ alone."]
    ]
  },
  {
    "ref": "Galatians 4:4–5",
    "si": "4නුමුත් කාලය සම්පූර්ණවූ කල, දෙවියන්වහන්සේ ස්ත්‍රියෙකුගෙන් උපන්නාවූද ව්‍යවස්ථාව යටතේ උපන්නාවූද තමන් පුත්‍රයාණන්වහන්සේ එවූසේක. 5එසේ කළේ අප විසින් පුත්‍රකම ලබන පිණිස උන්වහන්සේ විසින් ව්‍යවස්ථාව යටතෙහි වූවන් මුදාගැනීමටය.",
    "en": "States that at the fullness of time, God sent his Son—born of a woman under the law—to redeem those under the law so we might receive adoption as children.",
    "month": "december",
    "day": 7,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["John 1:1–3", "ආරම්භයේදී වාක්‍යයාණෝ සිටිසේක; සියල්ල උන්වහන්සේ කරණකොටගෙන සාදන ලදී.", "Jesus, the Word, existed from the beginning, and all things were made through Him."],
      ["Romans 8:15", "අපට භයවීමේ ආත්මයක් නොව පුත්‍රකමේ ආත්මය ලැබී ඇත.", "Through God, believers receive adoption as His children rather than a spirit of fear."]
    ]
  },
  {
    "ref": "Luke 1:38",
    "si": "38මරියාද: බැලුව මැනව, ස්වාමීන්වහන්සේගේ දාසීය; ඔබගේ වචනය ලෙස මට වේවයි කීවාය. එවිට දේවදූතයා ඈ කෙරෙන් ගියේය.",
    "en": "Mary responds in humble surrender as the Lord's servant, asking that his word be fulfilled in her.",
    "month": "december",
    "day": 8,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Luke 1:45", "ස්වාමීන්වහන්සේ පැවසූ දේ ඉටුවන බව විශ්වාස කළ මරියා ආශීර්වාද ලද්දීය.", "Mary is blessed because she believed that God's promise would be fulfilled."],
      ["Hebrews 11:6", "ඇදහිල්ල නැතුව දෙවියන්වහන්සේ සතුටු කිරීම අසීරුය.", "Faith is essential to pleasing God and seeking Him."]
    ]
  },
  {
    "ref": "Luke 1:46–47",
    "si": "46එවිට මරියා කියන්නී: මාගේ සිත ස්වාමීන්වහන්සේ වර්ණනා කෙරෙයි, 47මාගේ ආත්මයද මාගේ ගැළවුම්කාර දෙවියන්වහන්සේ කෙරෙහි ප්‍රීතිමත්විය.",
    "en": "Mary's song of praise, where her soul magnifies the Lord and her spirit rejoices in God her Savior.",
    "month": "december",
    "day": 9,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["1 Samuel 2:1–2", "හන්නා ස්වාමීන්වහන්සේ තුළ ප්‍රීතිවී උන්වහන්සේගේ ශුද්ධකම ප්‍රකාශ කළාය.", "Hannah rejoices in the Lord and praises His holiness and strength."],
      ["Luke 1:49", "සර්වබලධාරී දෙවියන්වහන්සේ මරියා උදෙසා මහත් දේ කළසේක.", "The Mighty One has done great things, and His name is holy."]
    ]
  },
  {
    "ref": "Matthew 1:24",
    "si": "24එවිට යෝසෙප් නින්දෙන් පිබිද, ස්වාමීන්වහන්සේගේ දූතයා ඔහුට අණකළ ලෙස කරනුයේ, තමාගේ භාර්යාව පාවාගත්තේය;",
    "en": "Joseph wakes from sleep, obeys the angel of the Lord's command, and takes Mary as his wife.",
    "month": "december",
    "day": 10,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Matthew 1:19–20", "යෝසෙප්ට දේවදූතයා සිහිනයකින් පෙනී මරියා භාර්යාව කරගැනීමට උපදෙස් දුන්නේය.", "Joseph trusted God's message and accepted Mary as his wife."],
      ["Proverbs 3:5–6", "තමන්ගේ නුවණ මත නොව ස්වාමීන්වහන්සේ කෙරෙහි විශ්වාස කරන්න.", "Trust the Lord wholeheartedly and let Him guide your path."]
    ]
  },
  {
    "ref": "Philippians 2:7–8",
    "si": "7එය ඉවත්කර, දාසයෙකුගේ ස්වරූපය ගෙන, මනුෂ්‍යයන්ගේ සමානත්වයට පැමිණිසේක. 8මනුෂ්‍යාකාරයෙන් සිටිය කලත්, මරණය, එසේය, කුරුසියේ මරණය දක්වා කීකරුවූසේක.",
    "en": "Describes Christ emptying himself by taking a servant's form and human likeness, humbling himself in obedience even to death on a cross.",
    "month": "december",
    "day": 11,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["John 13:14–15", "යේසුස්වහන්සේ සේවකයෙකු මෙන් ක්‍රියා කර අපට ආදර්ශයක් දුන්සේක.", "Jesus showed that serving others with humility is the example to follow."],
      ["Hebrews 2:14–17", "මනුෂ්‍යයන්ගේ ස්වභාවය ගෙන අපට උපකාර කරන පිණිස යේසුස්වහන්සේ පැමිණිසේක.", "Jesus shared our human nature so He could help and redeem us."]
    ]
  },
  {
    "ref": "John 1:14",
    "si": "14තවද වාක්‍යයාණෝ මාංසවත්වී, කරුණාවෙන්ද සත්‍යයෙන්ද පූර්ණව, අප අතරෙහි වාසයකළසේක. පියාණන්වහන්සේ වෙතින් වූ ඒකජාතක පුත්‍රයාණන්වහන්සේගේ මහිමය වැනි උන්වහන්සේගේ මහිමය දුටිමුව.",
    "en": "Declares that the Word became flesh and dwelt among us, full of grace and truth, revealing the glory of the one and only Son.",
    "month": "december",
    "day": 12,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["John 1:1", "වාක්‍යයාණෝ ආරම්භයේදී දෙවියන්වහන්සේ සමඟ සිටිසේක; වාක්‍යයාණෝ දෙවියන්වහන්සේ වූසේක.", "The Word existed from the beginning and was God."],
      ["Colossians 1:15", "උන්වහන්සේ අදෘශ්‍යමාන දෙවියන්වහන්සේගේ ස්වරූපයයි.", "Jesus reveals the nature and glory of the invisible God."]
    ]
  },
  {
    "ref": "Luke 2:4–5",
    "si": "4යෝසෙප්ද දාවිත්ගේ වංශයටත් පෙළපතටත් අයිති බැවින්, 5තමාට විවාහබස් දුන් ගර්භිණීව සිටි මරියා සමඟ ලියවෙන්ට, ගලීලයෙහිවූ නාසරෙත් නුවරින් පිටත්ව යුදයේ බෙත්ලෙහෙම් නම් දාවිත්ගේ නුවරට ගියේය.",
    "en": "Joseph travels from Nazareth to Bethlehem, the city of David, with Mary—who is pledged to be married to him and expecting a child—to be registered.",
    "month": "december",
    "day": 13,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Micah 5:2", "බෙත්ලෙහෙම්හි සිට ඉශ්‍රායෙල්හි පාලකයාණන් පැමිණෙනසේක.", "The promised ruler will come from Bethlehem, and His origins are from ancient times."],
      ["Luke 2:1–4", "යෝසෙප් ලියවීම සඳහා මරියා සමඟ බෙත්ලෙහෙමට ගියේය.", "Joseph travelled to Bethlehem with Mary to be registered."]
    ]
  },
  {
    "ref": "2 Corinthians 8:9",
    "si": "9මක්නිසාද අපගේ ස්වාමිවූ යේසුස් ක්‍රිස්තුස්වහන්සේගේ කරුණාව, එනම්, උන්වහන්සේ ධනවන්තව සිටිය නුමුත්, තමන්වහන්සේගේ දිළිඳුකම කරණකොටගෙන නුඹලා ධනවන්ත වන පිණිස, නුඹලා උදෙසා දිළිඳුවූ බව නුඹලා දන්නහුය.",
    "en": "Highlights the grace of Christ, who though rich became poor for our sake so that through his poverty we might become rich.",
    "month": "december",
    "day": 14,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Philippians 2:6–7", "ක්‍රිස්තුස්වහන්සේ සේවක ස්වරූපය ගෙන තමන්වම පහත් කළසේක.", "Jesus humbled Himself and took the form of a servant."],
      ["2 Corinthians 8:9", "ක්‍රිස්තුස්වහන්සේ අප උදෙසා දිළිඳුවූසේක; උන්වහන්සේගේ කරුණාවෙන් අපට සම්පත් ලැබේ.", "Jesus became poor for our sake so that through His grace we might become rich."]
    ]
  },
  {
    "ref": "Luke 2:6–7",
    "si": "6තවද ඔවුන් එහි සිටියදී ඇගේ බිහිකරන කාලය සම්පූර්ණවිය. 7ඈ කුලුඳුල් පුත්‍රයා බිහිකර, රෙදිවලින් ඔතා, නවාතැන් ගෙයි ඔවුන්ට ඉඩ නොතිබුණු බැවින් ගවයන් කන ඔරුවක බෑවුවාය.",
    "en": "In Bethlehem, Mary gives birth to her firstborn son, wraps him in cloths, and places him in a manger because there is no room at the inn.",
    "month": "december",
    "day": 15,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Matthew 2:11", "ශාස්ත්‍රවන්තයෝ ළදරුවාට නමස්කාර කර තෑගි පිදුවෝය.", "The wise men worshipped Jesus and presented Him with gifts."],
      ["John 1:11", "උන්වහන්සේ තමන්ගේම සෙනඟ වෙත පැමිණිසේක.", "Jesus came to His own people, though many did not receive Him."]
    ]
  },
  {
    "ref": "Luke 2:10–11",
    "si": "10දේවදූතයා ඔවුන්ට කථාකොට: භය නොවෙන්න; බලව, මුළු සෙනඟට මහත් ප්‍රීති උපදවන යහපත් ආරංචි නුඹලාට ගෙනෙමි. 11මක්නිසද ස්වාමීවූ ක්‍රිස්තුස් නම් ගැළවුම්කාරයෙක් නුඹලාට දාවිත්ගේ නුවර අද උපන්සේක",
    "en": "An angel brings shepherds good news of great joy for all people: a Savior, Christ the Lord, has been born in the town of David.",
    "month": "december",
    "day": 16,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Isaiah 9:6", "අපට පුත්‍රයෙක් දෙන ලද්දේය; උන්වහන්සේ සමාදානයේ කුමාරයාණෝය.", "The promised Son is the Wonderful Counselor and Prince of Peace."],
      ["Titus 2:11–13", "සියලු මනුෂ්‍යයන්ට ගැළවීම ගෙනෙන දෙවියන්වහන්සේගේ කරුණාව ප්‍රකාශවී ඇත.", "God's saving grace has appeared and teaches us to live faithfully."]
    ]
  },
    {
    "ref": "Luke 2:13–14",
    "si": "13එකෙණෙහිම ඒ දේවදූතයා සමඟ මහත් ස්වර්ගීය සේනා සමූහයක් දෙවියන්වහන්සේට ප්‍රශංසාකරමින්: 14ඉතා උසස්තැන්හි දෙවියන්වහන්සේට මහිමයද පොළොවෙහි උන්වහන්සේට ප්‍රියවූ මනුෂ්‍යයන් අතරෙහි සමාදානයද වේවයි කීවෝය",
    "en": "A heavenly host praises God, proclaiming glory to God in the highest and peace on earth to those on whom his favor rests.",
    "month": "december",
    "day": 17,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Psalm 148:2", "දේවදූතයෙනි, ස්වර්ගීය සේනාවෙනි, ස්වාමීන්වහන්සේට ප්‍රශංසා කරන්න.", "All the angels and heavenly hosts are called to praise the Lord."],
      ["Luke 2:20", "එඬේරුන් තමන් ඇසූ හා දුටු දේ ගැන දෙවියන්වහන්සේට ප්‍රශංසා කළෝය.", "The shepherds praised God for everything they had heard and seen."]
    ]
  },
  {
    "ref": "Luke 2:16–17",
    "si": "16වහාම ගොස්, මරියාද යෝසෙප්ද ගවයන් කන ඔරුවේ බාවා උන් ළදරුවාද දුටුවෝය. 17ඔව්හු ඒ දැක, මේ ළදරුවා ගැන තමුන්ට කී දේ දැන්වුවෝය.",
    "en": "The shepherds hurry to find Mary, Joseph, and the baby in the manger, then spread the word about what had been told to them.",
    "month": "december",
    "day": 18,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Luke 2:20", "එඬේරුන් දෙවියන්වහන්සේට මහිමයත් ප්‍රශංසාවත් කළෝය.", "The shepherds praised God for everything they had heard and seen."],
      ["Psalm 96:2–3", "ස්වාමීන්වහන්සේට ගී ගයමින් උන්වහන්සේගේ ගැළවීම ප්‍රකාශ කරන්න.", "Praise the Lord and tell all nations about His salvation and glory."]
    ]
  },
  {
    "ref": "Matthew 2:1–2",
    "si": "1තවද හෙරොද් රජුගේ දවස්වල යුදයේ බෙත්ලෙහෙම්හි යේසුස්වහන්සේ උපන් කල, පූර්වදිශාවෙන් ශාස්ත්‍රවන්තයෝ යෙරුසලමට ඇවිත්: 2යුදෙව්වරුන්ට රජව උපන් තැනන්වහන්සේ කොතැන්හිද? මක්නිසාද අපි උන්වහන්සේගේ තාරකාව පූර්වදිශාවෙහිදී දැක, උන්වහන්සේට නමස්කාරකරන පිණිස ආවෙමුයයි කීවෝය.",
    "en": "After Jesus is born in Bethlehem, wise men from the east arrive seeking the newborn King of the Jews whose star they saw.",
    "month": "december",
    "day": 19,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Numbers 24:17", "යාකොබ්ගෙන් තාරකාවක් නැඟී එන බවට අනාවැකියක් කියැවේ.", "A star and ruler would arise from Jacob, pointing to the promised King."],
      ["Isaiah 60:3", "ජාතීන් ඔබගේ ආලෝකය වෙතට පැමිණෙන්නෝය.", "Nations and kings will be drawn to God's light."]
    ]
  },
  {
    "ref": "Matthew 2:10–11",
    "si": "10ඔව්හු තාරකාව දැක ඉතා මහත් ප්‍රීතියකින් ප්‍රීතිවූවෝය. 11ඔව්හු ගෙට වැද, ළදරුවා ස්වකීය මවුවූ මරියා සමඟ සිටිනවා දැක, බිම වැටී උන්වහන්සේට නමස්කාරකොට, තමුන්ගේ කරඬු හැර, රන්ද කට්ටකුමංචල්ද සුවඳලාටුද යන පඬුරු උන්වහන්සේට පිදුවෝය.",
    "en": "Overjoyed at seeing the star again, the wise men enter the house, worship the child with Mary, and present gifts of gold, frankincense, and myrrh.",
    "month": "december",
    "day": 20,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Psalm 72:10–11", "රජවරු පැමිණ උන්වහන්සේට නමස්කාර කර තෑගි ගෙනෙන්නෝය.", "Kings will bring gifts and bow before the promised King."],
      ["Isaiah 60:6", "රන් හා සුවඳ ද්‍රව්‍ය ගෙන ස්වාමීන්වහන්සේගේ ප්‍රශංසාව ප්‍රකාශ කරනු ඇත.", "The nations will bring gifts and proclaim the praise of the Lord."]
    ]
  },
  {
    "ref": "John 1:9",
    "si": "9ලෝකයට එන්නාවූ සියලු මනුෂ්‍යයන් ආලෝකකරන්නාවූ ආලෝකය සත්‍යවූ ආලෝකයය.",
    "en": "States that the true light, which gives light to everyone, was coming into the world.",
    "month": "december",
    "day": 21,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["John 8:12", "යේසුස්වහන්සේ ලෝකයේ ආලෝකයය; උන්වහන්සේ අනුව යන්නා අන්ධකාරයේ නොහැසිරේ.", "Jesus is the light of the world; whoever follows Him will not walk in darkness."],
      ["Isaiah 9:2", "අන්ධකාරයේ ගමන් කළ සෙනඟ මහත් ආලෝකයක් දුටුවෝය.", "Those walking in darkness will see a great light."]
    ]
  },
  {
    "ref": "1 John 4:9",
    "si": "9අප කෙරෙහි තිබෙන දෙවියන්වහන්සේගේ ප්‍රේමය ප්‍රකාශ කරනු ලැබුවේ දෙවියන්වහන්සේ ස්වකීය ඒකජාතක පුත්‍රයාණන් කරණකොටගෙන අප ජීවත්වන පිණිස උන්වහන්සේ ලෝකයට එවූ කාරණයෙන්ය.",
    "en": "Shows God's love revealed among us by sending his one and only Son into the world so that we might live through him.",
    "month": "december",
    "day": 22,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Romans 5:8", "අප පව්කාරයන්ව සිටියද ක්‍රිස්තුස්වහන්සේ අප වෙනුවෙන් මරණයට පත්වූසේක.", "God demonstrated His love by Christ dying for us while we were still sinners."],
      ["1 John 4:10", "දෙවියන්වහන්සේ අපට ප්‍රේම කළ බව තම පුත්‍රයාණන් එවීමෙන් පෙන්වූසේක.", "God showed His love by sending His Son as the sacrifice for our sins."]
    ]
  },
  {
    "ref": "John 3:16",
    "si": "16මක්නිසාද දෙවියන්වහන්සේ ස්වකීය ඒකජාතක පුත්‍රයාණන් දෙන තරම් ලෝකයාට ප්‍රේමකළසේක. එසේ කළේ උන්වහන්සේ කෙරෙහි අදහාගන්න සෑමදෙනම විනාශ නොවී සදාකාල ජීවනය ලබන පිණිසය.",
    "en": "Declares that God so loved the world that he gave his one and only Son, so whoever believes in him shall not perish but have eternal life.",
    "month": "december",
    "day": 23,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Romans 5:8", "අප වෙනුවෙන් ක්‍රිස්තුස්වහන්සේ මරණයට පත්වීමෙන් දෙවියන්වහන්සේගේ ප්‍රේමය පෙන්වූසේක.", "God demonstrated His love by Christ dying for us while we were still sinners."],
      ["1 John 4:9", "දෙවියන්වහන්සේ තම ඒකජාතක පුත්‍රයාණන් ලෝකයට එවූසේක.", "God revealed His love by sending His only Son so that we might live through Him."]
    ]
  },
  {
    "ref": "Luke 2:19",
    "si": "19නුමුත් මරියා ඒ සියලු කීම් සිතේ තබාගෙන මෙනෙහිකළාය",
    "en": "Notes that Mary treasured up all these things and pondered them deeply in her heart.",
    "month": "december",
    "day": 24,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Luke 2:51", "මරියා මේ සියලු දේ තම සිතේ තබාගත්තාය.", "Mary treasured these events and kept them in her heart."],
      ["Psalm 119:11", "පව් නොකරන පිණිස දෙවියන්වහන්සේගේ වචනය සිතේ තබාගනිමි.", "Keeping God's word in our hearts helps us turn away from sin."]
    ]
  },
  {
    "ref": "2 Corinthians 9:15",
    "si": "15දෙවියන්වහන්සේගේ කියා නිමකළ නොහැකි දීමනාව ගැන උන්වහන්සේට ස්තුතිවේවා.",
    "en": "Gives thanks to God for his indescribable (inexpressible) gift.",
    "month": "december",
    "day": 25,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["James 1:17", "සෑම යහපත් දීමනාවක්ම ඉහළින්, දෙවියන්වහන්සේගෙන් පැමිණේ.", "Every good and perfect gift comes from God."],
      ["Romans 6:23", "දෙවියන්වහන්සේගේ දීමනාව අපගේ ස්වාමිවූ යේසුස් ක්‍රිස්තුස්වහන්සේ තුළ සදාකාල ජීවනයයි.", "God gives eternal life through Jesus Christ our Lord."]
    ]
  },
  {
    "ref": "1 Samuel 7:12",
    "si": "12එවිට සාමුවෙල් ගලක් ගෙන මිශ්පාටත් ෂේන්ටත් අතරේ තබා: මෙතැන් දක්වා ස්වාමීන්වහන්සේ අපට පිහිටවූසේකැයි කියමින්, ඊට එබෙන්-එසෙර් යන නම තැබුවේය",
    "en": "Samuel sets up a stone named Ebenezer (\"stone of help\"), saying, \"Thus far the Lord has helped us.\"",
    "month": "december",
    "day": 26,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Psalm 46:1", "දෙවියන්වහන්සේ අපගේ රක්ෂස්ථානයත් ශක්තියත්ය.", "God is our refuge and strength, always ready to help in trouble."],
      ["Psalm 124:8", "අපගේ උපකාරය අහසත් පොළොවත් මැවූ ස්වාමීන්වහන්සේගේ නාමයෙහිය.", "Our help comes from the Lord, the Maker of heaven and earth."]
    ]
  },
  {
    "ref": "Psalm 65:11",
    "si": "11ඔබ ස්වකීය යහපත්කම නමැති ඔටුන්නෙන් අවුරුද්ද සරසනසේක; ඔබගේ මාවත්වලින් සාරත්වය වැගිරෙයි.",
    "en": "Praises God for crowning the year with his bounty, with his paths overflowing with abundance.",
    "month": "december",
    "day": 27,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Deuteronomy 11:12", "ස්වාමීන්වහන්සේගේ ඇස් අවුරුද්ද පුරාම දේශය කෙරෙහි යොමු වී තිබේ.", "The Lord watches over the land throughout the year."],
      ["Psalm 65:9", "දෙවියන්වහන්සේ පොළොව බලා එයට ජලය දී සාරවත් කරනසේක.", "God cares for the earth and makes it fruitful."]
    ]
  },
  {
    "ref": "Psalm 103:2–4",
    "si": "2මාගේ ආත්මය, ස්වාමීන්ට ප්‍රශංසා කරව, උන්වහන්සේගේ උපකාර සියල්ල සිහිනැති නොකරව.",
    "en": "Calls us not to forget the Lord's benefits—forgiving sins, healing diseases, redeeming life from the pit, and crowning us with love and mercy.",
    "month": "december",
    "day": 28,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Ephesians 1:7", "ක්‍රිස්තුස්වහන්සේ තුළ උන්වහන්සේගේ රුධිරයෙන් මිදීම හා පව් කමාව අපට ඇත.", "Through Christ, we receive redemption and forgiveness by His grace."],
      ["Psalm 103:8", "ස්වාමීන්වහන්සේ කරුණාවන්තය, දයාවන්තය, කෝපවීමට ප්‍රමාදය.", "The Lord is compassionate, gracious, and slow to anger."]
    ]
  },
  {
    "ref": "Philippians 3:13–14",
    "si": "13සහෝදරයෙනි, මම තවමත් අල්ලාගත්තෙමියි නොසිතමි. නුමුත් එකක් කරමි, එනම්, පස්සෙන් තිබෙන දේ මතකනැතිකොට, ඉස්සරහට තිබෙන ඒවා දෙසම බලාගන යමින්, 14ක්‍රිස්තුස් යේසුස්වහන්සේ තුළ දෙවියන්වහන්සේගේ උතුම් කැඳවීමේ දිනුම පිණිස දිනුම්පළ කරා දුවමි.",
    "en": "Speaks of forgetting what lies behind, straining toward what lies ahead, and pressing on toward the goal for the upward prize of God's call in Christ Jesus.",
    "month": "december",
    "day": 29,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["Hebrews 12:1–2", "ඇදහිල්ලේ ධාවනය ඉවසීමෙන් දුවමින් යේසුස්වහන්සේ දෙස බලමු.", "Run the race of faith with perseverance, keeping your eyes on Jesus."],
      ["1 Corinthians 9:24", "දිනුම් ත්‍යාගය ලබන පිණිස ධාවනයේ යෙදෙන්න.", "Run with purpose so that you may receive the prize."]
    ]
  },
  {
    "ref": "Isaiah 43:18–19",
    "si": "18පළමු කාරණ සිහි නොකරන්න, පුරාණ දේවල්ද කල්පනා නොකරන්න. 19බලව, මම අමුතු දෙයක් කරන්නෙමි; දැන් ඒක අටගන්නවා ඇත; නුඹලා ඒක නොදන්නහුද? මම කාන්තාරයෙහි පවා මාර්ගයක්ද වනයෙහි ගංගාද සාදන්නෙමි.",
    "en": "Urges not dwelling on former things because God is doing a new thing—making a way in the wilderness and streams in the wasteland.",
    "month": "december",
    "day": 30,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["2 Corinthians 5:17", "ක්‍රිස්තුස්වහන්සේ තුළ සිටින තැනැත්තා අලුත් මැවිල්ලකි.", "Anyone in Christ is a new creation; the old has passed away."],
      ["Revelation 21:5", "බලව, මම සියල්ල අලුත් කරමි යයි දෙවියන්වහන්සේ කියනසේක.", "God promises to make all things new."]
    ]
  },
  {
    "ref": "Psalm 90:12",
    "si": "12ඥානවන්ත සිතක් ලබාගන්නා පිණිස අපේ දවස් ගණින්ට ඉගැන්නුව මැනව.",
    "en": "Prays for God to teach us to number our days aright so that we may gain a heart of wisdom.",
    "month": "december",
    "day": 31,
    "meaningSi": "මෙම දේව වචනය මෙනෙහි කර ඔබගේ දෛනික ජීවිතයට අදාළ කරගන්න.",
    "meaningEn": "Reflect on this Scripture and consider how to apply it to your daily life.",
    "related": [
      ["James 4:14", "ඔබගේ ජීවිතය හෙට සිදුවන්නේ කුමක්දැයි නොදන්නා මීදුමක් මෙනි.", "Human life is brief and uncertain, like a mist that quickly disappears."],
      ["Ephesians 5:15–16", "කාලය ප්‍රයෝජනයට ගනිමින් ප්‍රඥාවන්තව හැසිරෙන්න.", "Live wisely and make the most of every opportunity."]
    ]
  }
];

const verseMeanings = {
  "Isaiah 9:6": {
    meaningSi: "යේසුස් ක්‍රිස්තුස්වහන්සේ අපට දෙන ලද දෙවියන්වහන්සේගේ මහත් දීමනාවයි. උන්වහන්සේ ප්‍රඥාව, බලය සහ සමාදානයේ මූලාශ්‍රයයි. අපගේ ජීවිතයේ පාලනය උන්වහන්සේට භාර දීමෙන් සැබෑ සමාදානය සොයාගත හැකිය.",
    meaningEn: "Jesus Christ is God's wonderful gift to us. He is the source of wisdom, power, and peace. When we surrender the direction of our lives to Him, we can find true peace."
  },
  "Micah 5:2": {
    meaningSi: "දෙවියන්වහන්සේ කුඩා හා නොවැදගත් ලෙස පෙනෙන ස්ථානයකින් පවා මහත් දෙයක් ඉටු කළ හැකිය. බෙත්ලෙහෙමෙන් පැමිණෙන පාලකයා පිළිබඳ මෙම අනාවැකිය දෙවියන්වහන්සේගේ සැලැස්ම සහ පොරොන්දු විශ්වාස කිරීමට අපට උගන්වයි.",
    meaningEn: "God can accomplish great things through places and people that seem small or insignificant. This prophecy about the ruler coming from Bethlehem teaches us to trust God's plans and promises."
  },
  "Isaiah 7:14": {
    meaningSi: "එම්මානුවෙල් යන නාමයේ අර්ථය 'දෙවියන්වහන්සේ අප සමඟය' යන්නයි. අප අභියෝග හා බිය මැද සිටියත් දෙවියන්වහන්සේ අප සමඟ සිටින බව මෙම පොරොන්දුව අපට මතක් කර දෙයි.",
    meaningEn: "The name Immanuel means 'God with us.' This promise reminds us that God is with us even when we face fear, uncertainty, and difficult situations."
  },
  "Jeremiah 23:5": {
    meaningSi: "දෙවියන්වහන්සේ පොරොන්දු වූ ධර්මිෂ්ඨ රජු වන ක්‍රිස්තුස්වහන්සේ යුක්තියෙන් හා ප්‍රඥාවෙන් පාලනය කරනසේක. මිනිසුන්ගේ අසාධාරණය වෙනුවට දෙවියන්වහන්සේගේ ධර්මිෂ්ඨකම කෙරෙහි බලාපොරොත්තු තබාගැනීමට මෙය අපට උගන්වයි.",
    meaningEn: "God promised a righteous King who would rule with wisdom and justice. This reminds us to place our hope in God's righteousness rather than the injustice we see in the world."
  },
  "Luke 1:30–31": {
    meaningSi: "මරියාට බිය නොවන්නැයි පැවසූ දෙවියන්වහන්සේ ඇයට විශේෂ කාර්යයක් භාර දුන්සේක. අපට නොතේරෙන දේවල් ඉදිරියේ වුවද දෙවියන්වහන්සේගේ කරුණාව විශ්වාස කර බියෙන් තොරව ඉදිරියට යාමට මෙය දිරිගන්වයි.",
    meaningEn: "God told Mary not to be afraid and entrusted her with a special purpose. This encourages us to trust God's grace and move forward in faith, even when we do not understand what lies ahead."
  },
  "Matthew 1:21": {
    meaningSi: "යේසුස්වහන්සේ මනුෂ්‍යයන් පාපයෙන් ගළවාගැනීමට පැමිණි ගැළවුම්කාරයාණන්ය. උන්වහන්සේ තුළින් සමාව, නව ජීවිතයක් සහ දෙවියන්වහන්සේ සමඟ නැවත සම්බන්ධතාවයක් ලබාගත හැකිය.",
    meaningEn: "Jesus came to save people from their sins. Through Him, we can receive forgiveness, a new life, and restoration in our relationship with God."
  },
  "Galatians 4:4–5": {
    meaningSi: "දෙවියන්වහන්සේ නියම කළ කාලයේදී තම පුත්‍රයාණන් එවා අපව මුදාගත්සේක. එමඟින් අපට දෙවියන්වහන්සේගේ දරුවන් වීමේ වරප්‍රසාදය ලැබේ. අප උන්වහන්සේට අයිති බව සිහි කරමින් ජීවත් විය යුතුය.",
    meaningEn: "At the right time, God sent His Son to redeem us. Through Christ, we receive the privilege of becoming God's children. We should live each day remembering that we belong to Him."
  },
  "Luke 1:38": {
    meaningSi: "මරියා දෙවියන්වහන්සේගේ කැමැත්තට යටත් වී එය පිළිගත්තාය. අපගේ සැලසුම්වලට වඩා දෙවියන්වහන්සේගේ කැමැත්ත උසස් බව විශ්වාස කර, කීකරු හදවතකින් උන්වහන්සේට පිළිතුරු දීමට මෙය අපට ආදර්ශයකි.",
    meaningEn: "Mary accepted God's will with humility and obedience. Her response teaches us to trust that God's plans are greater than our own and to surrender to Him with a willing heart."
  },
  "Luke 1:46–47": {
    meaningSi: "මරියා තම ප්‍රීතිය හා ප්‍රශංසාව දෙවියන්වහන්සේ වෙත යොමු කළාය. අපගේ තත්ත්වයන් කුමක් වුවත්, අපට ගැළවීම හා කරුණාව ලබා දෙන දෙවියන්වහන්සේට ස්තුති කර ප්‍රශංසා කළ යුතුය.",
    meaningEn: "Mary directed her joy and praise toward God. Whatever our circumstances may be, we should thank and praise the Lord who gives us salvation and grace."
  },
  "Matthew 1:24": {
    meaningSi: "යෝසෙප් දේවදූතයාගේ උපදෙස් අනුව ක්‍රියා කළේය. සැබෑ විශ්වාසය වචනවලට පමණක් සීමා නොවී, දෙවියන්වහන්සේගේ වචනයට කීකරු ක්‍රියාවලින් පෙන්විය යුතු බව මෙයින් අපට උගන්වයි.",
    meaningEn: "Joseph acted according to the angel's instruction. This teaches us that genuine faith is not limited to words but is demonstrated through obedience to God's word."
  },
  "Philippians 2:7–8": {
    meaningSi: "යේසුස්වහන්සේ තමන්ව පහත් කරගෙන සේවකයෙකුගේ ස්වරූපය ගෙන මරණය දක්වා කීකරු වූසේක. සැබෑ ශ්‍රේෂ්ඨත්වය ආඩම්බරයෙන් නොව, නිහතමානිකමෙන්, සේවයෙන් සහ කීකරුකමෙන් පෙන්වන බව මෙය අපට උගන්වයි.",
    meaningEn: "Jesus humbled Himself, took the form of a servant, and obeyed even to death. This teaches us that true greatness is shown through humility, service, and obedience rather than pride."
  },
  "John 1:14": {
    meaningSi: "දෙවියන්වහන්සේගේ වචනය මනුෂ්‍ය ස්වරූපයෙන් අප අතරට පැමිණියේය. යේසුස්වහන්සේ තුළින් දෙවියන්වහන්සේගේ කරුණාව සහ සත්‍යය අපට දැකගත හැකිය. උන්වහන්සේ අපට සමීපව සිටින බව මෙය මතක් කර දෙයි.",
    meaningEn: "The Word became human and lived among us. Through Jesus, we see God's grace and truth. This reminds us that God came near to us and understands our human experience."
  },
  "Luke 2:4–5": {
    meaningSi: "යෝසෙප් සහ මරියා දුෂ්කර ගමනක යෙදුණත් දෙවියන්වහන්සේගේ සැලැස්ම ඉදිරියට ගියේය. අපට නොපහසු ගමන් මාර්ග හරහා යාමට සිදු වුවත් දෙවියන්වහන්සේගේ මඟපෙන්වීම විශ්වාස කළ යුතුය.",
    meaningEn: "Joseph and Mary faced a difficult journey, yet God's plan continued to unfold. Even when our journey is challenging, we can trust God's guidance and purpose."
  },
  "2 Corinthians 8:9": {
    meaningSi: "යේසුස්වහන්සේ අප වෙනුවෙන් තමන්ව පහත් කරගත්සේක. උන්වහන්සේගේ පරිත්‍යාගශීලී ප්‍රේමය අපටද අන් අය වෙනුවෙන් ත්‍යාගශීලීව හා කරුණාවෙන් ජීවත් වීමට ආදර්ශයක් වේ.",
    meaningEn: "Jesus humbled Himself for our sake. His generous love is an example for us to live with kindness, generosity, and compassion toward others."
  },
  "Luke 2:6–7": {
    meaningSi: "ලෝකයේ ගැළවුම්කාරයාණන් සරල හා නිහතමානී තත්ත්වයක උපන්සේක. සැබෑ වටිනාකම බාහිර සම්පත් හෝ තත්ත්වය මත නොව දෙවියන්වහන්සේගේ අරමුණ තුළ පවතින බව මෙය අපට සිහි කරයි.",
    meaningEn: "The Savior of the world was born in humble circumstances. This reminds us that true worth is not found in wealth or status but in God's purpose and presence."
  },
  "Luke 2:10–11": {
    meaningSi: "යේසුස්වහන්සේගේ උපත සියලු මනුෂ්‍යයන්ට ප්‍රීතිය ගෙනෙන සුබ ආරංචියකි. බිය වෙනුවට දෙවියන්වහන්සේ කෙරෙහි විශ්වාසය තබා, උන්වහන්සේ දෙන ගැළවීමේ බලාපොරොත්තුවෙන් ජීවත් වීමට මෙය අපට ආරාධනා කරයි.",
    meaningEn: "The birth of Jesus is good news of great joy for all people. It invites us to replace fear with trust in God and live with the hope of His salvation."
  },
  "Luke 2:13–14": {
    meaningSi: "ස්වර්ගීය සේනාව දෙවියන්වහන්සේට මහිමයත් පොළොවෙහි සමාදානයත් ප්‍රකාශ කළේය. අපගේ ජීවිත තුළ දෙවියන්වහන්සේට මහිමය ලබා දෙමින් අන් අය සමඟ සමාදානයෙන් ජීවත් වීමට අප උත්සාහ කළ යුතුය.",
    meaningEn: "The heavenly host praised God and proclaimed peace on earth. We should seek to glorify God through our lives and pursue peace in our relationships with others."
  },
  "Luke 2:16–17": {
    meaningSi: "එඬේරුන් යේසුස්වහන්සේ දැකීමෙන් පසු තමන්ට ඇසුණු පණිවිඩය අන් අයට පැවසූහ. දෙවියන්වහන්සේගෙන් ලැබෙන යහපත් දේ අන් අය සමඟ බෙදාගැනීමට අපද සූදානම් විය යුතුය.",
    meaningEn: "After seeing Jesus, the shepherds shared what they had been told. We too should be willing to share the good news and the blessings we receive from God."
  },
  "Matthew 2:1–2": {
    meaningSi: "ශාස්ත්‍රවන්තයෝ යේසුස්වහන්සේ සොයා නමස්කාර කිරීමට දුර ගමනක් පැමිණියහ. දෙවියන්වහන්සේ සොයා යාමට උනන්දුව, කැපවීම සහ විශ්වාසය අවශ්‍ය බව ඔවුන්ගේ ක්‍රියාව අපට පෙන්වයි.",
    meaningEn: "The wise men travelled a long distance to seek and worship Jesus. Their journey shows us the importance of dedication, faith, and a sincere desire to seek God."
  },
  "Matthew 2:10–11": {
    meaningSi: "ශාස්ත්‍රවන්තයෝ යේසුස්වහන්සේ හමුවූ විට ප්‍රීතියෙන් නමස්කාර කර වටිනා තෑගි පිදූහ. අපගේ හොඳම දේ සහ අවංක හදවත දෙවියන්වහන්සේට පිරිනැමීමට මෙය අපට මතක් කර දෙයි.",
    meaningEn: "The wise men rejoiced, worshipped Jesus, and offered Him valuable gifts. This reminds us to give God our best and approach Him with sincere hearts."
  },
  "John 1:9": {
    meaningSi: "යේසුස්වහන්සේ ලෝකයට පැමිණි සැබෑ ආලෝකයයි. අඳුර, ව්‍යාකූලත්වය සහ වැරදි මාර්ග මැද උන්වහන්සේගේ සත්‍යය අපට නිවැරදි මඟ පෙන්වයි.",
    meaningEn: "Jesus is the true light who came into the world. In times of darkness, confusion, and uncertainty, His truth guides us toward the right path."
  },
  "1 John 4:9": {
    meaningSi: "දෙවියන්වහන්සේ තම පුත්‍රයාණන් ලෝකයට එවීමෙන් තම ප්‍රේමය අපට පෙන්වා දුන්සේක. සැබෑ ප්‍රේමය වචනවලින් පමණක් නොව කැපවීමෙන් හා ක්‍රියාවෙන් පෙන්විය යුතු බව මෙය අපට උගන්වයි.",
    meaningEn: "God demonstrated His love by sending His Son into the world. This teaches us that genuine love is shown not only through words but also through sacrifice and action."
  },
  "John 3:16": {
    meaningSi: "දෙවියන්වහන්සේ ලෝකයට දැක්වූ අසීමිත ප්‍රේමය නිසා යේසුස්වහන්සේ අප වෙනුවෙන් දෙන ලදසේක. උන්වහන්සේ කෙරෙහි විශ්වාස කිරීමෙන් සදාකාල ජීවනයේ බලාපොරොත්තුව අපට ලැබේ.",
    meaningEn: "Because of His immeasurable love for the world, God gave His Son for us. Through faith in Jesus, we receive the hope of eternal life."
  },
  "Luke 2:19": {
    meaningSi: "මරියා සිදුවූ සියල්ල තම සිතේ තබාගෙන මෙනෙහි කළාය. අපගේ ජීවිතයේ දෙවියන්වහන්සේ කරන දේවල් ගැන ඉක්මන් නොවී සිතා, ඒවායේ අර්ථය තේරුම් ගැනීමට කාලය වෙන් කළ යුතුය.",
    meaningEn: "Mary treasured everything in her heart and reflected on it. We should also take time to remember and thoughtfully consider what God is doing in our lives."
  },
  "2 Corinthians 9:15": {
    meaningSi: "යේසුස් ක්‍රිස්තුස්වහන්සේ දෙවියන්වහන්සේගෙන් ලැබුණු කියා නිම කළ නොහැකි මහත් දීමනාවයි. එම දීමනාව සිහි කරමින් කෘතඥ හදවතකින් දෙවියන්වහන්සේට ස්තුති කළ යුතුය.",
    meaningEn: "Jesus Christ is God's indescribable gift to us. Remembering this precious gift should fill our hearts with gratitude and thanksgiving to God."
  },
  "1 Samuel 7:12": {
    meaningSi: "සාමුවෙල් එබෙන්-එසෙර් ගල තබා දෙවියන්වහන්සේ මෙතෙක් උපකාර කළ බව සිහි කළේය. අපගේ අතීතය දෙස බලමින් දෙවියන්වහන්සේ දුන් උපකාර මතක් කර උන්වහන්සේට ස්තුති කළ යුතුය.",
    meaningEn: "Samuel set up the stone of Ebenezer to remember how the Lord had helped them. Looking back, we should remember God's faithfulness and give Him thanks for His help."
  },
  "Psalm 65:11": {
    meaningSi: "දෙවියන්වහන්සේගේ යහපත්කම අපගේ ජීවිතය පුරා පවතී. වසර පුරා ලැබුණු ආශීර්වාද සිහි කරමින්, අපට අවශ්‍ය දේ සපයන උන්වහන්සේ කෙරෙහි කෘතඥ විය යුතුය.",
    meaningEn: "God's goodness is present throughout our lives. As we remember the blessings of the year, we should remain grateful to the One who provides for us."
  },
  "Psalm 103:2–4": {
    meaningSi: "දෙවියන්වහන්සේ අපට සමාව, සුවය, මිදීම සහ ප්‍රේමය ලබා දෙනසේක. උන්වහන්සේ කළ යහපත් දේ අමතක නොකර, කෘතඥතාවයෙන් උන්වහන්සේට ප්‍රශංසා කිරීමට මෙම පද අපට මතක් කර දෙයි.",
    meaningEn: "God offers forgiveness, healing, redemption, love, and mercy. These verses remind us not to forget His goodness but to praise Him with grateful hearts."
  },
  "Philippians 3:13–14": {
    meaningSi: "පාවුල් අතීතයේ දේවල්වලට බැඳී නොසිට දෙවියන්වහන්සේගේ කැඳවීමේ ඉලක්කය දෙසට ඉදිරියට ගියේය. අපගේ අතීත අසාර්ථකත්වයන්ගෙන් ඉගෙනගෙන, ක්‍රිස්තුස්වහන්සේ තුළ ඉදිරියට යාමට මෙය දිරිගන්වයි.",
    meaningEn: "Paul refused to remain held back by the past and pressed forward toward God's calling. This encourages us to learn from our past and keep moving forward in Christ."
  },
  "Isaiah 43:18–19": {
    meaningSi: "දෙවියන්වහන්සේ අලුත් දෙයක් කිරීමට හැකියාව ඇතිසේක. අතීතයේ දුක් හා අසාර්ථකත්වයන්ට පමණක් අවධානය යොමු නොකර, උන්වහන්සේ විවෘත කරන නව මාර්ග සහ අවස්ථා කෙරෙහි විශ්වාසයෙන් බලා සිටිය යුතුය.",
    meaningEn: "God is able to do a new thing. Rather than focusing only on past pain and failure, we should trust Him to open new paths and opportunities in our lives."
  },
  "Psalm 90:12": {
    meaningSi: "අපගේ ජීවිතයේ දවස් සීමිත බව තේරුම්ගෙන ඒවා ප්‍රඥාවෙන් භාවිත කිරීමට දෙවියන්වහන්සේගෙන් ඉල්ලා සිටිය යුතුය. කාලය අපතේ නොයවා උන්වහන්සේට ප්‍රිය ජීවිතයක් ගත කිරීමට මෙය අපට උගන්වයි.",
    meaningEn: "We should ask God to help us understand that our days are limited and use them wisely. This teaches us not to waste time but to live lives that are pleasing to Him."
  }
};

verses.forEach((verse) => {
  const meaning = verseMeanings[verse.ref];
  if (meaning) {
    verse.meaningSi = meaning.meaningSi;
    verse.meaningEn = meaning.meaningEn;
  }
});

// Use Sri Lanka's calendar date even when the device timezone differs.
const SRI_LANKA_TIME_ZONE = 'Asia/Colombo';
const sriLankaNowParts = new Intl.DateTimeFormat('en-US', {
  timeZone: SRI_LANKA_TIME_ZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
  hourCycle: 'h23'
}).formatToParts(new Date());
const sriLankaPart = type => Number(sriLankaNowParts.find(item => item.type === type)?.value || 0);
const localDate = new Date(
  sriLankaPart('year'),
  sriLankaPart('month') - 1,
  sriLankaPart('day'),
  sriLankaPart('hour'),
  sriLankaPart('minute'),
  sriLankaPart('second')
);
// UTC calendar-day number avoids device-timezone offsets in daily verse rotation.
const dayStart = Date.UTC(sriLankaPart('year'), sriLankaPart('month') - 1, sriLankaPart('day'));

// Refresh the app at the next Sri Lanka midnight so TODAY'S SCRIPTURE,
// the date label, and daily reading state roll over without a manual refresh.
function getSriLankaDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: SRI_LANKA_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const part = type => parts.find(item => item.type === type)?.value || '';
  return part('year') + '-' + part('month') + '-' + part('day');
}
function scheduleSriLankaMidnightRefresh() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: SRI_LANKA_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(now);
  const part = type => Number(parts.find(item => item.type === type)?.value || 0);
  // Sri Lanka is UTC+05:30; compute the next local midnight as a UTC instant.
  const nextMidnightUtc = Date.UTC(part('year'), part('month') - 1, part('day') + 1) - (5 * 60 + 30) * 60 * 1000;
  const delay = Math.max(1000, nextMidnightUtc - now.getTime());
  window.setTimeout(() => window.location.reload(), delay);
}
const pageSriLankaDateKey = getSriLankaDateKey();
scheduleSriLankaMidnightRefresh();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && getSriLankaDateKey() !== pageSriLankaDateKey) {
    window.location.reload();
  }
});
window.addEventListener('pageshow', () => {
  if (getSriLankaDateKey() !== pageSriLankaDateKey) {
    window.location.reload();
  }
});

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


// Curated cross-references for the 2027 reading plan. Each group follows the day's main theme.
function getRelatedVersesForPlanItem(item) {
  const title = String(item?.title || '').toLowerCase();
  const ref = String(item?.ref || '').toLowerCase();
  const groups = [
    { words: ['ස්තුති', 'කෘතඥ', 'ප්‍රශංසා', 'යහපත්කම', 'මහිමය'], refs: ['Psalm 103:8', 'Psalm 96:2–3', 'Psalm 148:2'] },
    { words: ['විශ්වාස', 'ඇදහිල්ල', 'භාර', 'අත්හැර', 'විශ්වාසවන්ත'], refs: ['Proverbs 3:5–6', 'Hebrews 11:6', 'Psalm 46:1'] },
    { words: ['යාච්ඤා', 'මොරගැස', 'ඉල්ලීම'], refs: ['Psalm 46:1', 'Romans 8:15', 'Hebrews 11:6'] },
    { words: ['වචනය', 'ලියවිල්ල', 'ඉගෙන', 'ඥාන', 'ප්‍රඥා'], refs: ['Psalm 119:105', 'Psalm 119:11', 'John 17:17'] },
    { words: ['ගැලවීම', 'මිදීම', 'පාප', 'කමාව'], refs: ['Romans 5:8', 'Romans 6:23', 'Ephesians 1:7'] },
    { words: ['සේවය', 'මෙහෙය', 'යහපත් ක්‍රියා', 'කීකරු', 'නිහතමාන'], refs: ['John 13:14–15', 'Hebrews 12:1–2', '1 Corinthians 9:24'] },
    { words: ['දුක්', 'පීඩා', 'ශක්ති', 'සැනස', 'බිය', 'භය'], refs: ['Psalm 46:1', 'Hebrews 12:1–2', 'Romans 8:15'] },
    { words: ['මාර්ග', 'මඟ', 'මඟපෙන්', 'තීරණ', 'දින'], refs: ['Proverbs 3:5–6', 'Psalm 119:105', 'Ephesians 5:15–16'] },
    { words: ['ප්‍රීති', 'සතුට', 'ප්‍රමෝද'], refs: ['Psalm 96:2–3', 'Psalm 103:8', 'Luke 2:20'] },
    { words: ['අලුත්', 'ඉදිරියට', 'අනාගත', 'බලාපොරොත්තු', 'වසර'], refs: ['2 Corinthians 5:17', 'Revelation 21:5', 'Hebrews 12:1–2'] },
    { words: ['යේසුස්', 'ක්‍රිස්තුස්', 'ගැළවුම්', 'උපත', 'එම්මානුවෙල්'], refs: ['John 1:1–3', 'Luke 2:11', 'Colossians 1:15'] }
  ];
  let selected = groups.find(group => group.words.some(word => title.includes(word)));
  if (!selected && /^(isaiah|micah|matthew|luke|john|colossians|philippians)/i.test(ref)) {
    selected = groups[10];
  }
  const chosen = selected ? selected.refs : ['Psalm 119:105', 'Hebrews 12:1–2'];
  const normalized = value => String(value || '').toLowerCase().replace(/[–—]/g, '-').replace(/\\s+/g, '').replace(/[^a-z0-9:.-]/g, '');
  return chosen.filter(reference => normalized(reference) !== normalized(item?.ref)).slice(0, 2).map(reference => [
    reference,
    relatedVerseSinhala[reference] || '',
    'This passage offers a related biblical reflection on the same theme.'
  ]);
}

// Full January–December 2027 passages are loaded from the dedicated data modules.
function getReadingPlan2027VerseForDate(date = localDate) {
  if (date.getFullYear() !== 2027 || date.getMonth() < 0 || date.getMonth() > 11) return null;
  const month = readingPlan2027[date.getMonth()];
  const item = month?.items.find(entry => Number(entry.day) === date.getDate());
  if (!item || !item.text) return null;
  return {
    ref: item.ref,
    si: item.text,
    en: '',
    meaningSi: item.title + ' · ' + month.theme,
    meaningEn: item.day + ' ' + month.name + ' 2027 (' + item.weekday + ')',
    related: getRelatedVersesForPlanItem(item)
  };
}

// Verse collection helpers. These are required before the initial page render.
function getDecemberVerses() {
  return [...verses, ...customCloudVerses]
    .filter(verse => String(verse.month || '').toLowerCase() === 'december')
    .sort((a, b) => Number(a.day || 0) - Number(b.day || 0));
}

// The daily verse selector previews January 2027 from December 31,
// then follows the current month throughout 2027.
function getCurrentMonthDailyVerses() {
  const isJanuaryPreview = localDate.getFullYear() === 2026 &&
    localDate.getMonth() === 11;
  if (localDate.getFullYear() === 2027 || isJanuaryPreview) {
    const month = readingPlan2027[isJanuaryPreview ? 0 : localDate.getMonth()];
    if (!month?.items?.length) return [];
    return month.items.map(item => ({
      month: month.name,
      day: item.day,
      ref: item.ref,
      si: item.text,
      en: '',
      meaningSi: item.title + ' · ' + month.theme,
      meaningEn: item.weekday,
      related: getRelatedVersesForPlanItem(item)
    }));
  }
  return [];
}

function getAllVerses() {
  return [...verses, ...customCloudVerses].filter(verse => verse && verse.ref);
}

function resolveDefaultVerse() {
  const plannedVerse = getReadingPlan2027VerseForDate();
  if (plannedVerse) return plannedVerse;

  const decVerses = getDecemberVerses();
  const isDecember = localDate.getMonth() === 11;

  if (isDecember && decVerses.length > 0) {
    const todayDay = localDate.getDate();
    const exactDayMatch = decVerses.find(v => Number(v.day) === todayDay);

    if (exactDayMatch) return exactDayMatch;

    const indexByDay = (todayDay - 1) % decVerses.length;
    return decVerses[indexByDay];
  }

  const pool = getAllVerses();
  const dayIndex = Math.floor(dayStart / 86400000) % pool.length;
  return pool[dayIndex];
}

function renderDecemberList() {
  const sectionEl = document.getElementById('decemberSection');
  const listEl = document.getElementById('decemberList');
  if (!sectionEl || !listEl) return;

  const monthVerses = getCurrentMonthDailyVerses();
  if (!monthVerses.length) {
    sectionEl.style.display = 'none';
    listEl.innerHTML = '';
    return;
  }

  sectionEl.style.display = 'block';
  const isJanuaryPreview = localDate.getFullYear() === 2026 &&
    localDate.getMonth() === 11;
  const month = readingPlan2027[
    isJanuaryPreview ? 0 : localDate.getMonth()
  ];
  const currentDay = isJanuaryPreview ? 1 : localDate.getDate();
  const titleEl = document.getElementById('dailyVerseSelectorTitle');
  if (titleEl) {
    titleEl.textContent = '📖 ' + month.name + ' · දිනපතා බයිබල් පද තෝරන්න';
  }
  const monthShortSi = month.name.slice(0, 3);
  const monthShortEn = month.name.slice(0, 3);

  listEl.innerHTML = monthVerses.map((verse, idx) => {
    const dayNum = verse.day || (idx + 1);
    const isTodayBtn = Number(dayNum) === Number(currentDay);
    const bg = isTodayBtn ? '#1d3b2b' : '#f3f7f4';
    const fg = isTodayBtn ? '#ffffff' : '#172d22';
    return `
      <button type="button"
        class="dec-verse-button"
        data-day="${dayNum}"
        data-ref="${verse.ref}"
        style="display:block;width:100%;text-align:left;margin-bottom:10px;padding:12px 14px;border-radius:12px;border:1px solid #d5dfd8;background:${bg};color:${fg};font-family:inherit;font-weight:600;cursor:pointer;">
        ${monthShortSi} ${dayNum} — ${verse.ref}
      </button>
    `;
  }).join('');

  listEl.querySelectorAll('.dec-verse-button').forEach(btn => {
    btn.addEventListener('click', () => {
      const selected = monthVerses.find(v =>
        Number(v.day) === Number(btn.dataset.day) && v.ref === btn.dataset.ref
      );
      if (!selected) return;
      activeVerse = selected;
      displayVerse(selected);
      loadReflectionForRef(selected.ref);
      const verseDropdown = document.getElementById('decemberVerseDropdown');
      if (verseDropdown) verseDropdown.open = false;
      document.getElementById('reference')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    });
  });
}


const readingPlan2027BookCodes = {
  'කොලොස්සි':'COL','යොහන්':'JHN','ගීතාවලිය':'PSA','මතෙව්':'MAT',
  '2 කොරින්ති':'2CO','ගලාති':'GAL','1 යොහන්':'1JN','එපීස':'EPH',
  'රෝම':'ROM','1 පේතෘස්':'1PE','පිලිප්පි':'PHP','යෙරෙමියා':'JER',
  'යෙසායා':'ISA','හෙබ්‍රෙව්':'HEB','1 කොරින්ති':'1CO','යූද්':'JUD',
  '1 තෙසලෝනික':'1TH','2 පේතෘස්':'2PE','3 යොහන්':'3JN','යාකොබ්':'JAS','මාර්ක්':'MRK','ලූක්':'LUK',
  'දානියෙල්':'DAN','ද්විතීය කථාව':'DEU','යෝෂුවා':'JOS','ක්‍රියා':'ACT',
  'හිතෝපදේශ':'PRO','මීකා':'MIC','තීතස්':'TIT','2 තිමෝති':'2TI',
  '1 තිමෝති':'1TI','එළිදරව්':'REV'
};

function getReadingPlan2027BibleUrl(reference) {
  // Build a YouVersion passage URL for the exact verse or verse range,
  // not the whole chapter.
  const normal = reference.match(/^(.*?)\s+(\d+):(\d+)(?:[–-](\d+))?$/);
  let bookName, passageId;
  if (normal) {
    bookName = normal[1].trim();
    passageId = normal[2] + '.' + normal[3] + (normal[4] ? '-' + normal[4] : '');
  } else {
    // Single-chapter books in this reading plan (Jude and 3 John).
    const single = reference.match(/^(යූද්|3 යොහන්)\s+(\d+)(?:[–-](\d+))?$/);
    if (!single) return 'https://www.bible.com/versions/1794';
    bookName = single[1];
    passageId = '1.' + single[2] + (single[3] ? '-' + single[3] : '');
  }
  const book = readingPlan2027BookCodes[bookName];
  if (!book) return 'https://www.bible.com/versions/1794';
  return 'https://www.bible.com/bible/1794/' + book + '.' + passageId + '.SROV';
}

function render2027ReadingPlan(monthIndex = 0) {
  const month = readingPlan2027[monthIndex];
  const title = document.getElementById('readingPlan2027MonthTitle');
  const theme = document.getElementById('readingPlan2027Theme');
  const list = document.getElementById('readingPlan2027List');
  const tabs = document.getElementById('readingPlan2027Tabs');
  if (!month || !title || !theme || !list || !tabs) return;
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  title.textContent = month.name + ' 2027';
  theme.textContent = 'මාසික තේමාව: ' + month.theme;
  tabs.innerHTML = readingPlan2027.map((item, index) => `
    <button type="button" data-month-index="${index}" aria-pressed="${index === monthIndex}"
      style="border:1px solid #cbd8ce;border-radius:999px;padding:8px 12px;background:${index === monthIndex ? '#1d3b2b' : '#fff'};color:${index === monthIndex ? '#fff' : '#1d3b2b'};font:inherit;font-size:.8rem;font-weight:700;cursor:pointer;"> ${escapeHtml(item.name)} </button>`).join('');
  list.innerHTML = month.items.map((item, index) => `
    <article style="border:1px solid #e0e7e1;border-radius:10px;background:#fffefa;margin-bottom:4px;overflow:hidden;">
      <button type="button" class="reading-plan-2027-verse-toggle" data-verse-index="${index}"
        aria-expanded="false"
        style="display:flex;width:100%;gap:9px;align-items:flex-start;padding:8px 10px;border:0;background:transparent;text-align:left;color:inherit;font:inherit;cursor:pointer;">
        <span style="flex:0 0 30px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#eaf0e9;color:#1d3b2b;font-weight:800;">${item.day}</span>
        <span style="min-width:0;flex:1;">
          <strong style="display:block;color:#1d3b2b;">${escapeHtml(item.ref)}</strong>
          <span style="display:block;color:#52695c;font-size:.86rem;">${escapeHtml(item.title)}</span>
          <small class="reading-plan-2027-date" style="display:inline-block;margin-top:3px;padding:2px 7px;border-radius:6px;background:#edf1ec;color:#52695c;font-size:.74rem;font-weight:700;">${item.day} ${escapeHtml(month.name)} 2027 · ${escapeHtml(item.weekday)}</small>
          <span class="reading-plan-2027-toggle-label" style="display:inline-block;margin-top:3px;color:#8a6735;font-size:.76rem;font-weight:700;">සම්පූර්ණ පදය කියවන්න ↓</span>
        </span>
      </button>
      <div class="reading-plan-2027-verse-panel" hidden style="padding:10px 13px 13px;background:#f1f5f1;color:#26392e;line-height:1.9;white-space:pre-wrap;">
        <p class="reading-plan-2027-fulltext" style="margin:0;"></p>
      </div>
    </article>`).join('');
  month.items.forEach((item, index) => {
    const article = list.querySelector('[data-verse-index="' + index + '"]')?.closest('article');
    const passage = article?.querySelector('.reading-plan-2027-fulltext');
    if (passage) passage.textContent = item.text || 'මෙම දිනය සඳහා බයිබල් පාඨයක් ලබාගත නොහැක.';
  });
  list.querySelectorAll('.reading-plan-2027-verse-toggle').forEach(button => {
    button.addEventListener('click', () => {
      const article = button.closest('article');
      const panel = article.querySelector('.reading-plan-2027-verse-panel');
      const isOpen = !panel.hidden;
      panel.hidden = isOpen;
      button.setAttribute('aria-expanded', String(!isOpen));
      const label = button.querySelector('.reading-plan-2027-toggle-label');
      if (label) label.textContent = isOpen ? 'සම්පූර්ණ පදය කියවන්න ↓' : 'පදය වසන්න ↑';
    });
  });
  tabs.querySelectorAll('[data-month-index]').forEach(button =>
    button.addEventListener('click', () => render2027ReadingPlan(Number(button.dataset.monthIndex)))
  );
}
const readingPlan2027Button = document.getElementById('openReadingPlan2027Btn');
const readingPlan2027Modal = document.getElementById('readingPlan2027Modal');
if (readingPlan2027Button && readingPlan2027Modal) {
  readingPlan2027Button.addEventListener('click', () => {
    readingPlan2027Modal.hidden = false;
    const currentMonth = localDate.getFullYear() === 2027 ? Math.min(11, Math.max(0, localDate.getMonth())) : 0;
    render2027ReadingPlan(currentMonth);
  });
  document.getElementById('closeReadingPlan2027Btn')?.addEventListener('click', () => { readingPlan2027Modal.hidden = true; });
  readingPlan2027Modal.addEventListener('click', event => { if (event.target === readingPlan2027Modal) readingPlan2027Modal.hidden = true; });
}

function toSinhalaBibleReference(reference) {
  const bookNames = {
    'Genesis': 'උත්පත්ති',
    'Exodus': 'නික්මයාම',
    'Leviticus': 'ලෙවී කථාව',
    'Numbers': 'ගණන් කථාව',
    'Deuteronomy': 'ද්විතීය කථාව',
    'Joshua': 'යෝෂුවා',
    'Judges': 'විනිශ්චයකාරයෝ',
    'Ruth': 'රූත්',
    '1 Samuel': '1 සාමුවෙල්',
    '2 Samuel': '2 සාමුවෙල්',
    '1 Kings': '1 රාජාවලිය',
    '2 Kings': '2 රාජාවලිය',
    '1 Chronicles': '1 ලේකම්',
    '2 Chronicles': '2 ලේකම්',
    'Ezra': 'එස්රා',
    'Nehemiah': 'නෙහෙමියා',
    'Esther': 'එස්තර්',
    'Job': 'යෝබ්',
    'Psalms': 'ගීතාවලිය',
    'Psalm': 'ගීතාවලිය',
    'Proverbs': 'හිතෝපදේශ',
    'Ecclesiastes': 'දේශනාකාරයා',
    'Song of Solomon': 'සලමොන්ගේ ගීතිකාව',
    'Song of Songs': 'සලමොන්ගේ ගීතිකාව',
    'Isaiah': 'යෙසායා',
    'Jeremiah': 'යෙරෙමියා',
    'Lamentations': 'විලාප ගී',
    'Ezekiel': 'එසකියෙල්',
    'Daniel': 'දානියෙල්',
    'Hosea': 'හොෂෙයා',
    'Joel': 'යෝවෙල්',
    'Amos': 'ආමොස්',
    'Obadiah': 'ඔබදියා',
    'Jonah': 'යෝනා',
    'Micah': 'මීකා',
    'Nahum': 'නාහුම්',
    'Habakkuk': 'හබක්කුක්',
    'Zephaniah': 'ශෙපනියා',
    'Haggai': 'හග්ගයි',
    'Zechariah': 'සෙකරියා',
    'Malachi': 'මලාකි',
    'Matthew': 'මතෙව්',
    'Mark': 'මාර්ක්',
    'Luke': 'ලූක්',
    'John': 'යොහන්',
    'Acts': 'ක්‍රියා',
    'Romans': 'රෝම',
    '1 Corinthians': '1 කොරින්ති',
    '2 Corinthians': '2 කොරින්ති',
    'Galatians': 'ගලාති',
    'Ephesians': 'එපීස',
    'Philippians': 'පිලිප්පි',
    'Colossians': 'කොලොස්සි',
    '1 Thessalonians': '1 තෙසලෝනික',
    '2 Thessalonians': '2 තෙසලෝනික',
    '1 Timothy': '1 තිමෝති',
    '2 Timothy': '2 තිමෝති',
    'Titus': 'තීතස්',
    'Philemon': 'පිලෙමොන්',
    'Hebrews': 'හෙබ්‍රෙව්',
    'James': 'යාකොබ්',
    '1 Peter': '1 පේතෘස්',
    '2 Peter': '2 පේතෘස්',
    '1 John': '1 යොහන්',
    '2 John': '2 යොහන්',
    '3 John': '3 යොහන්',
    'Jude': 'යූද්',
    'Revelation': 'එළිදරව්'
  };
  const book = Object.keys(bookNames).sort((a, b) => b.length - a.length)
    .find(name => String(reference || '').toLowerCase().startsWith(name.toLowerCase() + ' '));
  if (!book) return String(reference || '');
  const ref = String(reference);
  return bookNames[book] + ref.slice(book.length);
}

const readingPlan2027EnglishBookNames = {
  "උත්පත්ති": "Genesis",
  "නික්මයාම": "Exodus",
  "ලෙවී කථාව": "Leviticus",
  "ගණන් කථාව": "Numbers",
  "ද්විතීය කථාව": "Deuteronomy",
  "යෝෂුවා": "Joshua",
  "විනිශ්චයකාරයෝ": "Judges",
  "රූත්": "Ruth",
  "1 සාමුවෙල්": "1 Samuel",
  "2 සාමුවෙල්": "2 Samuel",
  "1 රාජාවලිය": "1 Kings",
  "2 රාජාවලිය": "2 Kings",
  "1 ලේකම්": "1 Chronicles",
  "2 ලේකම්": "2 Chronicles",
  "එස්රා": "Ezra",
  "නෙහෙමියා": "Nehemiah",
  "එස්තර්": "Esther",
  "යෝබ්": "Job",
  "ගීතාවලිය": "Psalms",
  "හිතෝපදේශ": "Proverbs",
  "දේශනාකාරයා": "Ecclesiastes",
  "සලමොන්ගේ ගීතිකාව": "Song of Solomon",
  "යෙසායා": "Isaiah",
  "යෙරෙමියා": "Jeremiah",
  "විලාප ගී": "Lamentations",
  "එසකියෙල්": "Ezekiel",
  "දානියෙල්": "Daniel",
  "හොෂෙයා": "Hosea",
  "යෝවෙල්": "Joel",
  "ආමොස්": "Amos",
  "ඔබදියා": "Obadiah",
  "යෝනා": "Jonah",
  "මීකා": "Micah",
  "නාහුම්": "Nahum",
  "හබක්කුක්": "Habakkuk",
  "ශෙපනියා": "Zephaniah",
  "හග්ගයි": "Haggai",
  "සෙකරියා": "Zechariah",
  "මලාකි": "Malachi",
  "මතෙව්": "Matthew",
  "මාර්ක්": "Mark",
  "ලූක්": "Luke",
  "යොහන්": "John",
  "ක්‍රියා": "Acts",
  "රෝම": "Romans",
  "1 කොරින්ති": "1 Corinthians",
  "2 කොරින්ති": "2 Corinthians",
  "ගලාති": "Galatians",
  "එපීස": "Ephesians",
  "පිලිප්පි": "Philippians",
  "කොලොස්සි": "Colossians",
  "1 තෙසලෝනික": "1 Thessalonians",
  "2 තෙසලෝනික": "2 Thessalonians",
  "1 තිමෝති": "1 Timothy",
  "2 තිමෝති": "2 Timothy",
  "තීතස්": "Titus",
  "පිලෙමොන්": "Philemon",
  "හෙබ්‍රෙව්": "Hebrews",
  "යාකොබ්": "James",
  "1 පේතෘස්": "1 Peter",
  "2 පේතෘස්": "2 Peter",
  "1 යොහන්": "1 John",
  "2 යොහන්": "2 John",
  "3 යොහන්": "3 John",
  "යූද්": "Jude",
  "එළිදරව්": "Revelation"
};

function getEnglishBibleReference(reference) {
  const value = String(reference || '').trim().replace(/[–—]/g, '-');
  const match = value.match(/^(.*?)\s+(\d+:\d+(?:-\d+(?::\d+)?)?)$/);
  if (!match) return value;
  const englishBook = readingPlan2027EnglishBookNames[match[1].trim()];
  return englishBook ? englishBook + ' ' + match[2] : value;
}


function displayVerse(verse) {
  if (!verse) return;

  const referenceEl = document.getElementById('reference');
  const sinhalaEl = document.getElementById('sinhala');
  const englishEl = document.getElementById('english');
  const meaningSiEl = document.getElementById('meaningSi');
  const meaningEnEl = document.getElementById('meaningEn');
  const relatedEl = document.getElementById('related');

  if (referenceEl) referenceEl.textContent = toSinhalaBibleReference(verse.ref || '') + ' | ' + (verse.ref || '');
  if (sinhalaEl) sinhalaEl.textContent = verse.si || '';
  if (englishEl) {
    englishEl.textContent = verse.en || 'English WEB verse is loading...';
    const requestedRef = getEnglishBibleReference(verse.ref);
    fetch('https://bible-api.com/' + encodeURIComponent(requestedRef) + '?translation=web')
      .then(response => {
        if (!response.ok) throw new Error('WEB verse request failed: ' + response.status);
        return response.json();
      })
      .then(data => {
        // Do not let a slower response overwrite a newer Today's Scripture.
        if (activeVerse?.ref !== verse.ref || !englishEl.isConnected) return;
        const webText = String(data.text || '').trim();
        if (webText) englishEl.textContent = webText;
        else throw new Error('No WEB text returned for ' + requestedRef);
      })
      .catch(error => {
        console.warn("Could not load Today's Scripture in English WEB:", requestedRef, error);
        if (activeVerse?.ref === verse.ref && englishEl.isConnected) {
          englishEl.textContent = verse.en || 'English WEB verse is temporarily unavailable. Please check your internet connection.';
        }
      });
  }
  if (meaningSiEl) meaningSiEl.textContent = verse.meaningSi || 'මෙම පදයේ තේරුම මෙනෙහි කරන්න.';
  if (meaningEnEl) meaningEnEl.textContent = verse.meaningEn || '';

  if (relatedEl) {
    relatedEl.replaceChildren();
    (Array.isArray(verse.related) ? verse.related : []).forEach(item => {
      if (!Array.isArray(item)) return;
      const reference = String(item[0] || '').trim();
      const normalizeRef = value => String(value || '').toLowerCase()
        .replace(/[–—]/g, '-').replace(/\s+/g, '').replace(/[^a-z0-9:.-]/g, '');
      const fullVerse = getAllVerses().find(candidate =>
        normalizeRef(candidate.ref) === normalizeRef(reference)
      );
      const entry = document.createElement('div');
      entry.style.cssText = 'margin:8px 0;border-radius:10px;overflow:hidden;border:1px solid #dce8df;background:#f0f5f1;';
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.style.cssText = 'display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;padding:12px;border:0;background:transparent;color:#20382e;text-align:left;font:inherit;font-weight:700;cursor:pointer;';
      const label = document.createElement('span');
      label.textContent = toSinhalaBibleReference(reference) + ' | ' + reference;
      const indicator = document.createElement('span');
      indicator.textContent = '+';
      indicator.setAttribute('aria-hidden', 'true');
      toggle.append(label, indicator);
      const detail = document.createElement('div');
      detail.hidden = true;
      detail.style.cssText = 'padding:0 12px 13px;color:#263d30;line-height:1.8;';
      const sinhalaHeading = document.createElement('strong');
      sinhalaHeading.textContent = 'සිංහල · Sinhala';
      sinhalaHeading.style.cssText = 'display:block;margin:4px 0 3px;';
      const sinhalaText = document.createElement('p');
      sinhalaText.style.cssText = 'margin:0 0 12px;white-space:pre-wrap;';
      sinhalaText.textContent = fullVerse?.si || relatedVerseSinhala[reference] || item[1] || 'මෙම පදයේ සිංහල පාඨය තවම එකතු කර නැත.';
      const sourceNote = document.createElement('small');
      sourceNote.textContent = 'Sinhala SROV · WordProject';
      sourceNote.style.cssText = 'display:block;margin:-5px 0 10px;color:#64766b;font-size:11px;';
      const englishVerseHeading = document.createElement('strong');
      englishVerseHeading.textContent = 'English Bible · WEB';
      englishVerseHeading.style.cssText = 'display:block;margin:4px 0 3px;';
      const englishVerseText = document.createElement('p');
      englishVerseText.style.cssText = 'margin:0 0 12px;white-space:pre-wrap;';
      englishVerseText.textContent = 'Expand this verse to load the full English text.';
      const englishMeaningHeading = document.createElement('strong');
      englishMeaningHeading.textContent = 'English Meaning';
      englishMeaningHeading.style.cssText = 'display:block;margin:4px 0 3px;';
      const englishMeaningText = document.createElement('p');
      englishMeaningText.style.cssText = 'margin:0;white-space:pre-wrap;';
      englishMeaningText.textContent = item[2] || 'English meaning is not available yet.';
      detail.append(sinhalaHeading, sinhalaText, sourceNote, englishVerseHeading, englishVerseText, englishMeaningHeading, englishMeaningText);
      toggle.addEventListener('click', () => {
        const expanded = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!expanded));
        detail.hidden = expanded;
        indicator.textContent = expanded ? '+' : '−';
        if (!expanded && !englishVerseText.dataset.loaded) {
          englishVerseText.textContent = 'Loading English verse…';
          const requestedRef = reference.replace(/[–—]/g, '-');
          fetch('https://bible-api.com/' + encodeURIComponent(requestedRef) + '?translation=web')
            .then(response => {
              if (!response.ok) throw new Error('English verse request failed: ' + response.status);
              return response.json();
            })
            .then(data => {
              const text = String(data.text || '').trim();
              if (!text) throw new Error('No English WEB text returned for ' + requestedRef);
              englishVerseText.textContent = text;
              englishVerseText.dataset.loaded = 'true';
            })
            .catch(error => {
              console.warn('Could not load related English WEB verse:', requestedRef, error);
              englishVerseText.textContent = 'English WEB text is temporarily unavailable. Please try again while online.';
            });
        }
      });
      entry.append(toggle, detail);
      relatedEl.appendChild(entry);
    });
  }

  const scriptureCard = document.querySelector('.snow-scripture-card');
  if (scriptureCard) {
    scriptureCard.hidden = false;
    scriptureCard.style.display = 'block';
    scriptureCard.style.visibility = 'visible';
  }

  const meaningSection = meaningSiEl?.closest('section');
  if (meaningSection) {
    meaningSection.hidden = false;
    meaningSection.style.display = 'block';
    meaningSection.style.visibility = 'visible';
  }
}


 // Daily verse audio controls — prefer a real Sinhala voice and read in short,
 // punctuation-aware sections so browser TTS does not rush long Bible verses.
 const listenVerseBtn = document.getElementById('listenVerseBtn');
 const pauseVerseBtn = document.getElementById('pauseVerseBtn');
 const stopVerseBtn = document.getElementById('stopVerseBtn');
 const verseAudioStatus = document.getElementById('verseAudioStatus');
 let verseAudioRunId = 0;

 function setVerseAudioStatus(message) {
   if (verseAudioStatus) verseAudioStatus.textContent = message;
 }

 function getSinhalaSpeechVoice() {
   if (!('speechSynthesis' in window)) return null;
   const voices = window.speechSynthesis.getVoices() || [];
   return voices.find(voice => /^si[-_]/i.test(voice.lang || '')) ||
     voices.find(voice => (voice.lang || '').toLowerCase() === 'si') ||
     voices.find(voice => /sinhala/i.test(voice.name || '')) ||
     null;
 }

 function prepareSinhalaVerseForSpeech(rawText) {
   return String(rawText || '')
     .replace(/[\u200B-\u200D\uFEFF]/g, '')
     // Verse numbers are references, not part of the sentence to be read aloud.
     .replace(/(^|[\s;])\d{1,3}(?=[\u0D80-\u0DFF])/g, '$1')
     .replace(/([\u0D80-\u0DFF])([.!?])/g, '$1$2 ')
     .replace(/[\t ]+/g, ' ')
     .replace(/\s*([,;:])\s*/g, '$1 ')
     .trim();
 }

 function splitSinhalaSpeech(text) {
   const sentences = text
     .split(/(?<=[.!?।])\s+|(?<=;)\s+|(?<=,)\s+/)
     .map(part => part.trim())
     .filter(Boolean);
   const chunks = [];
   sentences.forEach(sentence => {
     let remaining = sentence;
     while (remaining.length > 170) {
       let cut = Math.max(
         remaining.lastIndexOf(' ', 170),
         remaining.lastIndexOf(',', 170),
         remaining.lastIndexOf(';', 170)
       );
       if (cut < 70) cut = 150;
       chunks.push(remaining.slice(0, cut).trim());
       remaining = remaining.slice(cut).trim();
     }
     if (remaining) chunks.push(remaining);
   });
   return chunks;
 }

 listenVerseBtn?.addEventListener('click', async () => {
   const rawText = String((activeVerse || today)?.si || document.getElementById('sinhala')?.textContent || '').trim();
   const text = prepareSinhalaVerseForSpeech(rawText);
   if (!text) {
     setVerseAudioStatus('කියවීමට සිංහල බයිබල් පදයක් නැත.');
     return;
   }
   if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
     setVerseAudioStatus('මෙම browser එකේ හඬින් කියවීම සහාය නොදක්වයි.');
     return;
   }

   const runId = ++verseAudioRunId;
   window.speechSynthesis.cancel();
   setVerseAudioStatus('සිංහල හඬ සූදානම් කරමින්…');

   // Some browsers populate their voice list asynchronously.
   let voice = getSinhalaSpeechVoice();
   if (!voice) {
     await new Promise(resolve => {
       let finished = false;
       const done = () => {
         if (finished) return;
         finished = true;
         window.speechSynthesis.removeEventListener('voiceschanged', done);
         resolve();
       };
       window.speechSynthesis.addEventListener('voiceschanged', done);
       setTimeout(done, 1200);
     });
     if (runId !== verseAudioRunId) return;
     voice = getSinhalaSpeechVoice();
   }

   // Prefer a Sinhala voice when available. If the browser does not expose
   // one, let the speech engine choose its own fallback for the Sinhala locale
   // instead of blocking playback completely.
   const usingFallbackVoice = !voice;

   const chunks = splitSinhalaSpeech(text);
   let index = 0;
   setVerseAudioStatus(usingFallbackVoice
     ? 'සිංහල හඬ සොයාගත නොහැකි වුණා. Device එකේ සාමාන්‍ය හඬින් උත්සාහ කරමින්…'
     : 'සිංහල බයිබල් පදය කියවමින් පවතී…');

   const speakNext = () => {
     if (runId !== verseAudioRunId) return;
     if (index >= chunks.length) {
       setVerseAudioStatus('කියවීම අවසන්.');
       return;
     }
     const utterance = new SpeechSynthesisUtterance(chunks[index++]);
     if (voice) {
       utterance.voice = voice;
       utterance.lang = voice.lang || 'si-LK';
     } else {
       // Keep the Sinhala language hint; leaving voice unset allows the
       // browser / operating system to select its own best available voice.
       utterance.lang = 'si-LK';
     }
     utterance.rate = 0.78;
     utterance.pitch = 1;
     utterance.onend = () => {
       if (runId === verseAudioRunId) setTimeout(speakNext, 220);
     };
     utterance.onerror = event => {
       if (runId !== verseAudioRunId || event.error === 'canceled') return;
       console.warn('Sinhala Bible verse speech failed:', event);
       setVerseAudioStatus('හඬ කියවීම අතරමඟ නතර වුණා. නැවත උත්සාහ කරන්න.');
     };
     window.speechSynthesis.speak(utterance);
   };
   speakNext();
 });

 pauseVerseBtn?.addEventListener('click', () => {
   if (!('speechSynthesis' in window)) return;
   if (window.speechSynthesis.paused) {
     window.speechSynthesis.resume();
     setVerseAudioStatus('කියවීම නැවත ආරම්භ කළා.');
   } else if (window.speechSynthesis.speaking) {
     window.speechSynthesis.pause();
     setVerseAudioStatus('කියවීම තාවකාලිකව නතර කළා.');
   }
 });

 stopVerseBtn?.addEventListener('click', () => {
   verseAudioRunId++;
   if ('speechSynthesis' in window) window.speechSynthesis.cancel();
   setVerseAudioStatus('කියවීම නතර කළා.');
 });

const today = resolveDefaultVerse();
activeVerse = today;
displayVerse(activeVerse);

 // Other menu controls: explicitly reveal the modal (it starts hidden and display:none).
 const otherToggleButton = document.getElementById('otherToggleBtn');
 const otherModalElement = document.getElementById('otherModal');
 const closeOtherModalButton = document.getElementById('closeOtherModalBtn');

 function setOtherMenuOpen(open) {
   if (!otherModalElement) return;
   otherModalElement.hidden = !open;
   otherModalElement.style.display = open ? 'flex' : 'none';
   otherModalElement.style.visibility = open ? 'visible' : 'hidden';
   if (otherToggleButton) otherToggleButton.setAttribute('aria-expanded', String(open));
   if (open) loadMyAppFeedback();
 }

 
 // Community features: Daily Discussion, Prayer Notes and Daily Testimony.
 const otherMenuContent = document.getElementById('otherMenu');
 const communityPanels = ['dailyDiscussionPanel', 'prayerRequestsPanel', 'dailyTestimoniesPanel']
   .map(id => document.getElementById(id)).filter(Boolean);

 function openCommunityPanel(panelId) {
   if (otherMenuContent) otherMenuContent.style.display = 'none';
   communityPanels.forEach(panel => { panel.hidden = panel.id !== panelId; });
   const panel = document.getElementById(panelId);
   if (panel) panel.hidden = false;
 }

 function returnToOtherMenu() {
   communityPanels.forEach(panel => { panel.hidden = true; });
   if (otherMenuContent) otherMenuContent.style.display = 'grid';
 }

 function communityStatus(id, message, isError = false) {
   const el = document.getElementById(id);
   if (el) {
     el.textContent = message;
     el.style.color = isError ? '#a12d25' : '#52695c';
   }
 }

 function formatCommunityDate(value) {
   const date = value?.toDate ? value.toDate() : (value ? new Date(value) : null);
   return date && !Number.isNaN(date.getTime())
     ? date.toLocaleString('si-LK', { dateStyle: 'medium', timeStyle: 'short' })
     : 'අලුතින් පළ කරන ලදී';
 }

 async function loadCommunityEntries(collectionName, listId, statusId, emptyMessage) {
   const list = document.getElementById(listId);
   if (!list) return;
   list.replaceChildren();
   const loading = document.createElement('p');
   loading.textContent = 'ලබාගනිමින්...';
   list.appendChild(loading);
   try {
     await connectFirebase();
     const entriesQuery = query(collection(db, collectionName), orderBy('createdAt', 'desc'), limit(50));
     const snapshot = await getDocs(entriesQuery);
     list.replaceChildren();
     if (snapshot.empty) {
       const empty = document.createElement('p');
       empty.textContent = emptyMessage;
       empty.style.cssText = 'margin:0;color:#52695c;font-size:0.88rem;';
       list.appendChild(empty);
     } else {
       snapshot.forEach(docSnap => {
         const data = docSnap.data() || {};
         const card = document.createElement('article');
         card.style.cssText = 'background:#f0f5f1;border:1px solid #d9e2dc;border-radius:12px;padding:12px;color:#20382e;';
         const heading = document.createElement('strong');
         heading.textContent = String(data.displayName || 'නම සඳහන් කර නැත').slice(0, 40);
         const date = document.createElement('small');
         date.textContent = formatCommunityDate(data.createdAt);
         date.style.cssText = 'display:block;color:#687c70;font-size:.75rem;margin:3px 0 8px;';
         const body = document.createElement('p');
         body.textContent = String(data.text || '');
         body.style.cssText = 'margin:0;white-space:pre-wrap;line-height:1.7;overflow-wrap:anywhere;';
         card.append(heading, date, body);

         const signedInEmail = (auth.currentUser?.email || '').toLowerCase();
         const isCommunityAdmin = Boolean(
           auth.currentUser &&
           (
             auth.currentUser.uid === "E0MxFKHdOuZN1AuB6iiI7v7OT5G3" ||
             (!auth.currentUser.isAnonymous && ADMIN_EMAILS.includes(signedInEmail))
           )
         );
         const isOwnMemberEntry = Boolean(
            ['dailyDiscussions', 'prayerRequests', 'dailyTestimonies'].includes(collectionName) &&
            auth.currentUser &&
            data.uid &&
            auth.currentUser.uid === data.uid
          );
          const canDeleteCommunityEntry = isOwnMemberEntry ||
            (isCommunityAdmin && ['dailyDiscussions', 'prayerRequests', 'dailyTestimonies'].includes(collectionName));
          if (canDeleteCommunityEntry) {
           const deleteButton = document.createElement('button');
           deleteButton.type = 'button';
           deleteButton.className = collectionName === 'dailyDiscussions' ? 'daily-discussion-delete' : '';
           deleteButton.textContent = 'මකන්න · Delete';
           deleteButton.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;min-height:40px;margin-top:10px;border:0;border-radius:9px;padding:9px 16px;background:#8b3028;color:#fff;-webkit-text-fill-color:#fff;font:inherit;font-size:.86rem;font-weight:700;line-height:1.2;cursor:pointer;opacity:1;visibility:visible;';
           deleteButton.addEventListener('click', async () => {
             if (!confirm(collectionName === 'dailyDiscussions' ? 'මෙම අදහස ස්ථිරවම මකා දමන්නද?' : collectionName === 'prayerRequests' ? 'මෙම යාච්ඤා ඉල්ලීම ස්ථිරවම මකා දමන්නද?' : 'මෙම සාක්ෂිය ස්ථිරවම මකා දමන්නද?')) return;
             deleteButton.disabled = true;
             deleteButton.textContent = 'මකාදමමින්...';
             try {
               await deleteDoc(doc(db, collectionName, docSnap.id));
               card.remove();
               communityStatus(statusId, collectionName === 'dailyDiscussions' ? 'අදහස මකා දැමුවා.' : collectionName === 'prayerRequests' ? 'යාච්ඤා ඉල්ලීම මකා දැමුවා.' : 'සාක්ෂිය මකා දැමුවා.');
               if (!list.children.length) {
                 const empty = document.createElement('p');
                 empty.textContent = emptyMessage;
                 empty.style.cssText = 'margin:0;color:#52695c;font-size:0.88rem;';
                 list.appendChild(empty);
               }
             } catch (error) {
               console.error('Could not delete ' + collectionName + ':', error);
               communityStatus(statusId, 'මකා දැමීමට නොහැක. Firebase Rules පරීක්ෂා කරන්න.', true);
               deleteButton.disabled = false;
               deleteButton.textContent = 'මකන්න · Delete';
             }
           });
           card.appendChild(deleteButton);
         }
         list.appendChild(card);
       });
     }
     communityStatus(statusId, '');
   } catch (error) {
     console.error('Could not load ' + collectionName + ':', error);
     list.replaceChildren();
     const message = document.createElement('p');
     message.textContent = 'දත්ත ලබාගත නොහැක. Internet connection සහ Firebase Firestore Rules පරීක්ෂා කරන්න.';
     message.style.cssText = 'margin:0;color:#a12d25;font-size:.88rem;';
     list.appendChild(message);
     communityStatus(statusId, 'දත්ත ලබාගැනීම අසාර්ථකයි. නැවත උත්සාහ කරන්න.', true);
   }
 }

 async function submitCommunityEntry(event, config) {
   event.preventDefault();
   const form = document.getElementById(config.formId);
   const nameInput = document.getElementById(config.nameId);
   const textInput = document.getElementById(config.textId);
   const submitButton = document.getElementById(config.submitId);
   const text = String(textInput?.value || '').trim();
   const displayName = String(nameInput?.value || '').trim() || 'නම සඳහන් කර නැත';
   if (!text) {
     communityStatus(config.statusId, 'කරුණාකර සටහන ඇතුළත් කරන්න.', true);
     textInput?.focus();
     return;
   }
   if (submitButton) submitButton.disabled = true;
   communityStatus(config.statusId, 'පළ කරමින්...');
   try {
     const user = await connectFirebase();
     await addDoc(collection(db, config.collection), {
       uid: user.uid,
       displayName: displayName.slice(0, 40),
       text: text.slice(0, config.maxLength),
       ...(['dailyTestimonies', 'prayerRequests'].includes(config.collection) ? { dateKey: getLocalDateKey(new Date()) } : {}),
       createdAt: serverTimestamp()
     });
     if (textInput) textInput.value = '';
     communityStatus(config.statusId, 'සාර්ථකව පළ කළා. ස්තුතියි!');
     await loadCommunityEntries(config.collection, config.listId, config.statusId, config.emptyMessage);
   } catch (error) {
     console.error('Could not submit ' + config.collection + ':', error);
     communityStatus(config.statusId, 'පළ කිරීමට නොහැක (' + (error?.code || 'unknown') + '). Firebase Console හි error එක පරීක්ෂා කරන්න.', true);
   } finally {
     if (submitButton) submitButton.disabled = false;
   }
 }

 document.getElementById('openDailyDiscussionBtn')?.addEventListener('click', async () => {
   openCommunityPanel('dailyDiscussionPanel');
   const verseLabel = document.getElementById('discussionVerseReference');
   if (verseLabel) verseLabel.textContent = toSinhalaBibleReference((activeVerse || today)?.ref || '') + ' | ' + ((activeVerse || today)?.ref || '');
   await loadCommunityEntries('dailyDiscussions', 'dailyDiscussionList', 'dailyDiscussionStatus', 'තවම අදහස් පළ කර නැත.');
 });
 document.getElementById('openPrayerRequestsBtn')?.addEventListener('click', async () => {
   openCommunityPanel('prayerRequestsPanel');
   await loadCommunityEntries('prayerRequests', 'prayerRequestList', 'prayerRequestStatus', 'තවම යාච්ඤා ඉල්ලීම් පළ කර නැත.');
 });
 document.getElementById('openDailyTestimoniesBtn')?.addEventListener('click', async () => {
   openCommunityPanel('dailyTestimoniesPanel');
   await loadCommunityEntries('dailyTestimonies', 'dailyTestimonyList', 'dailyTestimonyStatus', 'තවම සාක්ෂි පළ කර නැත.');
 });

 document.getElementById('backToOtherMenuBtn')?.addEventListener('click', returnToOtherMenu);
 document.getElementById('backFromPrayerRequestsBtn')?.addEventListener('click', returnToOtherMenu);
 document.getElementById('backFromDailyTestimoniesBtn')?.addEventListener('click', returnToOtherMenu);

 document.getElementById('dailyDiscussionForm')?.addEventListener('submit', event => submitCommunityEntry(event, {
   collection:'dailyDiscussions', formId:'dailyDiscussionForm', nameId:'discussionDisplayName',
   textId:'discussionText', submitId:'submitDailyDiscussionBtn', statusId:'dailyDiscussionStatus',
   listId:'dailyDiscussionList', maxLength:600, emptyMessage:'තවම අදහස් පළ කර නැත.'
 }));
 document.getElementById('prayerRequestForm')?.addEventListener('submit', event => submitCommunityEntry(event, {
   collection:'prayerRequests', formId:'prayerRequestForm', nameId:'prayerRequestName',
   textId:'prayerRequestText', submitId:'submitPrayerRequestBtn', statusId:'prayerRequestStatus',
   listId:'prayerRequestList', maxLength:600, emptyMessage:'තවම යාච්ඤා ඉල්ලීම් පළ කර නැත.'
 }));
 document.getElementById('dailyTestimonyForm')?.addEventListener('submit', event => submitCommunityEntry(event, {
   collection:'dailyTestimonies', formId:'dailyTestimonyForm', nameId:'dailyTestimonyName',
   textId:'dailyTestimonyText', submitId:'submitDailyTestimonyBtn', statusId:'dailyTestimonyStatus',
   listId:'dailyTestimonyList', maxLength:800, emptyMessage:'තවම සාක්ෂි පළ කර නැත.'
 }));

 // Load only the current user's own suggestions and allow them to remove them.
 async function loadMyAppFeedback() {
   const list = document.getElementById('myAppFeedbackList');
   if (!list) return;
   list.replaceChildren();
   const loading = document.createElement('p');
   loading.textContent = 'ඔබගේ යෝජනා ලබාගනිමින්...';
   loading.style.cssText = 'margin:0;color:#687c70;font-size:.82rem;';
   list.appendChild(loading);
   try {
     const user = await connectFirebase();
     const ownQuery = query(collection(db, 'appFeedbackSuggestions'), where('uid', '==', user.uid), limit(30));
     const snapshot = await getDocs(ownQuery);
     list.replaceChildren();
     if (snapshot.empty) {
       const empty = document.createElement('p');
       empty.textContent = 'ඔබ තවම යෝජනා කිසිවක් එවා නැත.';
       empty.style.cssText = 'margin:0;color:#687c70;font-size:.82rem;';
       list.appendChild(empty);
       return;
     }
     const entries = snapshot.docs.slice().sort((x, y) =>
       (y.data().createdAt?.toMillis?.() || 0) - (x.data().createdAt?.toMillis?.() || 0));
     entries.forEach(docSnap => {
       const data = docSnap.data() || {};
       const card = document.createElement('article');
       card.style.cssText = 'background:#fff;border:1px solid #d9e2dc;border-radius:10px;padding:11px;color:#20382e;';
       const date = document.createElement('small');
       const createdAt = data.createdAt?.toDate ? data.createdAt.toDate() : null;
       date.textContent = createdAt ? createdAt.toLocaleString('si-LK', { dateStyle:'medium', timeStyle:'short' }) : 'අලුතින් පළ කරන ලදී';
       date.style.cssText = 'display:block;color:#687c70;font-size:.73rem;margin-bottom:6px;';
       const body = document.createElement('p');
       body.textContent = String(data.text || '');
       body.style.cssText = 'margin:0;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6;font-size:.88rem;';
       const deleteButton = document.createElement('button');
       deleteButton.type = 'button';
       deleteButton.textContent = 'මගේ යෝජනාව මකන්න';
       deleteButton.style.cssText = 'margin-top:9px;border:0;border-radius:8px;padding:8px 12px;background:#8b3028;color:#fff;font:inherit;font-size:.8rem;font-weight:700;cursor:pointer;';
       deleteButton.addEventListener('click', async () => {
         if (!confirm('මෙම යෝජනාව ස්ථිරවම මකා දමන්නද?')) return;
         deleteButton.disabled = true;
         deleteButton.textContent = 'මකාදමමින්...';
         try {
           await deleteDoc(doc(db, 'appFeedbackSuggestions', docSnap.id));
           card.remove();
           if (!list.children.length) {
             const empty = document.createElement('p');
             empty.textContent = 'ඔබ තවම යෝජනා කිසිවක් එවා නැත.';
             empty.style.cssText = 'margin:0;color:#687c70;font-size:.82rem;';
             list.appendChild(empty);
           }
         } catch (error) {
           console.error('Could not delete app feedback:', error);
           deleteButton.disabled = false;
           deleteButton.textContent = 'මගේ යෝජනාව මකන්න';
           const message = document.createElement('p');
           message.textContent = 'මකා දැමීමට නොහැක. Firebase Rules පරීක්ෂා කරන්න.';
           message.style.cssText = 'margin:7px 0 0;color:#a12d25;font-size:.8rem;';
           card.appendChild(message);
         }
       });
       card.append(date, body, deleteButton);
       list.appendChild(card);
     });
   } catch (error) {
     console.error('Could not load own app feedback:', error);
     list.replaceChildren();
     const message = document.createElement('p');
     message.textContent = 'ඔබගේ යෝජනා ලබාගත නොහැක. Firebase Rules පරීක්ෂා කරන්න.';
     message.style.cssText = 'margin:0;color:#a12d25;font-size:.82rem;';
     list.appendChild(message);
   }
 }

 // Private app feedback: suggestions are saved for the app administrator, not shown publicly.
 document.getElementById('appFeedbackForm')?.addEventListener('submit', async event => {
   event.preventDefault();
   const nameInput = document.getElementById('appFeedbackName');
   const textInput = document.getElementById('appFeedbackText');
   const button = document.getElementById('submitAppFeedbackBtn');
   const status = document.getElementById('appFeedbackStatus');
   const suggestion = String(textInput?.value || '').trim();
   if (!suggestion) {
     if (status) status.textContent = 'කරුණාකර ඔබගේ අදහස හෝ යෝජනාව ලියන්න.';
     textInput?.focus();
     return;
   }
   if (button) button.disabled = true;
   if (status) status.textContent = 'යෝජනාව යවමින්...';
   try {
     const user = await connectFirebase();
     await addDoc(collection(db, 'appFeedbackSuggestions'), {
       uid: user.uid,
       displayName: String(nameInput?.value || '').trim().slice(0, 40),
       text: suggestion.slice(0, 1000),
       createdAt: serverTimestamp()
     });
     if (nameInput) nameInput.value = '';
     if (textInput) textInput.value = '';
     if (status) status.textContent = 'ඔබගේ යෝජනාව සාර්ථකව ලැබුණා. බොහොම ස්තුතියි! ❤️';
     await loadMyAppFeedback();
   } catch (error) {
     console.error('Could not submit app feedback:', error);
     if (status) status.textContent = 'යෝජනාව යැවීමට නොහැක (' + (error?.code || 'unknown') + '). Firebase Rules පරීක්ෂා කරන්න.';
   } finally {
     if (button) button.disabled = false;
   }
 });

 document.getElementById('refreshDailyDiscussionsBtn')?.addEventListener('click', () =>
   loadCommunityEntries('dailyDiscussions', 'dailyDiscussionList', 'dailyDiscussionStatus', 'තවම අදහස් පළ කර නැත.'));
 document.getElementById('refreshPrayerRequestsBtn')?.addEventListener('click', () =>
   loadCommunityEntries('prayerRequests', 'prayerRequestList', 'prayerRequestStatus', 'තවම යාච්ඤා ඉල්ලීම් පළ කර නැත.'));
 document.getElementById('refreshDailyTestimoniesBtn')?.addEventListener('click', () =>
   loadCommunityEntries('dailyTestimonies', 'dailyTestimonyList', 'dailyTestimonyStatus', 'තවම සාක්ෂි පළ කර නැත.'));

 otherToggleButton?.addEventListener('click', () => {
   const isOpen = otherModalElement && !otherModalElement.hidden && otherModalElement.style.display === 'flex';
   setOtherMenuOpen(!isOpen);
 });
 closeOtherModalButton?.addEventListener('click', () => setOtherMenuOpen(false));
 otherModalElement?.addEventListener('click', event => {
   if (event.target === otherModalElement) setOtherMenuOpen(false);
 });


// Reading streak: one manual completion per local calendar day.
const READING_STREAK_KEY = 'dailyWordReadingDates';

function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function shiftLocalDate(date, offset) {
  const shifted = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  shifted.setDate(shifted.getDate() + offset);
  return shifted;
}

function getReadingDates() {
  try {
    const dates = JSON.parse(localStorage.getItem(READING_STREAK_KEY) || '[]');
    if (!Array.isArray(dates)) return [];
    // November 2026 was intentionally cleared from this user's personal streak history.
    const cleaned = [...new Set(dates.filter(value =>
      /^\d{4}-\d{2}-\d{2}$/.test(value) && !value.startsWith('2026-11-')
    ))].sort();
    if (cleaned.length !== dates.length) {
      localStorage.setItem(READING_STREAK_KEY, JSON.stringify(cleaned));
    }
    return cleaned;
  } catch {
    return [];
  }
}

function calculateReadingStreaks(dates) {
  const dateSet = new Set(dates);
  const todayKey = getLocalDateKey(new Date());
  const yesterdayKey = getLocalDateKey(shiftLocalDate(new Date(), -1));
  let current = 0;
  let cursor = dateSet.has(todayKey)
    ? new Date()
    : dateSet.has(yesterdayKey) ? shiftLocalDate(new Date(), -1) : null;

  while (cursor && dateSet.has(getLocalDateKey(cursor))) {
    current += 1;
    cursor = shiftLocalDate(cursor, -1);
  }

  let best = 0;
  let run = 0;
  let previous = null;
  dates.forEach(key => {
    const date = new Date(key + 'T12:00:00');
    const gap = previous ? Math.round((date - previous) / 86400000) : null;
    run = gap === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = date;
  });

  return { current, best, todayKey, dateSet };
}

function placeReadingStreakAfterMeaning() {
  const meaningSection = document.getElementById('meaningSi')?.closest('section');
  const streakSection = document.getElementById('readingStreakSection');
  if (meaningSection && streakSection && meaningSection.nextElementSibling !== streakSection) {
    meaningSection.insertAdjacentElement('afterend', streakSection);
  }
}

placeReadingStreakAfterMeaning();

let selectedReadingStreakMonth = (() => {
  const today = new Date();
  return today.getFullYear() === 2027 && today.getMonth() >= 0 && today.getMonth() <= 11
    ? `2027-${String(today.getMonth()).padStart(2, '0')}`
    : '2026-11';
})();

function renderReadingStreak() {
  const currentEl = document.getElementById('currentReadingStreak');
  const bestEl = document.getElementById('bestReadingStreak');
  const weekEl = document.getElementById('readingStreakWeek');
  const button = document.getElementById('markVerseReadBtn');
  const status = document.getElementById('readingStreakStatus');
  if (!currentEl || !weekEl || !button || !status) return;

  const { current, best, todayKey, dateSet } = calculateReadingStreaks(getReadingDates());
  // Show the total number of uniquely marked reading days, not only consecutive days.
  currentEl.textContent = String(dateSet.size);

  // A small, chart-like monthly tracker with progress and compact day tiles.
  weekEl.innerHTML = '';
  weekEl.style.cssText = 'display:block;margin:10px 0 14px;padding:11px 12px 10px;background:#f3f7f3;border:1px solid #e0e9e1;border-radius:14px;';
  const monthOptions = [
    { key: '2026-11', year: 2026, month: 11, si: 'දෙසැම්බර්', en: 'December' },
    { key: '2027-00', year: 2027, month: 0, si: 'ජනවාරි', en: 'January' },
    { key: '2027-01', year: 2027, month: 1, si: 'පෙබරවාරි', en: 'February' },
    { key: '2027-02', year: 2027, month: 2, si: 'මාර්තු', en: 'March' },
    { key: '2027-03', year: 2027, month: 3, si: 'අප්‍රේල්', en: 'April' },
    { key: '2027-04', year: 2027, month: 4, si: 'මැයි', en: 'May' },
    { key: '2027-05', year: 2027, month: 5, si: 'ජූනි', en: 'June' },
    { key: '2027-06', year: 2027, month: 6, si: 'ජූලි', en: 'July' },
    { key: '2027-07', year: 2027, month: 7, si: 'අගෝස්තු', en: 'August' },
    { key: '2027-08', year: 2027, month: 8, si: 'සැප්තැම්බර්', en: 'September' },
    { key: '2027-09', year: 2027, month: 9, si: 'ඔක්තෝබර්', en: 'October' },
    { key: '2027-10', year: 2027, month: 10, si: 'නොවැම්බර්', en: 'November' },
    { key: '2027-11', year: 2027, month: 11, si: 'දෙසැම්බර්', en: 'December' }
  ];
  const selectedMonth = monthOptions.find(item => item.key === selectedReadingStreakMonth) || monthOptions[0];
  const year = selectedMonth.year;
  const month = selectedMonth.month;
  const monthDates = Array.from({ length: new Date(year, month + 1, 0).getDate() }, (_, i) => new Date(year, month, i + 1));
  const completedThisMonth = monthDates.filter(date => dateSet.has(getLocalDateKey(date))).length;
  const monthHeading = document.createElement('div');
  monthHeading.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:7px;';
  const monthSelect = document.createElement('select');
  monthSelect.setAttribute('aria-label', 'කියවීම් මාසය තෝරන්න');
  monthSelect.style.cssText = 'font-size:.82rem;font-weight:750;color:#1d3b2b;background:#fff;border:1px solid #d5e1d7;border-radius:9px;padding:5px 8px;max-width:62%;';
  monthOptions.forEach(item => {
    const option = document.createElement('option');
    option.value = item.key;
    option.textContent = `${item.si} · ${item.en} ${item.year}`;
    option.selected = item.key === selectedMonth.key;
    monthSelect.appendChild(option);
  });
  monthSelect.addEventListener('change', () => {
    selectedReadingStreakMonth = monthSelect.value;
    renderReadingStreak();
  });
  const monthCount = document.createElement('span');
  monthCount.textContent = `${completedThisMonth} / ${monthDates.length} දින`;
  monthCount.style.cssText = 'font-size:.72rem;font-weight:750;color:#1d3b2b;background:#e2ece4;border-radius:20px;padding:3px 8px;white-space:nowrap;';
  monthHeading.append(monthSelect, monthCount);
  weekEl.appendChild(monthHeading);

  const progressTrack = document.createElement('div');
  progressTrack.style.cssText = 'height:5px;background:#e1e9e2;border-radius:8px;overflow:hidden;margin-bottom:9px;';
  const progressFill = document.createElement('div');
  progressFill.style.cssText = `height:100%;width:${Math.round(completedThisMonth / monthDates.length * 100)}%;background:linear-gradient(90deg,#1d3b2b,#6c9b76);border-radius:8px;transition:width .25s ease;`;
  progressTrack.appendChild(progressFill);
  weekEl.appendChild(progressTrack);

  const calendar = document.createElement('div');
  calendar.style.cssText = 'display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;';
  ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(name => {
    const heading = document.createElement('div');
    heading.textContent = name;
    heading.style.cssText = 'text-align:center;font-size:.59rem;color:#819087;padding:1px 0 3px;font-weight:800;';
    calendar.appendChild(heading);
  });
  const firstWeekday = new Date(year, month, 1).getDay();
  for (let blank = 0; blank < firstWeekday; blank++) {
    const spacer = document.createElement('div');
    spacer.style.cssText = 'height:24px;';
    calendar.appendChild(spacer);
  }
  monthDates.forEach(date => {
    const key = getLocalDateKey(date);
    const done = dateSet.has(key);
    const isToday = key === todayKey;
    const cell = document.createElement('div');
    cell.textContent = String(date.getDate());
    cell.setAttribute('aria-label', `${date.getDate()} ${isToday ? 'අද' : ''} ${done ? 'කියවා ඇත' : 'තවම කියවා නැත'}`.trim());
    cell.style.cssText = `height:26px;display:flex;align-items:center;justify-content:center;border-radius:8px;font-size:.67rem;font-weight:${isToday ? '900' : done ? '750' : '500'};background:${isToday ? 'linear-gradient(145deg,#d7ad59,#b88732)' : done ? '#1d3b2b' : '#eaf0eb'};color:${isToday || done ? '#ffffff' : document.body.getAttribute('data-theme') === 'dark' ? '#e5eee8' : '#718078'};border:${isToday ? '2px solid #8b6428' : '1px solid transparent'};box-shadow:${isToday ? '0 0 0 2px rgba(195,154,84,.22),0 2px 5px rgba(70,52,20,.18)' : 'none'};box-sizing:border-box;`;
    calendar.appendChild(cell);
  });
  weekEl.appendChild(calendar);

  const completedToday = dateSet.has(todayKey);
  button.disabled = completedToday;
  button.textContent = completedToday ? '✓ අද කියවීම සම්පූර්ණයි' : '✓ අද දවසේ පදය කියෙව්වා';
  button.style.opacity = completedToday ? '0.75' : '1';
  status.textContent = completedToday
    ? 'අද දවසේ කියවීම සටහන් කර ඇත. හෙටත් නැවත කියවමු!'
    : 'අද පදය කියවා අවසන් වූ පසු බොත්තම ඔබන්න.';
}

// Keep local history for instant/offline display; Firestore restores and syncs it across devices.
function writeReadingDatesLocally(dates) {
  try {
    localStorage.setItem(READING_STREAK_KEY, JSON.stringify(dates));
  } catch (error) {
    console.warn('Could not save reading streak locally:', error);
  }
}

const READING_STREAK_RECOVERY_KEY = 'dailyWordReadingStreakRecoveryHash';

function normalizeReadingRecoveryCode(value) {
  return String(value || '').toUpperCase().replace(/[^A-F0-9]/g, '');
}

async function hashReadingRecoveryCode(code) {
  if (!crypto?.subtle) throw new Error('මෙම browser එකේ ආරක්ෂිත Recovery පහසුකම සහාය නොදක්වයි.');
  const bytes = new TextEncoder().encode(normalizeReadingRecoveryCode(code));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(value => value.toString(16).padStart(2, '0')).join('');
}

function makeReadingRecoveryCode() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const hex = [...bytes].map(value => value.toString(16).padStart(2, '0')).join('').toUpperCase();
  return hex.match(/.{1,8}/g).join('-');
}

async function saveReadingDatesToCloud(dates) {
  const user = await connectFirebase();
  const recoveryHash = localStorage.getItem(READING_STREAK_RECOVERY_KEY);
  if (recoveryHash) {
    const recoveryRef = doc(db, 'readingStreakRecovery', recoveryHash);
    await setDoc(recoveryRef, { dates, schemaVersion: 2, updatedAt: serverTimestamp() }, { merge: true });
  } else {
    const streakRef = doc(db, 'users', user.uid, 'readingStreak', 'main');
    await setDoc(streakRef, { dates, schemaVersion: 1, updatedAt: serverTimestamp() }, { merge: true });
  }
}

async function syncReadingStreakFromCloud() {
  const status = document.getElementById('readingStreakStatus');
  try {
    const user = await connectFirebase();
    const localDates = getReadingDates();
    const recoveryHash = localStorage.getItem(READING_STREAK_RECOVERY_KEY);
    let snapshot;
    if (recoveryHash) {
      snapshot = await getDoc(doc(db, 'readingStreakRecovery', recoveryHash));
    } else {
      snapshot = await getDoc(doc(db, 'users', user.uid, 'readingStreak', 'main'));
    }
    const rawCloudDates = snapshot.exists() && Array.isArray(snapshot.data().dates)
      ? snapshot.data().dates.filter(value => /^\d{4}-\d{2}-\d{2}$/.test(value))
      : [];
    // Remove the user's November 2026 entries from both local and cloud history before merging.
    const cloudDates = rawCloudDates.filter(value => !value.startsWith('2026-11-'));
    const cleanLocalDates = localDates.filter(value => !value.startsWith('2026-11-'));
    const mergedDates = [...new Set([...cloudDates, ...cleanLocalDates])].sort();
    writeReadingDatesLocally(mergedDates);
    if (!snapshot.exists() || mergedDates.length !== rawCloudDates.length ||
        mergedDates.some((value, index) => value !== rawCloudDates[index])) {
      await saveReadingDatesToCloud(mergedDates);
    }
    renderReadingStreak();
    if (status) status.textContent = recoveryHash
      ? 'Recovery Code සමඟ Reading History Cloud එකට Sync කර ඇත.'
      : 'Reading History Cloud එකට Sync කර ඇත. Cache මැකුණත් දත්ත ලබාගැනීමට Recovery Code එකක් සාදා සුරකින්න.';
  } catch (error) {
    console.error('Reading streak cloud sync failed:', error);
    renderReadingStreak();
    if (status) status.textContent = 'Cloud Sync තාවකාලිකව අසාර්ථකයි. Internet සහ Firebase Rules පරීක්ෂා කරන්න.';
  }
}

async function createReadingStreakRecovery() {
  const status = document.getElementById('readingStreakStatus');
  const resultBox = document.getElementById('readingStreakRecoveryResult');
  const codeOutput = document.getElementById('readingStreakRecoveryCode');
  const createButton = document.getElementById('createReadingStreakRecoveryBtn');

  if (createButton) {
    createButton.disabled = true;
    createButton.textContent = 'Recovery Code සකස් කරමින්...';
  }
  if (status) status.textContent = 'Recovery Code එක සකස් කරමින් පවතී...';

  let code = '';
  try {
    // Generate and display the code immediately, before network operations.
    code = makeReadingRecoveryCode();
    if (codeOutput) codeOutput.value = code;
    if (resultBox) resultBox.hidden = false;
    if (status) status.textContent = 'Code එක සෑදුවා. දැන් Firebase Cloud එකට සුරක්ෂිත කරමින් පවතී...';

    const recoveryHash = await hashReadingRecoveryCode(code);
    const user = await connectFirebase();
    const oldSnapshot = await getDoc(doc(db, 'users', user.uid, 'readingStreak', 'main'));
    const oldDates = oldSnapshot.exists() && Array.isArray(oldSnapshot.data().dates)
      ? oldSnapshot.data().dates.filter(value => /^\d{4}-\d{2}-\d{2}$/.test(value))
      : [];
    const existingRecoveryHash = localStorage.getItem(READING_STREAK_RECOVERY_KEY);
    let previouslyLinkedDates = [];
    if (existingRecoveryHash) {
      const previousSnapshot = await getDoc(doc(db, 'readingStreakRecovery', existingRecoveryHash));
      if (previousSnapshot.exists() && Array.isArray(previousSnapshot.data().dates)) {
        previouslyLinkedDates = previousSnapshot.data().dates
          .filter(value => /^\d{4}-\d{2}-\d{2}$/.test(value));
      }
    }
    const dates = [...new Set([...oldDates, ...previouslyLinkedDates, ...getReadingDates()])].sort();

    await setDoc(doc(db, 'readingStreakRecovery', recoveryHash), {
      dates,
      schemaVersion: 2,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    localStorage.setItem(READING_STREAK_RECOVERY_KEY, recoveryHash);
    writeReadingDatesLocally(dates);
    if (createButton) {
      createButton.textContent = 'Recovery Code සුරක්ෂිතයි ✓';
    }
    renderReadingStreak();
    if (status) status.textContent = 'Recovery Code එක Firebase Cloud එකේ සාර්ථකව සුරක්ෂිත කළා. දැන් එය Copy කර ආරක්ෂිතව තබාගන්න.';
  } catch (error) {
    console.error('Could not create Reading Streak recovery code:', error);
    if (status) {
      status.textContent = code
        ? 'Code එක පෙන්වා ඇත, නමුත් Firebase Cloud එකට සුරැකීම අසාර්ථකයි: ' + (error?.code || error?.message || 'නොදන්නා දෝෂයක්') + '. Save තහවුරු වන තුරු Code එක backup එකක් ලෙස භාවිතා නොකරන්න.'
        : 'Recovery Code සෑදිය නොහැක: ' + (error?.message || 'නොදන්නා දෝෂයක්');
    }
  } finally {
    if (createButton) createButton.disabled = false;
  }
}

async function restoreReadingStreakWithRecoveryCode() {
  const input = document.getElementById('readingStreakRecoveryInput');
  const status = document.getElementById('readingStreakStatus');
  const button = document.getElementById('restoreReadingStreakBtn');
  const code = normalizeReadingRecoveryCode(input?.value);
  if (code.length !== 32) {
    if (status) status.textContent = 'කරුණාකර නිවැරදි අකුරු 32ක Recovery Code එක ඇතුළත් කරන්න.';
    input?.focus();
    return;
  }
  if (button) button.disabled = true;
  try {
    await connectFirebase();
    const recoveryHash = await hashReadingRecoveryCode(code);
    const recoveryRef = doc(db, 'readingStreakRecovery', recoveryHash);
    const snapshot = await getDoc(recoveryRef);
    if (!snapshot.exists()) throw new Error('මෙම Recovery Code එකට අදාළ Reading Streak එක හමු නොවීය.');
    const cloudDates = Array.isArray(snapshot.data().dates)
      ? snapshot.data().dates.filter(value => /^\d{4}-\d{2}-\d{2}$/.test(value))
      : [];
    const mergedDates = [...new Set([...cloudDates, ...getReadingDates()])].sort();
    localStorage.setItem(READING_STREAK_RECOVERY_KEY, recoveryHash);
    writeReadingDatesLocally(mergedDates);
    await setDoc(recoveryRef, { dates: mergedDates, schemaVersion: 2, updatedAt: serverTimestamp() }, { merge: true });
    renderReadingStreak();
    if (input) input.value = '';
    if (status) status.textContent = 'ඔබගේ පැරණි Reading Streak එක සාර්ථකව නැවත ලබාගත්තා!';
  } catch (error) {
    console.error('Could not restore Reading Streak:', error);
    if (status) status.textContent = error?.message || 'Streak එක ලබාගත නොහැක. Internet සහ Firebase Rules පරීක්ෂා කරන්න.';
  } finally {
    if (button) button.disabled = false;
  }
}

document.getElementById('markVerseReadBtn')?.addEventListener('click', async () => {
  const button = document.getElementById('markVerseReadBtn');
  const status = document.getElementById('readingStreakStatus');
  const dates = getReadingDates();
  const todayKey = getLocalDateKey(new Date());

  if (!dates.includes(todayKey)) {
    dates.push(todayKey);
    dates.sort();
    writeReadingDatesLocally(dates);
  }

  renderReadingStreak();
  if (button) button.disabled = true;

  // Show an immediate response; do not leave the old Recovery Code sync message visible.
  if (status) status.textContent = 'සභාවේ කියවීම් වාර්තාවට අද දත්ත යවමින්...';

  let churchRecorded = false;
  let churchAlreadyRecorded = false;
  let churchError = null;
  let personalSaved = false;

  try {
    churchRecorded = await recordChurchDailyReading();
    churchAlreadyRecorded = !churchRecorded;
  } catch (error) {
    churchError = error;
    console.error('Could not record church reading:', error);
  }

  if (churchRecorded && status) {
    status.textContent = 'සභාවේ සමස්ත කියවීම් වාර්තාවට අද කියවීම එක් කළා. පුද්ගලික Streak එකත් Sync කරමින්...';
  } else if (churchAlreadyRecorded && status) {
    status.textContent = 'අද කියවීම සභාවේ වාර්තාවේ දැනටමත් තිබේ. පුද්ගලික Streak එකත් Sync කරමින්...';
  }

  try {
    await saveReadingDatesToCloud(dates);
    personalSaved = true;
  } catch (error) {
    console.error('Could not save reading streak to Firebase:', error);
  }

  if (status) {
    if (churchError) {
      status.textContent = personalSaved
        ? 'පුද්ගලික Streak එක Sync කළා. සභාවේ වාර්තාව Save වුණේ නැහැ. Firestore Rules පරීක්ෂා කරන්න.'
        : 'සභාවේ වාර්තාව සහ පුද්ගලික Streak Cloud Sync දෙකම අසාර්ථකයි. Internet / Firestore Rules පරීක්ෂා කරන්න.';
    } else if (churchRecorded) {
      status.textContent = personalSaved
        ? 'අද කියවීම ඔබගේ Streak එකටත් සභාවේ සමස්ත වාර්තාවටත් සාර්ථකව සුරක්ෂිත කළා.'
        : 'සභාවේ සමස්ත කියවීම් වාර්තාව Save කළා. නමුත් පුද්ගලික Streak Cloud Sync අසාර්ථකයි.';
    } else {
      status.textContent = personalSaved
        ? 'අද කියවීම දැනටමත් සභාවේ වාර්තාවට එක් කර ඇත. පුද්ගලික Streak එකත් Sync කළා.'
        : 'සභාවේ වාර්තාවේ අද කියවීම දැනටමත් ඇත. නමුත් පුද්ගලික Streak Cloud Sync අසාර්ථකයි.';
    }
  }

  if (button) button.disabled = false;
});

window.createReadingStreakRecovery = createReadingStreakRecovery;
document.getElementById('createReadingStreakRecoveryBtn')?.addEventListener('click', createReadingStreakRecovery);
document.getElementById('restoreReadingStreakBtn')?.addEventListener('click', restoreReadingStreakWithRecoveryCode);
document.getElementById('copyReadingStreakRecoveryBtn')?.addEventListener('click', async () => {
  const code = document.getElementById('readingStreakRecoveryCode')?.value || '';
  const status = document.getElementById('readingStreakStatus');
  try {
    await navigator.clipboard.writeText(code);
    if (status) status.textContent = 'Recovery Code එක Copy කළා. එය ආරක්ෂිත තැනක සුරකින්න.';
  } catch {
    if (status) status.textContent = 'Copy කළ නොහැක. Code එක අතින් Copy කර සුරකින්න.';
  }
});

renderReadingStreak();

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
  const shareText = `Daily Word – ${targetVerse.ref}\n\n${targetVerse.si}\n\n${targetVerse.en}`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: 'Daily Word',
        text: shareText
      });
    } catch {
      console.log('Share cancelled');
    }
  } else {
    try {
      await navigator.clipboard.writeText(shareText);
      toast('පදය copy කරන ලදී · Copied to clipboard');
    } catch {
      toast('Share කළ නොහැක');
    }
  }
});

const reflectionBox = document.getElementById('reflection');
const saveReflectionButton = document.getElementById('saveReflection');

let currentUser = null;
let firebaseConnectPromise = null;

async function connectFirebase() {
  if (firebaseConnectPromise) return firebaseConnectPromise;

  firebaseConnectPromise = (async () => {
    // Wait until Firebase restores the previously signed-in anonymous user.
    // Without this, a mobile PWA reload can create a second anonymous UID
    // before the persisted session has finished loading.
    if (typeof auth.authStateReady === 'function') {
      await auth.authStateReady();
    }

    if (auth.currentUser) {
      currentUser = auth.currentUser;
      return currentUser;
    }

    if (currentUser) return currentUser;

    const result = await signInAnonymously(auth);
    currentUser = result.user;
    return currentUser;
  })().finally(() => {
    firebaseConnectPromise = null;
  });

  return firebaseConnectPromise;
}


// Members can request approval for a missed reading date.
async function submitReadingStreakRequest() {
  const fromInput = document.getElementById('readingStreakMissedDateFrom');
  const toInput = document.getElementById('readingStreakMissedDateTo');
  const status = document.getElementById('readingStreakRequestStatus');
  const button = document.getElementById('submitReadingStreakRequestBtn');
  const dateFrom = fromInput?.value || '';
  const dateTo = toInput?.value || '';
  if (status) status.textContent = 'ඉල්ලීම පරීක්ෂා කරමින්...';
  const todayKey = getLocalDateKey(new Date());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateFrom) || !/^\d{4}-\d{2}-\d{2}$/.test(dateTo) || dateFrom > dateTo || dateTo > todayKey) {
    if (status) status.textContent = 'කරුණාකර නිවැරදි ආරම්භක සහ අවසන් දිනයන් තෝරන්න. අනාගත දිනයක් තෝරාගත නොහැක.';
    return;
  }
  const start = new Date(dateFrom + 'T12:00:00');
  const end = new Date(dateTo + 'T12:00:00');
  const dayCount = Math.round((end - start) / 86400000) + 1;
  if (dayCount > 31) {
    if (status) status.textContent = 'එක් ඉල්ලීමකින් උපරිම දින 31ක් පමණක් තෝරාගත හැක.';
    return;
  }
  const requestedDates = [];
  for (let i = 0; i < dayCount; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    requestedDates.push(getLocalDateKey(d));
  }
  const existingDates = getReadingDates();
  const missingDates = requestedDates.filter(date => !existingDates.includes(date));
  if (!missingDates.length) {
    if (status) status.textContent = 'තෝරාගත් සියලු දිනයන් දැනටමත් Reading Streak එකේ සටහන් වී ඇත.';
    return;
  }
  if (button) button.disabled = true;
  try {
    const user = await connectFirebase();
    const requestId = user.uid + '_' + dateFrom + '_' + dateTo;
    const requestRef = doc(db, 'readingStreakRequests', requestId);
    const oldRequest = await getDoc(requestRef);
    if (oldRequest.exists()) {
      const state = oldRequest.data().status;
      if (status) status.textContent = state === 'approved'
        ? 'මෙම දිනයන් සඳහා ඉල්ලීම දැනටමත් අනුමත කර ඇත. App එක නැවත විවෘත කර Streak එක Sync කරන්න.'
        : state === 'pending' ? 'මෙම දිනයන් සඳහා ඉල්ලීමක් දැනටමත් යවා ඇත.'
        : 'මෙම දිනයන් සඳහා පෙර ඉල්ලීමක් තිබේ. Admin සමඟ සම්බන්ධ වන්න.';
      return;
    }
    await setDoc(requestRef, {
      uid: user.uid,
      dateFrom,
      dateTo,
      recoveryHash: localStorage.getItem(READING_STREAK_RECOVERY_KEY) || '',
      status: 'pending',
      createdAt: serverTimestamp()
    });
    if (status) status.textContent = 'ඔබගේ ' + missingDates.length + ' දින සඳහා ඉල්ලීම Admin වෙත යවා ඇත. අනුමත වූ පසු App එක නැවත විවෘත කරන්න.';
    if (fromInput) fromInput.value = '';
    if (toInput) toInput.value = '';
  } catch (error) {
    console.error('Reading streak request failed:', error);
    if (status) status.textContent = 'ඉල්ලීම යැවිය නොහැක. Internet සහ Firestore Rules පරීක්ෂා කරන්න.';
  } finally {
    if (button) button.disabled = false;
  }
}

window.submitReadingStreakRequest = submitReadingStreakRequest;

async function loadAdminReadingStreakRequests() {
  const list = document.getElementById('adminReadingStreakRequestsList');
  const status = document.getElementById('adminReadingStreakRequestsStatus');
  if (!list) return;
  if (!auth.currentUser || auth.currentUser.isAnonymous || !ADMIN_EMAILS.includes((auth.currentUser.email || '').toLowerCase())) return;
  if (status) status.textContent = 'ඉල්ලීම් ලබාගනිමින්...';
  try {
    const snap = await getDocs(query(collection(db, 'readingStreakRequests'), orderBy('createdAt', 'desc'), limit(100)));
    const pending = snap.docs.filter(item => item.data().status === 'pending');
    list.innerHTML = '';
    if (!pending.length) {
      list.textContent = 'දැනට අනුමැතිය බලාපොරොත්තු වන ඉල්ලීම් නැත.';
    }
    pending.forEach(item => {
      const data = item.data();
      const card = document.createElement('div');
      card.style.cssText = 'padding:11px;margin:8px 0;border:1px solid #d9e2dc;border-radius:11px;background:#fff;';
      const title = document.createElement('div');
      title.style.cssText = 'font-weight:750;color:#20382e;';
      title.textContent = 'කියවූ දිනයන්: ' + (data.dateFrom || data.dateKey) + (data.dateTo && data.dateTo !== data.dateFrom ? ' සිට ' + data.dateTo : '');
      const detail = document.createElement('div');
      detail.style.cssText = 'font-size:.74rem;color:#687c70;margin:4px 0 9px;';
      detail.textContent = 'සාමාජික යොමු අංකය: ' + String(data.uid || '').slice(-8);
      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex;gap:8px;';
      const approve = document.createElement('button');
      approve.type = 'button'; approve.textContent = 'Approve';
      approve.style.cssText = 'flex:1;border:0;border-radius:8px;padding:9px;background:#1d6b43;color:#fff;font-weight:700;';
      approve.addEventListener('click', () => approveReadingStreakRequest(item.id, data, approve));
      const reject = document.createElement('button');
      reject.type = 'button'; reject.textContent = 'Reject';
      reject.style.cssText = 'flex:1;border:1px solid #c88b8b;border-radius:8px;padding:9px;background:#fff;color:#9b3434;font-weight:700;';
      reject.addEventListener('click', () => rejectReadingStreakRequest(item.id, reject));
      actions.append(approve, reject); card.append(title, detail, actions); list.append(card);
    });
    if (status) status.textContent = 'Pending ඉල්ලීම්: ' + pending.length;
  } catch (error) {
    console.error('Could not load streak requests:', error);
    if (status) status.textContent = 'ඉල්ලීම් ලබාගත නොහැක. Firestore Rules පරීක්ෂා කරන්න.';
  }
}

async function approveReadingStreakRequest(requestId, requestData, button) {
  if (!auth.currentUser || !ADMIN_EMAILS.includes((auth.currentUser.email || '').toLowerCase())) return;
  if (button) button.disabled = true;
  try {
    const targetRef = requestData.recoveryHash
      ? doc(db, 'readingStreakRecovery', requestData.recoveryHash)
      : doc(db, 'users', requestData.uid, 'readingStreak', 'main');
    const targetSnap = await getDoc(targetRef);
    const currentDates = targetSnap.exists() && Array.isArray(targetSnap.data().dates) ? targetSnap.data().dates : [];
    const startKey = requestData.dateFrom || requestData.dateKey;
    const endKey = requestData.dateTo || requestData.dateKey;
    const rangeDates = [];
    const startDate = new Date(startKey + 'T12:00:00');
    const endDate = new Date(endKey + 'T12:00:00');
    const dayCount = Math.round((endDate - startDate) / 86400000) + 1;
    if (!Number.isFinite(dayCount) || dayCount < 1 || dayCount > 31) throw new Error('Invalid requested date range');
    for (let i = 0; i < dayCount; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      rangeDates.push(getLocalDateKey(d));
    }
    const dates = [...new Set([...currentDates, ...rangeDates])].filter(value => /^\d{4}-\d{2}-\d{2}$/.test(value)).sort();
    await setDoc(targetRef, { dates, schemaVersion: requestData.recoveryHash ? 2 : 1, updatedAt: serverTimestamp() }, { merge: true });
    await updateDoc(doc(db, 'readingStreakRequests', requestId), { status: 'approved', reviewedAt: serverTimestamp(), reviewedBy: auth.currentUser.email || '' });
    toast('Reading Streak request approved');
    await loadAdminReadingStreakRequests();
  } catch (error) {
    console.error('Could not approve streak request:', error);
    toast('Approve failed. Check Firestore Rules.');
    if (button) button.disabled = false;
  }
}

async function rejectReadingStreakRequest(requestId, button) {
  if (!auth.currentUser || !ADMIN_EMAILS.includes((auth.currentUser.email || '').toLowerCase())) return;
  if (button) button.disabled = true;
  try {
    await updateDoc(doc(db, 'readingStreakRequests', requestId), { status: 'rejected', reviewedAt: serverTimestamp(), reviewedBy: auth.currentUser.email || '' });
    await loadAdminReadingStreakRequests();
  } catch (error) {
    console.error('Could not reject streak request:', error);
    toast('Reject failed. Check Firestore Rules.');
    if (button) button.disabled = false;
  }
}

document.getElementById('refreshReadingStreakRequestsBtn')?.addEventListener('click', loadAdminReadingStreakRequests);

// Restore existing cloud history and migrate this browser's previous local history.
connectFirebase()
  .then(async () => {
    await recordPwaInstallation();
    await syncReadingStreakFromCloud();

    // If today's personal reading was already marked before church claims
    // were enabled, retry the aggregate church record after Firebase is ready.
    const todayKey = getLocalDateKey(new Date());
    if (getReadingDates().includes(todayKey)) {
      try {
        await recordChurchDailyReading();
      } catch (error) {
        console.warn("Could not sync today's church reading claim:", error);
      }
    }
  })
  .catch(error => {
    console.error('Could not initialize Reading Streak cloud sync:', error);
    const status = document.getElementById('readingStreakStatus');
    if (status) status.textContent = 'Cloud Sync ආරම්භ කළ නොහැක. Firebase Anonymous Authentication පරීක්ෂා කරන්න.';
  });


let messagingInstancePromise = isSupported()
  .then(supported => supported ? getMessaging(firebaseApp) : null)
  .catch(error => {
    console.warn('Firebase Messaging is not supported:', error);
    return null;
  });

function withNotificationTimeout(promise, label, milliseconds = 25000) {
  let timeoutId;
  const timeout = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(label + ' කාලය ඉක්මවා ගියා. Internet connection සහ browser permissions පරීක්ෂා කරන්න.')), milliseconds);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timeoutId));
}

async function enableDailyNotifications() {
  const button = document.getElementById('enableNotificationsBtn');
  const status = document.getElementById('notificationStatus');
  const setStatus = message => { if (status) status.textContent = message; };

  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    setStatus('මෙම browser එකේ notifications සහාය නොදක්වයි.');
    return;
  }

  if (button) {
    button.disabled = true;
    button.textContent = 'Enabling...';
  }

  try {
    setStatus('1/5 · Notification අවසරය පරීක්ෂා කරමින්...');
    let permission = Notification.permission;
    if (permission !== 'granted') {
      permission = await withNotificationTimeout(Notification.requestPermission(), 'Notification අවසරය ලබාගැනීම', 20000);
    }
    if (permission !== 'granted') {
      throw new Error('Notifications අවසරය ලබා දී නැත. Chrome → Site settings → Notifications තුළ Allow කරන්න.');
    }

    setStatus('2/5 · Service Worker සූදානම් කරමින්...');
    const registration = await withNotificationTimeout(
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }),
      'Service Worker ලියාපදිංචි කිරීම'
    );
    const readyRegistration = await withNotificationTimeout(
      navigator.serviceWorker.ready,
      'Service Worker සක්‍රිය වීම'
    );
    const activeRegistration = readyRegistration || registration;
    if (!activeRegistration.active) {
      throw new Error('Service Worker එක තවම සක්‍රිය වී නැත. App එක නැවත විවෘත කර උත්සාහ කරන්න.');
    }

    setStatus('3/5 · Firebase notification token ලබාගනිමින්...');
    const messaging = await withNotificationTimeout(messagingInstancePromise, 'Firebase Messaging ආරම්භ කිරීම');
    if (!messaging) {
      throw new Error('මෙම browser එකේ Firebase notifications සහාය නොදක්වයි.');
    }
    const token = await withNotificationTimeout(getToken(messaging, {
      vapidKey: VAPID_PUBLIC_KEY,
      serviceWorkerRegistration: activeRegistration
    }), 'Firebase notification token ලබාගැනීම', 35000);

    if (!token) {
      throw new Error('Notification token එක ලබාගත නොහැකි විය. Chrome site settings පරීක්ෂා කරන්න.');
    }

    setStatus('4/5 · Firebase වෙත device එක ලියාපදිංචි කරමින්...');
    const user = await withNotificationTimeout(connectFirebase(), 'Firebase login');
    await withNotificationTimeout(setDoc(doc(db, 'notificationTokens', user.uid), {
      uid: user.uid,
      token,
      platform: 'web',
      deviceInfo: {
        userAgent: navigator.userAgent,
        platform: navigator.platform || 'unknown',
        standalone: window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
      },
      serviceWorkerScope: activeRegistration.scope,
      updatedAt: serverTimestamp()
    }, { merge: true }), 'Firebase token save කිරීම');

    setStatus('5/5 · සාර්ථකයි! දිනපතා දැනුම්දීම් මෙම device එකට සක්‍රියයි.');
    if (button) button.textContent = 'Notifications Enabled';

    attachForegroundNotificationListener(messaging);
  } catch (error) {
    console.error('Unable to enable notifications:', error);
    setStatus('සක්‍රිය කළ නොහැක: ' + (error?.message || 'නොදන්නා දෝෂයක්. නැවත උත්සාහ කරන්න.'));
    if (button) button.textContent = 'Enable Daily Notifications';
  } finally {
    if (button) button.disabled = false;
  }
}

document.getElementById('enableNotificationsBtn')?.addEventListener('click', enableDailyNotifications);


let foregroundNotificationListenerAttached = false;

function attachForegroundNotificationListener(messaging) {
  if (foregroundNotificationListenerAttached || !messaging) return;
  foregroundNotificationListenerAttached = true;
  onMessage(messaging, payload => {
    const title = payload.notification?.title || 'Daily Word';
    const body = payload.notification?.body || 'අද දවසේ බයිබල් පදය කියවන්න.';
    toast(title + ' — ' + body);
  });
}

async function restoreDailyNotificationStatus() {
  const button = document.getElementById('enableNotificationsBtn');
  const status = document.getElementById('notificationStatus');
  const setStatus = message => { if (status) status.textContent = message; };

  if (!('Notification' in window) || !('serviceWorker' in navigator)) return;

  if (Notification.permission !== 'granted') {
    if (button) button.textContent = 'Enable Daily Notifications';
    setStatus('දැනුම්දීම් ලබාගැනීමට ඉහත බොත්තම ඔබන්න.');
    return;
  }

  try {
    setStatus('දැනුම්දීම් තත්ත්වය පරීක්ෂා කරමින්...');
    const registration = await withNotificationTimeout(
      navigator.serviceWorker.ready,
      'Service Worker සූදානම් වීම'
    );
    if (!registration.active) throw new Error('Service Worker එක තවම සක්‍රිය නැත.');

    const messaging = await withNotificationTimeout(
      messagingInstancePromise,
      'Firebase Messaging ආරම්භ කිරීම'
    );
    if (!messaging) throw new Error('මෙම browser එකේ Firebase Messaging සහාය නොදක්වයි.');

    const token = await withNotificationTimeout(getToken(messaging, {
      vapidKey: VAPID_PUBLIC_KEY,
      serviceWorkerRegistration: registration
    }), 'දැනට ඇති notification token පරීක්ෂා කිරීම', 35000);

    if (!token) {
      if (button) button.textContent = 'Enable Daily Notifications';
      setStatus('Browser අවසරය තිබෙන නමුත් device token එක හමු නොවීය. නැවත Enable කරන්න.');
      return;
    }

    const user = await withNotificationTimeout(connectFirebase(), 'Firebase login');
    // FCM tokens can rotate between app launches. Always synchronize the
    // current browser token with Firestore during restore instead of treating
    // a changed token as a disabled notification setting.
    await withNotificationTimeout(setDoc(doc(db, 'notificationTokens', user.uid), {
      uid: user.uid,
      token,
      platform: 'web',
      deviceInfo: {
        userAgent: navigator.userAgent,
        platform: navigator.platform || 'unknown',
        standalone: window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
      },
      serviceWorkerScope: registration.scope,
      updatedAt: serverTimestamp()
    }, { merge: true }), 'Firebase notification registration යාවත්කාලීන කිරීම');

    if (new URLSearchParams(window.location.search).get('prepareNotificationTest') === '1') {
      await withNotificationTimeout(setDoc(doc(db, 'notificationTokens', user.uid), {
        testTarget: true,
        testTargetMarkedAt: serverTimestamp()
      }, { merge: true }), 'Test device එක සලකුණු කිරීම');
      setStatus('Test සඳහා මෙම phone එක තෝරාගෙන ඇත ✓ දැන් GitHub Actions වෙතින් Test only workflow එක ධාවනය කරන්න.');
    } else {
      setStatus('සක්‍රියයි ✓ මෙම device එක දිනපතා දැනුම්දීම් ලබාගැනීමට ලියාපදිංචි වී ඇත.');
    }
    if (button) button.textContent = 'Notifications Enabled';
    attachForegroundNotificationListener(messaging);
  } catch (error) {
    console.warn('Could not restore notification status:', error);
    if (button) button.textContent = 'Enable Daily Notifications';
    setStatus('දැනුම්දීම් තත්ත්වය පරීක්ෂා කළ නොහැක: ' + (error?.message || 'නැවත උත්සාහ කරන්න.'));
  }
}

restoreDailyNotificationStatus();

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

  reflectionBox.value =
    localStorage.getItem('dailyword-reflection-' + ref) || '';

  try {
    const snapshot = await getReflectionFromFirebase(ref);

    if (snapshot.exists()) {
      const data = snapshot.data();

      reflectionBox.value = data.reflection || '';

      localStorage.setItem(
        'dailyword-reflection-' + ref,
        reflectionBox.value
      );
    }
  } catch (error) {
    console.error('Could not load reflection:', error);
  }
}

async function saveDailyJournalEntry(verseRef, value) {
  const user = await connectFirebase();
  const dateKey = getLocalDateKey(new Date());
  await setDoc(doc(db, 'users', user.uid, 'dailyJournal', dateKey), {
    dateKey,
    verseRef,
    reflection: value,
    updatedAt: serverTimestamp()
  }, { merge: true });
}

async function loadMonthlyJournal() {
  const monthInput = document.getElementById('journalMonth');
  const summary = document.getElementById('monthlyJournalSummary');
  const entriesEl = document.getElementById('monthlyJournalEntries');
  const journalSection = document.getElementById('monthlyJournalSection');
  if (journalSection) { journalSection.style.display = 'block'; journalSection.style.visibility = 'visible'; }
  if (!monthInput || !summary || !entriesEl) return;

  const currentMonth = getLocalDateKey(new Date()).slice(0, 7);
  const selectedMonth = monthInput.value || currentMonth;
  monthInput.value = selectedMonth;
  summary.textContent = 'මාසික සාරාංශය ලබාගනිමින්...';
  entriesEl.innerHTML = '';

  try {
    const user = await connectFirebase();
    const journalRef = collection(db, 'users', user.uid, 'dailyJournal');
    const journalQuery = query(journalRef, orderBy('dateKey', 'desc'));
    const snapshot = await getDocs(journalQuery);
    const monthEntries = snapshot.docs
      .map(item => ({ id: item.id, ...item.data() }))
      .filter(item => String(item.dateKey || item.id).startsWith(selectedMonth));

    const readingDates = getReadingDates().filter(date => date.startsWith(selectedMonth));
    const monthParts = selectedMonth.split('-').map(Number);
    const daysInMonth = new Date(monthParts[0], monthParts[1], 0).getDate();
    const daysElapsed = selectedMonth === currentMonth
      ? new Date().getDate()
      : selectedMonth < currentMonth ? daysInMonth : 0;

    summary.innerHTML = '';
    const stats = document.createElement('div');
    stats.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;';
    [
      ['කියවූ දින', readingDates.length + ' / ' + daysElapsed],
      ['සටහන් කළ දින', monthEntries.length]
    ].forEach(([label, value]) => {
      const card = document.createElement('div');
      card.style.cssText = 'background:#ffffff;border:1px solid #d9e2dc;border-radius:10px;padding:10px;';
      const name = document.createElement('div');
      name.style.cssText = 'font-size:0.8rem;color:#52695c;';
      name.textContent = label;
      const number = document.createElement('strong');
      number.style.cssText = 'display:block;font-size:1.25rem;color:#1d3b2b;';
      number.textContent = value;
      card.append(name, number);
      stats.appendChild(card);
    });
    summary.appendChild(stats);

    const title = document.createElement('p');
    title.style.cssText = 'margin:10px 0 0;font-size:0.86rem;color:#52695c;';
    title.textContent = monthEntries.length
      ? 'මෙම මාසයේ සුරැකි මෙනෙහි කිරීම් ' + monthEntries.length + 'ක් ඇත.'
      : 'මෙම මාසයට තවම දිනපතා සටහන් නැත.';
    summary.appendChild(title);

    monthEntries.forEach(entry => {
      const card = document.createElement('article');
      card.style.cssText = 'padding:12px;margin:8px 0;border:1px solid #d9e2dc;border-radius:10px;background:#ffffff;';
      const heading = document.createElement('strong');
      heading.textContent = entry.dateKey + ' · ' + (entry.verseRef || 'දිනපතා සටහන');
      const note = document.createElement('p');
      note.style.cssText = 'margin:6px 0 10px;white-space:pre-wrap;color:#3d5448;';
      note.textContent = entry.reflection || 'සටහනක් ඇතුළත් කර නැත.';

      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.textContent = 'මකන්න · Delete';
      deleteButton.style.cssText = 'border:0;border-radius:8px;padding:8px 13px;background:#8b3028;color:#fff;font:inherit;font-weight:600;cursor:pointer;';
      deleteButton.addEventListener('click', async () => {
        const confirmed = window.confirm('මෙම දිනපතා මෙනෙහි කිරීම මකා දමන්නද? · Delete this reflection?');
        if (!confirmed) return;
        deleteButton.disabled = true;
        deleteButton.textContent = 'මකාදමමින්...';
        try {
          const currentUser = await connectFirebase();
          await deleteDoc(doc(db, 'users', currentUser.uid, 'dailyJournal', entry.id));
          if (entry.verseRef) {
            await deleteDoc(doc(db, 'users', currentUser.uid, 'reflections', reflectionDocumentId(entry.verseRef)));
            localStorage.removeItem('dailyword-reflection-' + entry.verseRef);
          }
          if (reflectionBox && entry.verseRef === (activeVerse || today)?.ref) {
            reflectionBox.value = '';
          }
          toast('මෙනෙහි කිරීම මකා දමන ලදී · Reflection deleted');
          await loadMonthlyJournal();

        } catch (error) {
          console.error('Could not delete monthly journal entry:', error);
          toast('මකා දැමිය නොහැක. නැවත උත්සාහ කරන්න. · Unable to delete');
          deleteButton.disabled = false;
          deleteButton.textContent = 'මකන්න · Delete';
        }
      });

      card.append(heading, note, deleteButton);
      entriesEl.appendChild(card);
    });
  } catch (error) {
    console.error('Could not load monthly journal:', error);
    summary.textContent = 'මාසික සටහන් ලබාගැනීමට නොහැක. අන්තර්ජාල සම්බන්ධතාවය පරීක්ෂා කරන්න.';
  }
}

document.getElementById('journalMonth')?.addEventListener('change', loadMonthlyJournal);

saveReflectionButton?.addEventListener('click', async () => {
  if (!reflectionBox) return;
  const targetRef = (activeVerse || today).ref;
  const value = reflectionBox.value.trim();
  if (!value) {
    toast('කරුණාකර අද දවසේ සටහන ලියන්න.');
    reflectionBox.focus();
    return;
  }
  localStorage.setItem('dailyword-reflection-' + targetRef, value);
  try {
    await saveReflectionToFirebase(targetRef, value);
    await saveDailyJournalEntry(targetRef, value);
    toast('දිනපතා සටහන සුරකින ලදී · Saved to Monthly Journal');

    await loadMonthlyJournal();
  } catch (error) {
    console.error('Could not save reflection:', error);
    toast('සටහන Cloud එකට සුරැකීමට නොහැකි විය. නැවත උත්සාහ කරන්න.');
  }
});

loadMonthlyJournal();

let extractedDocxLines = [];

function detectDecemberInfo(line) {
  const lower = line.toLowerCase();
  const hasDecWord =
    /\bdec(?:ember)?\b|දෙසැම්බර්/i.test(line) ||
    lower.includes('december');

  const isoDayMatch = line.match(/\b\d{4}-12-(\d{1,2})\b/);
  const textDayMatch = line.match(
    /(?:\bdec(?:ember)?\b|දෙසැම්බර්)\s*(\d{1,2})\b/i
  );

  const isDecember = hasDecWord || Boolean(isoDayMatch);
  const rawDay = isoDayMatch?.[1] || textDayMatch?.[1] || null;
  const day = rawDay
    ? Math.min(31, Math.max(1, Number(rawDay)))
    : null;

  return { isDecember, day };
}

function parseLineToVerseObject(rawLine, englishTranslation) {
  let trimmed = rawLine.trim();

  const { isDecember, day } = detectDecemberInfo(trimmed);

  trimmed = trimmed
    .replace(
      /^(?:\d{4}-12-\d{1,2}|(?:december|dec|දෙසැම්බර්)\s*\d{1,2})\s*[:\-–—|]?\s*/i,
      ''
    )
    .trim();

  const match = trimmed.match(
    /^([1-3]?\s*[A-Za-z\u0D80-\u0DFF]+\s+\d+:\d+(?:-\d+)?)\s*[:\-–—]\s*(.+)$/
  );

  const ref = match
    ? match[1].trim()
    : `Admin Verse · ${trimmed.slice(0, 24)}`;

  const si = match ? match[2].trim() : trimmed;

  const related = [
    [
      'Psalm 119:105',
      'ඔබගේ වචනය මාගේ පාදවලට පහනක්ද මාගේ මාවතට ආලෝකයක්ද වේ.'
    ],
    [
      'John 17:17',
      'සත්‍යය තුළින් ඔවුන් ශුද්ධ කරන්න; ඔබගේ වචනය සත්‍යයය.'
    ]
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
    container.innerHTML =
      '<div style="color:#52695c;font-size:13px;">No admin-uploaded verses yet.</div>';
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

  const q = query(
    collection(db, 'customVerses'),
    orderBy('createdAt', 'desc')
  );

  onSnapshot(
    q,
    snapshot => {
      customCloudVerses = snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
      }));

      localStorage.setItem(
        CUSTOM_VERSES_CACHE_KEY,
        JSON.stringify(customCloudVerses)
      );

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

  return (
    params.get('admin') === '1' ||
    window.location.hash === '#admin'
  );
}


const CHURCH_APP_INSTALL_ID_KEY = 'dailyword-pwa-install-id-v1';

function getOrCreateChurchInstallId() {
  let installId = localStorage.getItem(CHURCH_APP_INSTALL_ID_KEY);
  if (!installId) {
    installId = window.crypto?.randomUUID
      ? window.crypto.randomUUID()
      : 'dw-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 14);
    localStorage.setItem(CHURCH_APP_INSTALL_ID_KEY, installId);
  }
  return installId;
}

async function recordChurchDailyReading() {
  await connectFirebase();
  const user = auth.currentUser || currentUser;
  if (!user) throw new Error('Firebase user session unavailable');
  const dateKey = getLocalDateKey(new Date());
  const installId = getOrCreateChurchInstallId();
  // One claim per browser/PWA installation per Sri Lanka calendar day.
  const claimRef = doc(db, 'churchReadingClaims', installId + '_' + dateKey);
  const existing = await getDoc(claimRef);
  if (existing.exists()) return false;
  await setDoc(claimRef, {
    uid: user.uid,
    installId,
    dateKey,
    createdAt: serverTimestamp()
  });
  return true;
}

function isRunningAsInstalledPwa() {
  return Boolean(
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function getPwaPlatformLabel() {
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'Android';
  if (/iphone|ipad|ipod/i.test(ua)) return 'iOS';
  if (/windows/i.test(ua)) return 'Windows';
  if (/macintosh|mac os/i.test(ua)) return 'macOS';
  if (/linux/i.test(ua)) return 'Linux';
  return 'Other';
}

async function recordPwaInstallation(force = false) {
  if (!force && !isRunningAsInstalledPwa()) return false;
  try {
    const installId = getOrCreateChurchInstallId();
    await connectFirebase();
    const user = auth.currentUser || currentUser;
    if (!user) throw new Error('Firebase user session unavailable');
    const installRef = doc(db, 'churchAppInstallations', installId);
    const existing = await getDoc(installRef);
    if (existing.exists()) return false;
    await setDoc(installRef, {
      installId,
      uid: user.uid,
      platform: getPwaPlatformLabel(),
      createdAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    console.warn('Could not record PWA installation:', error);
    return false;
  }
}

window.addEventListener('appinstalled', () => {
  recordPwaInstallation(true);
});

async function loadChurchReadingStats() {
  const status = document.getElementById('churchReadingStatsStatus');
  const summary = document.getElementById('churchReadingStatsSummary');
  const daysList = document.getElementById('churchReadingStatsDays');
  if (!summary || !daysList) return;
  const darkMode = document.body.dataset.theme === 'dark';
  const palette = darkMode
    ? { card:'#22372a', border:'#496451', label:'#dce8e0', number:'#f0d39e', track:'#344b3b', bar:'linear-gradient(90deg,#d6ad62 0%,#65b89b 55%,#8bc6d0 100%)', row:'#1b2d22' }
    : { card:'#f0f5f1', border:'#d9e2dc', label:'#52695c', number:'#1d3b2b', track:'#e3ebe5', bar:'linear-gradient(90deg,#1d3b2b 0%,#4f9275 55%,#c39a54 100%)', row:'transparent' };
  if (status) status.textContent = 'සභාවේ කියවීම් දත්ත ලබාගනිමින්...';
  const monthSelect = document.getElementById('churchReadingMonthSelect');
  const monthLabel = document.getElementById('churchReadingSelectedMonthLabel');
  const allowedMonthKeys = ['2026-12', ...Array.from({ length: 12 }, (_, index) => `2027-${String(index + 1).padStart(2, '0')}`)];
  const initialNow = new Date();
  const currentMonthKey = getLocalDateKey(initialNow).slice(0, 7);
  const initialMonthKey = allowedMonthKeys.includes(currentMonthKey) ? currentMonthKey : '2026-12';
  if (monthSelect) {
    const keepMonth = monthSelect.value;
    monthSelect.replaceChildren();
    allowedMonthKeys.forEach(monthKey => {
      const [year, month] = monthKey.split('-').map(Number);
      const monthDate = new Date(year, month - 1, 1);
      const option = document.createElement('option');
      option.value = monthKey;
      option.textContent = monthDate.toLocaleDateString('si-LK', { month:'long', year:'numeric' });
      monthSelect.appendChild(option);
    });
    monthSelect.value = allowedMonthKeys.includes(keepMonth) ? keepMonth : initialMonthKey;
    monthSelect.style.cssText = 'display:block;width:100%;max-width:320px;min-height:46px;box-sizing:border-box;padding:10px 42px 10px 14px;border:1px solid #789382;border-radius:11px;background-color:#fff;color:#20382e;font:inherit;font-weight:650;cursor:pointer;appearance:auto;';
    if (!monthSelect.dataset.changeBound) {
      monthSelect.addEventListener('change', () => loadChurchReadingStats());
      monthSelect.dataset.changeBound = 'true';
    }
  }
  try {
    const installSummary = document.getElementById('churchAppInstallSummary');
    const installStatus = document.getElementById('churchAppInstallStatus');
    try {
      const installSnapshot = await getDocs(collection(db, 'churchAppInstallations'));
      if (installSummary) {
        installSummary.replaceChildren();
        const card = document.createElement('div');
        card.style.cssText = `background:${palette.card};border:1px solid ${palette.border};border-radius:12px;padding:12px;text-align:center;`;
        const label = document.createElement('div');
        label.textContent = 'වාර්තා වූ App Installations';
        label.style.cssText = `font-size:.8rem;color:${palette.label};`;
        const number = document.createElement('strong');
        number.textContent = String(installSnapshot.size);
        number.style.cssText = `display:block;font-size:1.65rem;color:${palette.number};margin-top:3px;`;
        card.append(label, number);
        installSummary.appendChild(card);
      }
      if (installStatus) {
        installStatus.textContent = 'Install කළ App එක අවම වශයෙන් එක් වරක් විවෘත කළ විට ගණනට එක්වේ. Browser එකෙන් පමණක් භාවිත කරන අය මෙයට ඇතුළත් නොවේ.';
      }
    } catch (installError) {
      console.warn('Could not load PWA installation statistics:', installError);
      if (installSummary) installSummary.textContent = 'Install ගණන ලබාගත නොහැක.';
      if (installStatus) installStatus.textContent = 'Firestore Rules තුළ churchAppInstallations අවසර එකතු කළ පසු ගණන පෙන්වයි.';
    }

    const snapshot = await getDocs(collection(db, 'churchReadingClaims'));
    const claimsByDate = new Map();
    snapshot.forEach(item => {
      const data = item.data() || {};
      // Prefer the explicit Sri Lanka local date saved at reading time.
      // Fall back to createdAt only for older claim documents.
      let key = typeof data.dateKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.dateKey)
        ? data.dateKey
        : '';
      if (!key) {
        const stamp = data.createdAt?.toDate ? data.createdAt.toDate() : null;
        if (!stamp || Number.isNaN(stamp.getTime())) return;
        key = getLocalDateKey(stamp);
      }
      if (!claimsByDate.has(key)) {
        claimsByDate.set(key, { installations: new Set(), legacyUids: new Set() });
      }
      const dayClaims = claimsByDate.get(key);
      if (data.installId) dayClaims.installations.add(data.installId);
      else dayClaims.legacyUids.add(data.uid || item.id);
    });
    const counts = new Map();
    claimsByDate.forEach((dayClaims, key) => {
      // During migration, use the larger set rather than adding old UID
      // records to new installation records. This avoids double-counting
      // the same installation when old and new claim formats overlap.
      counts.set(key, Math.max(dayClaims.installations.size, dayClaims.legacyUids.size));
    });
    const previouslySelectedMonth = monthSelect?.value || '';
    const monthKeys = allowedMonthKeys;
    if (monthSelect) {
      monthSelect.replaceChildren();
      monthKeys.forEach(monthKey => {
        const [year, month] = monthKey.split('-').map(Number);
        const option = document.createElement('option');
        option.value = monthKey;
        option.textContent = new Date(year, month - 1, 1).toLocaleDateString('si-LK', { month:'long', year:'numeric' });
        monthSelect.appendChild(option);
      });
      monthSelect.value = monthKeys.includes(previouslySelectedMonth) ? previouslySelectedMonth : initialMonthKey;
      if (!monthSelect.dataset.changeBound) {
        monthSelect.addEventListener('change', () => loadChurchReadingStats());
        monthSelect.dataset.changeBound = 'true';
      }
    }
    const selectedMonthKey = monthSelect?.value || currentMonthKey;
    const [selectedYear, selectedMonth] = selectedMonthKey.split('-').map(Number);
    const monthStart = new Date(selectedYear, selectedMonth - 1, 1);
    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
    const selectedMonthTotal = Array.from(counts.entries()).reduce((total, [key, value]) =>
      key.startsWith(selectedMonthKey) ? total + value : total, 0);
    const activeDays = Array.from(counts.entries()).filter(([key, value]) =>
      key.startsWith(selectedMonthKey) && value > 0).length;
    const highestDay = Math.max(0, ...Array.from(counts.entries())
      .filter(([key]) => key.startsWith(selectedMonthKey)).map(([, value]) => value));
    const selectedMonthName = monthStart.toLocaleDateString('si-LK', { month:'long', year:'numeric' });
    if (monthLabel) monthLabel.textContent = selectedMonthName + ' — මාසික කියවීම් වාර්තාව';
    summary.replaceChildren();
    const cards = [
      ['මුළු කියවීම් සලකුණු', selectedMonthTotal],
      ['කියවීම් සටහන් වූ දින', activeDays],
      ['දිනක වැඩිම සලකුණු', highestDay]
    ];
    cards.forEach(([label, value]) => {
      const card = document.createElement('div');
      card.style.cssText = `background:${palette.card};border:1px solid ${palette.border};border-radius:12px;padding:12px;text-align:center;`;
      const title = document.createElement('div');
      title.textContent = label;
      title.style.cssText = `font-size:.8rem;color:${palette.label};`;
      const number = document.createElement('strong');
      number.textContent = String(value);
      number.style.cssText = `display:block;font-size:1.55rem;color:${palette.number};margin-top:3px;`;
      card.append(title, number);
      summary.appendChild(card);
    });
    daysList.replaceChildren();
    daysList.style.cssText = 'display:flex;align-items:flex-end;gap:10px;overflow-x:auto;overflow-y:hidden;padding:14px 8px 8px;min-height:174px;scrollbar-width:thin;';
    const chartMax = Math.max(1, ...Array.from(counts.entries())
      .filter(([key]) => key.startsWith(selectedMonthKey)).map(([, value]) => value));
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(selectedYear, selectedMonth - 1, day);
      const key = getLocalDateKey(date);
      const count = counts.get(key) || 0;
      const column = document.createElement('div');
      column.style.cssText = 'flex:0 0 34px;min-width:34px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:5px;height:148px;';
      column.title = date.toLocaleDateString('si-LK', { day:'numeric', month:'long', year:'numeric' }) + ' — ' + count + ' කියවීම්';
      const number = document.createElement('strong');
      number.textContent = String(count);
      number.style.cssText = `font-size:.72rem;line-height:1.1;color:${palette.number};font-variant-numeric:tabular-nums;`;
      const plot = document.createElement('div');
      plot.style.cssText = `height:108px;width:100%;display:flex;align-items:flex-end;justify-content:center;border-bottom:1px solid ${palette.border};background:linear-gradient(180deg,transparent 0%,${darkMode ? 'rgba(255,255,255,.025)' : 'rgba(32,56,46,.025)'} 100%);border-radius:7px 7px 2px 2px;`;
      const bar = document.createElement('div');
      const barHeight = count === 0 ? 3 : Math.max(9, Math.round(count / chartMax * 100));
      bar.style.cssText = `width:21px;height:${barHeight}%;min-height:3px;border-radius:7px 7px 2px 2px;background:${palette.bar};box-shadow:0 0 10px ${darkMode ? 'rgba(101,184,155,.32)' : 'rgba(79,146,117,.2)'};transition:height .35s ease;`;
      plot.appendChild(bar);
      const label = document.createElement('span');
      label.textContent = String(day).padStart(2, '0');
      label.style.cssText = `font-size:.68rem;color:${palette.label};line-height:1;`;
      column.append(number, plot, label);
      daysList.appendChild(column);
    }
    if (status) status.textContent = 'දත්ත යාවත්කාලීනයි. පෙන්වන්නේ සමස්ත ගණන් පමණි; සාමාජික නම් හෝ පුද්ගලික ඉතිහාස නොපෙන්වයි.';
  } catch (error) {
    console.error('Could not load church reading statistics:', error);
    if (status) status.textContent = 'දත්ත ලබාගත නොහැක. Firestore Rules සහ Admin Login පරීක්ෂා කරන්න.';
  }
}

window.loadChurchReadingStats = loadChurchReadingStats;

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

    const shouldShowSection =
      currentIsAdmin || portalOpenedManually;

    adminSection.style.display =
      shouldShowSection ? 'block' : 'none';

    if (loginSection) {
      loginSection.style.display =
        currentIsAdmin ? 'none' : 'block';
    }

    if (editorSection) {
      editorSection.style.display =
        currentIsAdmin ? 'block' : 'none';
    }
  }

  openAdminBtn?.addEventListener('click', () => {
    portalOpenedManually = true;
    updateAdminVisibility();

    adminSection?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  });

  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#admin') {
      portalOpenedManually = true;
      updateAdminVisibility();
    }
  });

  onAuthStateChanged(auth, user => {
    const email = (user?.email || '').toLowerCase();

    currentIsAdmin = Boolean(
      user &&
      !user.isAnonymous &&
      ADMIN_EMAILS.includes(email)
    );

    if (loggedInUserEl) {
      loggedInUserEl.textContent = currentIsAdmin
        ? `Admin: ${user.email}`
        : '';
    }

    updateAdminVisibility();
    if (currentIsAdmin) { loadChurchReadingStats(); loadAdminReadingStreakRequests(); }
  });

  loginBtn?.addEventListener('click', async () => {
    const email = (emailInput?.value || '').trim();
    const password = passInput?.value || '';

    if (!email || !password) {
      toast('Enter admin email and password');
      return;
    }

    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      const signedInEmail =
        (cred.user?.email || '').toLowerCase();

      if (!ADMIN_EMAILS.includes(signedInEmail)) {
        await signOut(auth);
        toast('This email is not authorized as Admin');
        return;
      }

      toast('Admin logged in');
      await loadCommunityEntries('dailyDiscussions', 'dailyDiscussionList', 'dailyDiscussionStatus', 'තවම අදහස් පළ කර නැත.');
      await loadChurchReadingStats();
      await loadAdminReadingStreakRequests();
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

    const isDecFile =
      /dec(?:ember)?|දෙසැම්බර්/i.test(file.name);

    const arrayBuffer = await file.arrayBuffer();

    const result = await window.mammoth.extractRawText({
      arrayBuffer
    });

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

        const docId =
          `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

        await setDoc(doc(db, 'customVerses', docId), {
          ...verseObj,
          createdAt: serverTimestamp()
        });
      }

      toast(
        `Published ${extractedDocxLines.length} verses & saved to app`
      );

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


// Verse Image Generator — Sinhala Scripture poster.
function setupVerseImageGenerator() {
  const modal = document.getElementById('verseImageModal');
  const canvas = document.getElementById('verseImageCanvas');
  const openBtn = document.getElementById('openVerseImageFromOtherBtn');
  const closeBtn = document.getElementById('closeVerseImageModalBtn');
  const downloadBtn = document.getElementById('downloadVerseImageBtn');
  const shareBtn = document.getElementById('shareVerseImageBtn');
  const status = document.getElementById('verseImageStatus');
  if (!modal || !canvas) return;

  const ctx = canvas.getContext('2d');
  let selectedStyle = 'dark-green';
  const palettes = {
    'dark-green': ['#10291e', '#244b35', '#c39a54'],
    nature: ['#173b32', '#527b55', '#e5d4a5'],
    sunrise: ['#422d2a', '#b66c43', '#ffe0a1'],
    minimal: ['#f4f0e5', '#e6ddc8', '#20382e']
  };

  function wrapText(text, maxWidth, font) {
    ctx.font = font;
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let line = '';
    words.forEach(word => {
      const test = line ? line + ' ' + word : word;
      if (line && ctx.measureText(test).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }

  function drawPoster() {
    const verse = activeVerse || today || resolveDefaultVerse();
    const colors = palettes[selectedStyle] || palettes['dark-green'];
    const w = canvas.width, h = canvas.height;
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(1, colors[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    // Subtle decorative frame and light accents.
    ctx.strokeStyle = colors[2];
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 3;
    ctx.strokeRect(54, 54, w - 108, h - 108);
    ctx.globalAlpha = 0.18;
    ctx.lineWidth = 1;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(w - 105, 125 + i * 2, 65 + i * 23, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const ink = selectedStyle === 'minimal' ? '#20382e' : '#fffaf0';
    const muted = selectedStyle === 'minimal' ? '#64766a' : '#eadfc8';
    ctx.textAlign = 'center';
    ctx.fillStyle = colors[2];
    ctx.font = '700 27px "DM Sans", sans-serif';
    ctx.fillText('DAILY WORD  ·  දිනපතා දේව වචනය', w / 2, 155);

    const verseText = String(verse?.si || 'අද දවසේ බයිබල් පදය').replace(/^\s+|\s+$/g, '');
    const font = '600 43px "Noto Sans Sinhala", sans-serif';
    const lines = wrapText(verseText, w - 190, font);
    const lineHeight = 78;
    const maxLines = 11;
    const visibleLines = lines.slice(0, maxLines);
    const totalHeight = visibleLines.length * lineHeight;
    let y = Math.max(390, Math.min(720, (h - totalHeight) / 2 + 35));
    ctx.font = font;
    ctx.fillStyle = ink;
    visibleLines.forEach(line => {
      ctx.fillText(line, w / 2, y, w - 150);
      y += lineHeight;
    });
    if (lines.length > maxLines) {
      ctx.font = '36px "Noto Sans Sinhala", sans-serif';
      ctx.fillText('…', w / 2, y + 8);
    }

    ctx.fillStyle = colors[2];
    ctx.fillRect(w * 0.36, h - 300, w * 0.28, 3);
    ctx.fillStyle = ink;
    ctx.font = '600 34px "Noto Sans Sinhala", sans-serif';
    ctx.fillText(toSinhalaBibleReference(verse?.ref || ''), w / 2, h - 225);
    ctx.fillStyle = muted;
    ctx.font = '500 23px "DM Sans", sans-serif';
    ctx.fillText('දේව වචනයෙන් ජීවිතයට ආලෝකය', w / 2, h - 155);
  }

  function setStatus(message, error = false) {
    if (status) {
      status.textContent = message;
      status.style.color = error ? '#a12d25' : '#52695c';
    }
  }

  function openModal() {
    const other = document.getElementById('otherModal');
    if (other) {
      other.hidden = true;
      other.style.display = 'none';
      other.style.visibility = 'hidden';
    }
    modal.hidden = false;
    modal.style.display = 'flex';
    modal.style.visibility = 'visible';
    drawPoster();
    setStatus('');
  }

  function closeModal() {
    modal.hidden = true;
    modal.style.display = 'none';
    modal.style.visibility = 'hidden';
  }

  openBtn?.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', event => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !modal.hidden) closeModal();
  });

  document.querySelectorAll('.verse-image-style').forEach(button => {
    button.addEventListener('click', () => {
      selectedStyle = button.dataset.style || 'dark-green';
      document.querySelectorAll('.verse-image-style').forEach(item => {
        const active = item === button;
        item.setAttribute('aria-pressed', String(active));
        item.style.background = active ? '#1d3b2b' : '#fff';
        item.style.color = active ? '#fff' : '#172d22';
        item.style.borderColor = active ? '#1d3b2b' : '#cfd9d2';
      });
      drawPoster();
    });
  });

  downloadBtn?.addEventListener('click', () => {
    try {
      drawPoster();
      const link = document.createElement('a');
      link.download = 'daily-word-verse.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      setStatus('පින්තූරය Download කිරීම ආරම්භ විය.');
    } catch (error) {
      console.error('Verse image download failed:', error);
      setStatus('පින්තූරය Download කිරීමට නොහැකි විය.', true);
    }
  });

  shareBtn?.addEventListener('click', async () => {
    try {
      drawPoster();
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Could not create image');
      const file = new File([blob], 'daily-word-verse.png', { type: 'image/png' });
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        await navigator.share({ title: 'Daily Word · දිනපතා දේව වචනය', files: [file] });
        setStatus('පින්තූරය Share කිරීම සඳහා සූදානම්.');
      } else {
        const link = document.createElement('a');
        link.download = file.name;
        link.href = URL.createObjectURL(blob);
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1500);
        setStatus('මෙම browser එකේ Share පහසුකම නැහැ. පින්තූරය Download කළා.');
      }
    } catch (error) {
      if (error?.name === 'AbortError') return;
      console.error('Verse image share failed:', error);
      setStatus('Share කිරීමට නොහැකි විය. Download කර Share කරන්න.', true);
    }
  });
}

setupVerseImageGenerator();

renderFavorites();
renderDecemberList();
startLiveCustomVersesSync();
setupAdminPanel();
loadReflectionForRef((activeVerse || today).ref);