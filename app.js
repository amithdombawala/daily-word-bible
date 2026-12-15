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
  deleteDoc,
  query,
  orderBy,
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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
      ["John 1:14", "වාක්‍යයාණෝ මාංසවත්වී අප අතරෙහි වාසය කළසේක."],
      ["Matthew 1:21", "උන්වහන්සේ තම සෙනඟ ඔවුන්ගේ පාපවලින් ගළවනසේක."]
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


// 2027 January–June reading plan (references and reflection themes from the supplied Word document).
const readingPlan2027 = [{"month":1,"name":"ජනවාරි","theme":"ක්‍රිස්තුස් වහන්සේ තුළ මුල් බැසීම","items":[{"day":1,"ref":"කොලොස්සි 2:6–7","title":"ක්‍රිස්තුස් වහන්සේ තුළ ගමන් කිරීම"},{"day":2,"ref":"යොහන් 15:4–5","title":"උන්වහන්සේ තුළ පවතින්න"},{"day":3,"ref":"ගීතාවලිය 1:1–3","title":"වචනය තුළ මුල් බැසීම"},{"day":4,"ref":"මතෙව් 7:24–25","title":"ශක්තිමත් පදනමක්"},{"day":5,"ref":"2 කොරින්ති 5:17","title":"අලුත් මැවිල්ලක්"},{"day":6,"ref":"ගලාති 2:20","title":"ක්‍රිස්තුස් වහන්සේ තුළ ජීවත් වීම"},{"day":7,"ref":"යොහන් 1:12","title":"දෙවියන් වහන්සේගේ දරුවෙකු වීම"},{"day":8,"ref":"එපීස 2:8–10","title":"කරුණාවෙන් ගැලවීම"},{"day":9,"ref":"රෝම 8:1–2","title":"හෙළාදැකීමෙන් නිදහස"},{"day":10,"ref":"යොහන් 8:31–32","title":"සත්‍යය තුළ ස්ථිර වීම"},{"day":11,"ref":"ගීතාවලිය 119:9–11","title":"වචනය හදවතේ තබාගැනීම"},{"day":12,"ref":"හෙබ්‍රෙව් 12:1–2","title":"යේසුස් වහන්සේ දෙස බැලීම"},{"day":13,"ref":"යොහන් 14:6","title":"මාර්ගය, සත්‍යය හා ජීවනය"},{"day":14,"ref":"රෝම 5:1–2","title":"ඇදහිල්ලෙන් ලැබෙන සමාදානය"},{"day":15,"ref":"1 පේතෘස් 2:9","title":"දෙවියන් වහන්සේගේ ජනතාව වීම"},{"day":16,"ref":"එපීස 1:3–4","title":"ක්‍රිස්තුස් වහන්සේ තුළ තෝරාගැනීම"},{"day":17,"ref":"පිලිප්පි 3:8–10","title":"ක්‍රිස්තුස් වහන්සේ දැනගැනීම"},{"day":18,"ref":"යොහන් 10:27–28","title":"යේසුස් වහන්සේගේ හඬ ඇසීම"},{"day":19,"ref":"රෝම 8:14–16","title":"ආත්මයාණන් වහන්සේ විසින් මෙහෙයවීම"},{"day":20,"ref":"1 කොරින්ති 3:11","title":"එකම පදනම වන ක්‍රිස්තුස් වහන්සේ"},{"day":21,"ref":"යෙරෙමියා 17:7–8","title":"දෙවියන් වහන්සේ කෙරෙහි විශ්වාසය"},{"day":22,"ref":"යෙසායා 26:3–4","title":"දෙවියන් වහන්සේ තුළ සමාදානය"},{"day":23,"ref":"ගීතාවලිය 62:5–8","title":"දෙවියන් වහන්සේ තුළ විශ්වාසය"},{"day":24,"ref":"හෙබ්‍රෙව් 4:14–16","title":"කරුණාවේ සිංහාසනය වෙත ළඟාවීම"},{"day":25,"ref":"යොහන් 6:35","title":"ජීවන ආහාරය වන ක්‍රිස්තුස් වහන්සේ"},{"day":26,"ref":"එපීස 3:16–19","title":"ප්‍රේමය තුළ මුල් බැසීම"},{"day":27,"ref":"1 යොහන් 5:11–12","title":"පුත්‍රයා තුළ ජීවනය"},{"day":28,"ref":"ගීතාවලිය 23:1–3","title":"එඬේරාගේ රැකවරණය"},{"day":29,"ref":"යෙසායා 41:10","title":"බිය නොවී දෙවියන් වහන්සේ මත රඳා සිටීම"},{"day":30,"ref":"පිලිප්පි 1:6","title":"ආරම්භ කළ වැඩය සම්පූර්ණ කරන දෙවියන් වහන්සේ"},{"day":31,"ref":"කොලොස්සි 2:6–7","title":"මුල් බැස, ගොඩනැඟී, ස්ථිර වීම"}]},{"month":2,"name":"පෙබරවාරි","theme":"යාච්ඤාව හා දෙවියන් වහන්සේ සමඟ සම්බන්ධතාව","items":[{"day":1,"ref":"මතෙව් 6:6","title":"රහස් ස්ථානයේ යාච්ඤාව"},{"day":2,"ref":"මතෙව් 6:9–13","title":"යේසුස් වහන්සේ ඉගැන්වූ යාච්ඤාව"},{"day":3,"ref":"1 තෙසලෝනික 5:17","title":"නොනවත්වා යාච්ඤා කිරීම"},{"day":4,"ref":"පිලිප්පි 4:6–7","title":"යාච්ඤාව හා සමාදානය"},{"day":5,"ref":"යෙරෙමියා 33:3","title":"දෙවියන් වහන්සේට හඬගැසීම"},{"day":6,"ref":"ගීතාවලිය 145:18","title":"දෙවියන් වහන්සේට ළංවීම"},{"day":7,"ref":"යාකොබ් 5:16","title":"ධර්මිෂ්ඨයාගේ යාච්ඤාව"},{"day":8,"ref":"මාර්ක් 1:35","title":"යේසුස් වහන්සේගේ යාච්ඤා ජීවිතය"},{"day":9,"ref":"ලූක් 11:9–10","title":"ඉල්ලන්න, සොයන්න, තට්ටු කරන්න"},{"day":10,"ref":"යොහන් 15:7","title":"වචනය තුළ සිට යාච්ඤා කිරීම"},{"day":11,"ref":"ගීතාවලිය 5:3","title":"උදෑසන යාච්ඤාව"},{"day":12,"ref":"ගීතාවලිය 63:1–4","title":"දෙවියන් වහන්සේ සෙවීම"},{"day":13,"ref":"දානියෙල් 6:10","title":"අඛණ්ඩ යාච්ඤා පුරුද්ද"},{"day":14,"ref":"රෝම 12:12","title":"යාච්ඤාවේ ස්ථිරව සිටීම"},{"day":15,"ref":"එපීස 6:18","title":"සියලු අවස්ථාවල යාච්ඤාව"},{"day":16,"ref":"කොලොස්සි 4:2","title":"යාච්ඤාව තුළ අවධානයෙන් සිටීම"},{"day":17,"ref":"1 යොහන් 5:14–15","title":"දෙවියන් වහන්සේගේ කැමැත්ත අනුව ඉල්ලීම"},{"day":18,"ref":"ගීතාවලිය 34:4","title":"බියෙන් නිදහස සෙවීම"},{"day":19,"ref":"මතෙව් 7:7–8","title":"දෙවියන් වහන්සේ සෙවීම"},{"day":20,"ref":"හෙබ්‍රෙව් 4:16","title":"නිර්භීතව දෙවියන් වහන්සේ වෙත ළඟාවීම"},{"day":21,"ref":"යොහන් 16:24","title":"ප්‍රීතියෙන් යාච්ඤා කිරීම"},{"day":22,"ref":"ගීතාවලිය 42:1–2","title":"දෙවියන් වහන්සේ කෙරෙහි ආශාව"},{"day":23,"ref":"1 තිමෝති 2:1–2","title":"සියලු දෙනා වෙනුවෙන් යාච්ඤා කිරීම"},{"day":24,"ref":"මතෙව් 26:41","title":"පරීක්ෂාවෙන් ආරක්ෂා වීමට යාච්ඤා කිරීම"},{"day":25,"ref":"ලූක් 18:1","title":"අත් නොහැර යාච්ඤා කිරීම"},{"day":26,"ref":"යාකොබ් 1:5","title":"ප්‍රඥාව ඉල්ලා යාච්ඤා කිරීම"},{"day":27,"ref":"ගීතාවලිය 143:8","title":"උදෑසන දෙවියන් වහන්සේගේ මඟ සෙවීම"},{"day":28,"ref":"යූද් 20–21","title":"ඇදහිල්ල තුළ යාච්ඤාවෙන් ගොඩනැඟීම"}]},{"month":3,"name":"මාර්තු","theme":"දේව වචනය තුළ වර්ධනය වීම","items":[{"day":1,"ref":"2 තිමෝති 3:16–17","title":"දේව වචනයේ ප්‍රයෝජනය"},{"day":2,"ref":"ගීතාවලිය 119:105","title":"මගේ මාර්ගයට පහන"},{"day":3,"ref":"යාකොබ් 1:22","title":"වචනය ක්‍රියාවට නැංවීම"},{"day":4,"ref":"යෝෂුවා 1:8","title":"වචනය මෙනෙහි කිරීම"},{"day":5,"ref":"ගීතාවලිය 19:7–8","title":"වචනයෙන් ප්‍රඥාව"},{"day":6,"ref":"මතෙව් 4:4","title":"වචනයෙන් ජීවත් වීම"},{"day":7,"ref":"යොහන් 17:17","title":"සත්‍යය තුළ ශුද්ධ කිරීම"},{"day":8,"ref":"හෙබ්‍රෙව් 4:12","title":"ජීවමාන දේව වචනය"},{"day":9,"ref":"ගීතාවලිය 119:18","title":"වචනයේ පුදුම දේ දැකීම"},{"day":10,"ref":"ක්‍රියා 17:11","title":"වචනය පරීක්ෂා කිරීම"},{"day":11,"ref":"රෝම 10:17","title":"වචනය ඇසීමෙන් ඇදහිල්ල"},{"day":12,"ref":"කොලොස්සි 3:16","title":"වචනය හදවත තුළ පිරී තිබීම"},{"day":13,"ref":"හිතෝපදේශ 30:5","title":"දෙවියන් වහන්සේගේ වචනය පිරිසිදුය"},{"day":14,"ref":"ද්විතීය කථාව 6:6–7","title":"දෛනික ජීවිතයේ වචනය"},{"day":15,"ref":"ගීතාවලිය 119:11","title":"වචනය හදවතේ තබාගැනීම"},{"day":16,"ref":"මතෙව් 24:35","title":"ස්ථිර වචනය"},{"day":17,"ref":"1 පේතෘස් 2:2","title":"වචනයේ කිරි ආශා කිරීම"},{"day":18,"ref":"යොහන් 8:31","title":"වචනය තුළ පවතින්න"},{"day":19,"ref":"2 පේතෘස් 1:19","title":"වචනය ආලෝකයක් වීම"},{"day":20,"ref":"ගීතාවලිය 119:130","title":"වචනයෙන් ආලෝකය"},{"day":21,"ref":"එපීස 6:17","title":"ආත්මයාණන්ගේ කඩුව"},{"day":22,"ref":"හිතෝපදේශ 4:20–22","title":"වචනයට අවධානය දීම"},{"day":23,"ref":"යෙරෙමියා 15:16","title":"වචනයෙන් ප්‍රීතිය ලැබීම"},{"day":24,"ref":"ගීතාවලිය 119:50","title":"වචනයෙන් සැනසීම"},{"day":25,"ref":"ලූක් 8:15","title":"වචනය හොඳ හදවතේ තබාගැනීම"},{"day":26,"ref":"යොහන් 14:23","title":"වචනය අනුව ජීවත් වීම"},{"day":27,"ref":"මතෙව් 7:24","title":"වචනය අසා ක්‍රියා කිරීම"},{"day":28,"ref":"1 තිමෝති 4:13","title":"කියවීම හා ඉගැන්වීම"},{"day":29,"ref":"ගීතාවලිය 119:160","title":"වචනයේ සත්‍යය"},{"day":30,"ref":"යෝෂුවා 23:6","title":"වචනය අනුව ස්ථිරව සිටීම"},{"day":31,"ref":"කොලොස්සි 3:16","title":"වචනයෙන් එකිනෙකා ගොඩනැඟීම"}]},{"month":4,"name":"අප්‍රේල්","theme":"ශුද්ධකම හා වෙනස් වූ ජීවිතය","items":[{"day":1,"ref":"රෝම 12:1","title":"ජීවමාන පූජාවක් වීම"},{"day":2,"ref":"රෝම 12:2","title":"සිත අලුත් කරගැනීම"},{"day":3,"ref":"ගලාති 5:22–23","title":"ආත්මයාණන්ගේ ඵල"},{"day":4,"ref":"1 පේතෘස් 1:15–16","title":"ශුද්ධව සිටීම"},{"day":5,"ref":"1 යොහන් 1:9","title":"පාපය පාපය ලෙස පිළිගැනීම"},{"day":6,"ref":"හිතෝපදේශ 4:23","title":"හදවත ආරක්ෂා කිරීම"},{"day":7,"ref":"ගලාති 5:16","title":"ආත්මයාණන් අනුව ගමන් කිරීම"},{"day":8,"ref":"එපීස 4:22–24","title":"අලුත් මනුෂ්‍යයා පැළඳගැනීම"},{"day":9,"ref":"කොලොස්සි 3:5–10","title":"පැරණි ජීවිතය අත්හැරීම"},{"day":10,"ref":"මතෙව් 5:8","title":"පිරිසිදු හදවත"},{"day":11,"ref":"2 තිමෝති 2:21","title":"ශුද්ධ වූ භාජනයක් වීම"},{"day":12,"ref":"1 තෙසලෝනික 4:3–4","title":"ශුද්ධකම දෙවියන් වහන්සේගේ කැමැත්තයි"},{"day":13,"ref":"යාකොබ් 4:8","title":"දෙවියන් වහන්සේට ළංවීම"},{"day":14,"ref":"ගීතාවලිය 51:10","title":"පිරිසිදු හදවතක්"},{"day":15,"ref":"1 කොරින්ති 10:13","title":"පරීක්ෂාවට මුහුණ දීම"},{"day":16,"ref":"හෙබ්‍රෙව් 12:14","title":"ශුද්ධකම සෙවීම"},{"day":17,"ref":"1 යොහන් 2:15–17","title":"ලෝකයට ආදරය නොකිරීම"},{"day":18,"ref":"එපීස 5:8–10","title":"ආලෝකයේ දරුවන් ලෙස ජීවත් වීම"},{"day":19,"ref":"පිලිප්පි 2:14–15","title":"දෝෂාරෝපණයෙන් තොර ජීවිතය"},{"day":20,"ref":"මීකා 6:8","title":"යුක්තිය, කරුණාව හා නිහතමානිකම"},{"day":21,"ref":"හිතෝපදේශ 16:3","title":"වැඩ දෙවියන් වහන්සේට භාරදීම"},{"day":22,"ref":"1 පේතෘස් 5:6–7","title":"නිහතමානිකම හා කනස්සල්ල භාරදීම"},{"day":23,"ref":"යෙසායා 55:7","title":"නපුරු මාර්ග අත්හැරීම"},{"day":24,"ref":"රෝම 6:11–14","title":"පාපයට මිය ගොස් දෙවියන් වහන්සේට ජීවත් වීම"},{"day":25,"ref":"2 කොරින්ති 7:1","title":"ශුද්ධකම සම්පූර්ණ කිරීම"},{"day":26,"ref":"ගීතාවලිය 139:23–24","title":"මගේ හදවත පරීක්ෂා කරන්න"},{"day":27,"ref":"හිතෝපදේශ 10:9","title":"අවංකකමින් ගමන් කිරීම"},{"day":28,"ref":"1 යොහන් 3:3","title":"පවිත්‍ර වීමේ බලාපොරොත්තුව"},{"day":29,"ref":"තීතස් 2:11–12","title":"කරුණාවෙන් හික්මීම ලැබීම"},{"day":30,"ref":"2 කොරින්ති 3:18","title":"ක්‍රිස්තුස් වහන්සේගේ ස්වරූපයට වෙනස් වීම"}]},{"month":5,"name":"මැයි","theme":"ප්‍රේමය, එකමුතුකම හා සමාව","items":[{"day":1,"ref":"යොහන් 13:34–35","title":"එකිනෙකාට ප්‍රේම කිරීම"},{"day":2,"ref":"1 කොරින්ති 13:4–7","title":"ප්‍රේමයේ ස්වභාවය"},{"day":3,"ref":"රෝම 12:10","title":"සහෝදර ප්‍රේමය"},{"day":4,"ref":"එපීස 4:2–3","title":"එකමුතුකම ආරක්ෂා කිරීම"},{"day":5,"ref":"කොලොස්සි 3:13","title":"එකිනෙකාට සමාව දීම"},{"day":6,"ref":"මතෙව් 6:14–15","title":"සමාව දීමේ වැදගත්කම"},{"day":7,"ref":"1 පේතෘස් 4:8","title":"ප්‍රේමය බොහෝ පාප වසා දමයි"},{"day":8,"ref":"රෝම 15:7","title":"එකිනෙකා පිළිගැනීම"},{"day":9,"ref":"ගලාති 6:2","title":"එකිනෙකාගේ බර ඉසිලීම"},{"day":10,"ref":"පිලිප්පි 2:3–4","title":"අන් අයගේ යහපත සෙවීම"},{"day":11,"ref":"හිතෝපදේශ 17:17","title":"සැබෑ මිතුරා"},{"day":12,"ref":"එපීස 4:32","title":"කරුණාවන්ත වීම"},{"day":13,"ref":"මතෙව් 5:23–24","title":"සමාදානය ඇති කිරීම"},{"day":14,"ref":"රෝම 12:18","title":"සියල්ලන් සමඟ සමාදානයෙන් සිටීම"},{"day":15,"ref":"1 යොහන් 4:7–8","title":"ප්‍රේමය දෙවියන් වහන්සේගෙන්ය"},{"day":16,"ref":"1 යොහන් 4:19","title":"අප ප්‍රේම කරන්නේ උන්වහන්සේ මුලින් ප්‍රේම කළ නිසාය"},{"day":17,"ref":"යොහන් 15:12–13","title":"පරිත්‍යාගශීලී ප්‍රේමය"},{"day":18,"ref":"ලූක් 6:31","title":"අන් අයට අප කැමති ලෙස සැලකීම"},{"day":19,"ref":"රෝම 12:15","title":"අන් අය සමඟ හැඟීම් බෙදාගැනීම"},{"day":20,"ref":"හිතෝපදේශ 15:1","title":"මෘදු පිළිතුර"},{"day":21,"ref":"යාකොබ් 3:17–18","title":"සාමකාමී ප්‍රඥාව"},{"day":22,"ref":"එපීස 4:29","title":"ගොඩනඟන වචන"},{"day":23,"ref":"හිතෝපදේශ 18:21","title":"දිවියේ බලය"},{"day":24,"ref":"මතෙව් 7:12","title":"අන් අයට යහපත කිරීම"},{"day":25,"ref":"1 තෙසලෝනික 5:11","title":"එකිනෙකා දිරිගැන්වීම"},{"day":26,"ref":"හෙබ්‍රෙව් 10:24","title":"ප්‍රේමයට දිරිගැන්වීම"},{"day":27,"ref":"ගීතාවලිය 133:1","title":"සහෝදරයන් එකමුතුව සිටීම"},{"day":28,"ref":"1 කොරින්ති 12:25–26","title":"එකිනෙකා ගැන සැලකිලිමත් වීම"},{"day":29,"ref":"කොලොස්සි 3:14","title":"ප්‍රේමය පරිපූර්ණ බැඳීමයි"},{"day":30,"ref":"යොහන් 17:21","title":"එකමුතුකම පිළිබඳ යේසුස් වහන්සේගේ යාච්ඤාව"},{"day":31,"ref":"රෝම 14:19","title":"සමාදානය හා ගොඩනැඟීම සෙවීම"}]},{"month":6,"name":"ජූනි","theme":"පවුල, විවාහය හා ඊළඟ පරම්පරාව","items":[{"day":1,"ref":"ද්විතීය කථාව 6:4–7","title":"පවුල තුළ දේව වචනය"},{"day":2,"ref":"යෝෂුවා 24:15","title":"මගේ පවුල දෙවියන් වහන්සේට සේවය කරයි"},{"day":3,"ref":"ගීතාවලිය 127:1","title":"දෙවියන් වහන්සේ පවුල ගොඩනැඟීම"},{"day":4,"ref":"ගීතාවලිය 127:3","title":"දරුවන් දෙවියන් වහන්සේගේ දීමනාවක්"},{"day":5,"ref":"එපීස 5:21","title":"එකිනෙකාට යටත් වීම"},{"day":6,"ref":"එපීස 5:25","title":"ස්වාමිපුරුෂයාගේ පරිත්‍යාගශීලී ප්‍රේමය"},{"day":7,"ref":"එපීස 5:33","title":"විවාහයේ ප්‍රේමය හා ගෞරවය"},{"day":8,"ref":"කොලොස්සි 3:19","title":"ප්‍රේමයෙන් සැලකීම"},{"day":9,"ref":"1 පේතෘස් 3:7","title":"අවබෝධයෙන් හා ගෞරවයෙන් ජීවත් වීම"},{"day":10,"ref":"හිතෝපදේශ 31:10","title":"ගුණවත් චරිතය"},{"day":11,"ref":"හිතෝපදේශ 31:26","title":"ප්‍රඥාවෙන් කතා කිරීම"},{"day":12,"ref":"එපීස 6:1–3","title":"දරුවන්ගේ කීකරුකම"},{"day":13,"ref":"එපීස 6:4","title":"දරුවන් ආදරයෙන් පුහුණු කිරීම"},{"day":14,"ref":"හිතෝපදේශ 22:6","title":"නිවැරදි මාර්ගයේ පුහුණු කිරීම"},{"day":15,"ref":"කොලොස්සි 3:20","title":"දෙමාපියන්ට කීකරු වීම"},{"day":16,"ref":"මාර්ක් 10:14","title":"දරුවන්ට යේසුස් වහන්සේගේ ආදරය"},{"day":17,"ref":"ගීතාවලිය 78:4","title":"ඊළඟ පරම්පරාවට දෙවියන් වහන්සේගේ ක්‍රියා කීම"},{"day":18,"ref":"2 තිමෝති 1:5","title":"පරම්පරා අතර ඇදහිල්ල"},{"day":19,"ref":"හිතෝපදේශ 20:7","title":"ධර්මිෂ්ඨ ජීවිතයේ ආශීර්වාදය"},{"day":20,"ref":"ගීතාවලිය 112:1–2","title":"දෙවියන් වහන්සේට ගරු කරන පවුල"},{"day":21,"ref":"හිතෝපදේශ 14:1","title":"ප්‍රඥාවෙන් නිවස ගොඩනැඟීම"},{"day":22,"ref":"1 කොරින්ති 13:4–5","title":"පවුල තුළ ඉවසීම හා ප්‍රේමය"},{"day":23,"ref":"පිලිප්පි 2:4","title":"පවුලේ අන් අයගේ අවශ්‍යතා"},{"day":24,"ref":"රෝම 12:10","title":"පවුල තුළ ගෞරවය"},{"day":25,"ref":"යාකොබ් 1:19","title":"සවන් දීම හා කතා කිරීම"},{"day":26,"ref":"හිතෝපදේශ 15:17","title":"ප්‍රේමය සමඟ ඇති සරල ජීවිතය"},{"day":27,"ref":"ගීතාවලිය 128:1–4","title":"දෙවියන් වහන්සේට භයවීමේ පවුල් ආශීර්වාද"},{"day":28,"ref":"හිතෝපදේශ 24:3–4","title":"ප්‍රඥාවෙන් නිවස ගොඩනැඟීම"},{"day":29,"ref":"1 යොහන් 3:18","title":"වචනයෙන් පමණක් නොව ක්‍රියාවෙන් ප්‍රේම කිරීම"},{"day":30,"ref":"3 යොහන් 4","title":"දරුවන් සත්‍යය තුළ ගමන් කිරීම ගැන ප්‍රීතිය"}]}];

function getAllVerses() {
  return [...customCloudVerses, ...verses];
}

function getDecemberVerses() {
  return [...verses, ...customCloudVerses]
    .filter(v => v.month === 'december')
    .sort((a, b) => {
      const dayA = Number(a.day || 999);
      const dayB = Number(b.day || 999);
      if (dayA !== dayB) return dayA - dayB;
      return String(a.id || '').localeCompare(String(b.id || ''));
    });
}

let selectedVerseImageStyle = 'dark-green';

function drawVerseImage(verse) {
  const canvas = document.getElementById('verseImageCanvas');
  if (!verse) return;
  const versePreview = document.getElementById('verseImageVersePreview');
  if (versePreview) {
    versePreview.textContent = (verse.si || '') + (verse.ref ? '  —  ' + verse.ref : '');
  }
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width, H = canvas.height;
  const themes = {
    'dark-green': { top:'#244b36', bottom:'#0d2117', text:'#f7f5ed', accent:'#e4c38a', line:'rgba(255,255,255,.24)' },
    nature: { top:'#8aa88a', bottom:'#203d2b', text:'#fffdf4', accent:'#f0d69b', line:'rgba(255,255,255,.34)' },
    sunrise: { top:'#f4c58e', bottom:'#9b5545', text:'#fffaf0', accent:'#fff0c9', line:'rgba(255,255,255,.4)' },
    minimal: { top:'#f7f5ed', bottom:'#e8e5d8', text:'#20382e', accent:'#9b7540', line:'rgba(32,56,46,.25)' }
  };
  const theme = themes[selectedVerseImageStyle] || themes['dark-green'];
  const gradient = ctx.createLinearGradient(0, 0, W, H);
  gradient.addColorStop(0, theme.top);
  gradient.addColorStop(1, theme.bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  if (selectedVerseImageStyle === 'nature') {
    ctx.fillStyle = 'rgba(255,255,255,.08)';
    for (let n=0;n<9;n++) {
      ctx.beginPath();
      ctx.arc(120+n*120, 160+(n%3)*75, 95+(n%2)*35, 0, Math.PI*2);
      ctx.fill();
    }
  } else if (selectedVerseImageStyle === 'sunrise') {
    const sun = ctx.createRadialGradient(800,220,20,800,220,520);
    sun.addColorStop(0,'rgba(255,244,204,.72)');
    sun.addColorStop(1,'rgba(255,244,204,0)');
    ctx.fillStyle=sun; ctx.fillRect(0,0,W,H);
  } else if (selectedVerseImageStyle === 'minimal') {
    ctx.strokeStyle='rgba(32,56,46,.22)'; ctx.lineWidth=3;
    ctx.strokeRect(54,54,W-108,H-108);
  }

  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillStyle=theme.accent;
  ctx.font='600 30px sans-serif';
  ctx.fillText('දිනපතා දේව වචනය', W/2, 190);
  ctx.strokeStyle=theme.line; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(210,255); ctx.lineTo(W-210,255); ctx.stroke();

  const verseText = String(verse.si || '').trim();
  const maxWidth = 850;
  let fontSize = 52;
  let lines = [];
  function wrapAt(size) {
    ctx.font = '500 '+size+'px "Noto Sans Sinhala", "Nirmala UI", sans-serif';
    const words = verseText.split(/\s+/);
    const result=[]; let line='';
    for (const word of words) {
      const test=line ? line+' '+word : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        result.push(line); line=word;
      } else line=test;
    }
    if(line) result.push(line);
    return result;
  }
  do {
    lines=wrapAt(fontSize);
    if (lines.length*fontSize*1.85 <= 760) break;
    fontSize-=2;
  } while(fontSize>30);
  ctx.font='500 '+fontSize+'px "Noto Sans Sinhala", "Nirmala UI", sans-serif';
  ctx.fillStyle=theme.text;
  const lineHeight=fontSize*1.85;
  const startY=675-(lines.length*lineHeight)/2;
  lines.forEach((line,index)=>ctx.fillText(line,W/2,startY+index*lineHeight,maxWidth));
  ctx.strokeStyle=theme.line;
  ctx.beginPath(); ctx.moveTo(210,1110); ctx.lineTo(W-210,1110); ctx.stroke();
  ctx.fillStyle=theme.accent;
  ctx.font='600 36px sans-serif';
  ctx.fillText(String(verse.ref || ''),W/2,1180);
  ctx.fillStyle=theme.text;
  ctx.globalAlpha=.78;
  ctx.font='500 25px sans-serif';
  ctx.fillText('Daily Word',W/2,1250);
  ctx.globalAlpha=1;
}

function getVerseImageTarget() {
  return activeVerse || today;
}

// Use delegated handling so style buttons remain functional even if the section is
// re-rendered or the app is opened as an installed PWA.
document.addEventListener('click', event => {
  const button = event.target.closest('.verse-image-style');
  if (!button) return;
  selectedVerseImageStyle = button.dataset.style || 'dark-green';
  document.querySelectorAll('.verse-image-style').forEach(item => {
    const selected = item === button;
    item.setAttribute('aria-pressed', String(selected));
    item.style.background = selected ? '#1d3b2b' : '#ffffff';
    item.style.color = selected ? '#ffffff' : '#172d22';
    item.style.borderColor = selected ? '#1d3b2b' : '#cfd9d2';
  });
  drawVerseImage(activeVerse || today);
});

document.getElementById('downloadVerseImageBtn')?.addEventListener('click', () => {
  const canvas = document.getElementById('verseImageCanvas');
  if (!canvas) return;
  canvas.toBlob(blob => {
    if (!blob) {
      toast('පින්තූරය සකස් කළ නොහැක');
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'daily-word-verse.png';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('පින්තූරය Download විය');
  }, 'image/png');
});

document.getElementById('shareVerseImageBtn')?.addEventListener('click', async () => {
  const canvas = document.getElementById('verseImageCanvas');
  if (!canvas) return;
  canvas.toBlob(async blob => {
    if (!blob) {
      toast('පින්තූරය සකස් කළ නොහැක');
      return;
    }
    const file = new File([blob], 'daily-word-verse.png', { type: 'image/png' });
    try {
      if (navigator.share && navigator.canShare && navigator.canShare({ files:[file] })) {
        await navigator.share({ title:'Daily Word', files:[file] });
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href=url; link.download='daily-word-verse.png';
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast('මෙම browser එකේ direct share නැහැ. පින්තූරය Download කළා.');
      }
    } catch (error) {
      if (error?.name !== 'AbortError') toast('Share කිරීම අසාර්ථක විය');
    }
  }, 'image/png');
});



// Bilingual Bible Timeline modal
const bibleTimelineModal = document.getElementById('bibleTimelineModal');
const bibleTimelineToggleButton = document.getElementById('bibleTimelineToggleBtn');
const closeBibleTimelineButton = document.getElementById('closeBibleTimelineBtn');

function openBibleTimeline() {
  if (!bibleTimelineModal) return;
  bibleTimelineModal.hidden = false;
  document.body.style.overflow = 'hidden';
  bibleTimelineToggleButton?.setAttribute('aria-expanded', 'true');
  closeBibleTimelineButton?.focus();
}

function closeBibleTimeline() {
  const modal = document.getElementById('bibleTimelineModal');
  if (!modal) return;
  modal.hidden = true;
  bibleTimelineToggleButton?.setAttribute('aria-expanded', 'false');
  const otherIsOpen = document.getElementById('otherModal')?.hidden === false;
  const imageIsOpen = document.getElementById('verseImageModal')?.hidden === false;
  if (!otherIsOpen && !imageIsOpen) document.body.style.overflow = '';
  bibleTimelineToggleButton?.focus();
}


/* Interactive Bible history chronology, era filters and search */
const timelineEventCards = Array.from(bibleTimelineModal?.querySelectorAll('.bible-timeline-list > .bible-event') || []);
const chronologyTrack = document.getElementById('bibleChronologyTrack');
const timelineSearch = document.getElementById('bibleTimelineSearch');
const timelineCount = document.getElementById('bibleTimelineCount');
const timelineEraTabs = Array.from(bibleTimelineModal?.querySelectorAll('[data-era-filter]') || []);
const timelineEraByIndex = ['origins','origins','origins','israel','israel','israel','israel','israel','christ','christ','christ','christ','christ','christ'];
timelineEventCards.forEach((card,index) => {
  card.dataset.era = timelineEraByIndex[index] || 'israel';
  const summary = card.querySelector('summary');
  const title = summary?.querySelector('.bible-event-heading strong')?.textContent?.trim() || 'සිදුවීම';
  const period = summary?.querySelector('.bible-event-heading small')?.textContent?.trim() || String(index+1).padStart(2,'0');
  const node = document.createElement('button');
  node.type = 'button';
  node.className = 'bible-chronology-node';
  node.dataset.eventIndex = String(index);
  node.innerHTML = '<small>' + period.replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</small><strong>' + title.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</strong>';
  node.addEventListener('click', () => {
    card.hidden = false;
    card.open = true;
    card.scrollIntoView({behavior:'smooth',block:'center'});
    chronologyTrack.querySelectorAll('.bible-chronology-node').forEach(item => item.setAttribute('aria-current', item === node ? 'true' : 'false'));
  });
  chronologyTrack?.appendChild(node);
});
function applyBibleTimelineFilters() {
  const activeEra = timelineEraTabs.find(tab => tab.getAttribute('aria-pressed') === 'true')?.dataset.eraFilter || 'all';
  const term = (timelineSearch?.value || '').trim().toLocaleLowerCase();
  let visible = 0;
  timelineEventCards.forEach((card,index) => {
    const matchesEra = activeEra === 'all' || card.dataset.era === activeEra;
    const matchesText = !term || card.textContent.toLocaleLowerCase().includes(term);
    const show = matchesEra && matchesText;
    card.hidden = !show;
    if(show) visible++;
    const node = chronologyTrack?.querySelector('[data-event-index="' + index + '"]');
    if(node) node.hidden = !show;
  });
  if(timelineCount) timelineCount.textContent = 'සිදුවීම් ' + visible + 'ක්';
}
timelineEraTabs.forEach(tab => tab.addEventListener('click', () => {
  timelineEraTabs.forEach(item => item.setAttribute('aria-pressed', item === tab ? 'true' : 'false'));
  applyBibleTimelineFilters();
}));
timelineSearch?.addEventListener('input', applyBibleTimelineFilters);

// Refresh the Timeline view without reloading or closing the whole app.
document.getElementById('refreshBibleTimelineBtn')?.addEventListener('click', () => {
  try {
    sessionStorage.setItem('dailyWordReopenBibleTimeline', '1');
  } catch (error) {
    console.warn('Could not preserve Timeline state for refresh:', error);
  }
  window.location.reload();
});

// Return to the top of the Bible Timeline window.
const timelinePanel = document.querySelector('#bibleTimelineModal .bible-timeline-panel');
document.getElementById('timelineBackToTopBtn')?.addEventListener('click', () => {
  timelinePanel?.scrollTo({ top: 0, behavior: 'smooth' });
});

bibleTimelineToggleButton?.addEventListener('click', openBibleTimeline);
closeBibleTimelineButton?.addEventListener('click', closeBibleTimeline);
bibleTimelineModal?.addEventListener('click', event => {
  if (event.target === bibleTimelineModal) closeBibleTimeline();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && bibleTimelineModal?.hidden === false) {
    closeBibleTimeline();
  }
});

// Reopen the Timeline after its refresh button reloads the app.
try {
  if (sessionStorage.getItem('dailyWordReopenBibleTimeline') === '1') {
    sessionStorage.removeItem('dailyWordReopenBibleTimeline');
    openBibleTimeline();
  }
} catch (error) {
  console.warn('Could not restore Bible Timeline after refresh:', error);
}

// Creation lesson quiz
const checkCreationQuizButton = document.getElementById('checkCreationQuizBtn');
checkCreationQuizButton?.addEventListener('click', () => {
  const answers = { creationQ1: 'b', creationQ2: 'c', creationQ3: 'a', creationQ4: 'b', creationQ5: 'c' };
  let score = 0;
  let answered = 0;
  Object.entries(answers).forEach(([name, correct]) => {
    const selected = document.querySelector('input[name="' + name + '"]:checked');
    if (selected) { answered += 1; if (selected.value === correct) score += 1; }
  });
  const result = document.getElementById('creationQuizResult');
  if (!result) return;
  if (answered < 5) { result.textContent = 'ප්‍රශ්න 5ටම පිළිතුරු තෝරන්න. දැනට පිළිතුරු දී ඇත්තේ ' + answered + '/5යි.'; return; }
  result.textContent = 'ඔබගේ ලකුණු: ' + score + '/5 · ' + (score === 5 ? 'ඉතා හොඳයි! Excellent!' : score >= 3 ? 'හොඳ උත්සාහයක්! නැවතත් කියවා බලන්න.' : 'නැවත පාඩම කියවා උත්සාහ කරන්න.');
});

// Other menu and public Daily Discussion
const otherModal = document.getElementById('otherModal');
const otherToggleButton = document.getElementById('otherToggleBtn');
const verseImageModal = document.getElementById('verseImageModal');
const dailyDiscussionForm = document.getElementById('dailyDiscussionForm');

// Always start with the Other dialog closed, including restored PWA sessions.
if (otherModal) {
  otherModal.hidden = true;
  otherModal.style.display = 'none';
  otherToggleButton?.setAttribute('aria-expanded', 'false');
}
const resetOtherModalState = () => {
  if (otherModal) {
    otherModal.hidden = true;
    otherModal.style.display = 'none';
    otherToggleButton?.setAttribute('aria-expanded', 'false');
  }
  if (verseImageModal) {
    verseImageModal.hidden = true;
    verseImageModal.style.display = 'none';
  }
  document.body.style.overflow = '';
};

// Close the dialog before the browser snapshots the page for refresh/back-forward restoration.
window.addEventListener('pagehide', resetOtherModalState);
window.addEventListener('pageshow', resetOtherModalState);


function openOtherModal() {
  if (!otherModal) return;
  otherModal.hidden = false;
  otherModal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  otherToggleButton?.setAttribute('aria-expanded', 'true');
  document.getElementById('otherMenu').hidden = false;
  document.getElementById('dailyDiscussionPanel').hidden = true;
  document.getElementById('prayerRequestsPanel').hidden = true;
  document.getElementById('dailyTestimoniesPanel').hidden = true;
  document.getElementById('closeOtherModalBtn')?.focus();
}

function closeOtherModal() {
  if (!otherModal) return;
  otherModal.hidden = true;
  otherToggleButton?.setAttribute('aria-expanded', 'false');
  if (verseImageModal?.hidden !== false) document.body.style.overflow = '';
  otherToggleButton?.focus();
}

otherToggleButton?.addEventListener('click', openOtherModal);
document.getElementById('closeOtherModalBtn')?.addEventListener('click', closeOtherModal);
otherModal?.addEventListener('click', event => {
  if (event.target === otherModal) closeOtherModal();
});

document.getElementById('openVerseImageFromOtherBtn')?.addEventListener('click', () => {
  closeOtherModal();
  if (verseImageModal) {
    verseImageModal.hidden = false;
    verseImageModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    drawVerseImage(activeVerse || today);
    document.getElementById('closeVerseImageModalBtn')?.focus();
  }
});

document.getElementById('closeVerseImageModalBtn')?.addEventListener('click', () => {
  if (verseImageModal) {
    verseImageModal.hidden = true;
    verseImageModal.style.display = 'none';
  }
  document.body.style.overflow = '';
  otherToggleButton?.focus();
});

verseImageModal?.addEventListener('click', event => {
  if (event.target === verseImageModal) {
    verseImageModal.hidden = true;
    verseImageModal.style.display = 'none';
    document.body.style.overflow = '';
    otherToggleButton?.focus();
  }
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (otherModal && !otherModal.hidden) closeOtherModal();
  else if (verseImageModal && !verseImageModal.hidden) {
    verseImageModal.hidden = true;
    verseImageModal.style.display = 'none';
    document.body.style.overflow = '';
    otherToggleButton?.focus();
  }
});

// Public church prayer requests; only the configured admin can delete.
const prayerRequestForm = document.getElementById('prayerRequestForm');

async function loadPrayerRequests() {
  const list = document.getElementById('prayerRequestList');
  if (!list) return;
  list.textContent = 'යාච්ඤා ඉල්ලීම් ලබාගනිමින්...';

  try {
    const currentUser = await connectFirebase();
    const isPrayerAdmin = currentUser.uid === DAILY_DISCUSSION_ADMIN_UID;
    const requestsQuery = query(
      collection(db, 'prayerRequests'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snapshot = await getDocs(requestsQuery);
    list.innerHTML = '';

    if (snapshot.empty) {
      list.textContent = 'තවම යාච්ඤා ඉල්ලීම් පළ කර නැත. පළමු ඉල්ලීම ඔබට එක් කළ හැකියි.';
      return;
    }

    snapshot.forEach(item => {
      const data = item.data();
      const card = document.createElement('article');
      card.style.cssText = 'padding:12px;border:1px solid #d9e2dc;border-radius:12px;background:#ffffff;color:#24352c;';
      const header = document.createElement('div');
      header.style.cssText = 'display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;';
      const author = document.createElement('strong');
      author.textContent = data.displayName || 'නම සඳහන් කර නැත';
      const date = document.createElement('span');
      date.style.cssText = 'font-size:0.78rem;color:#6b7d72;';
      date.textContent = data.createdAt?.toDate
        ? data.createdAt.toDate().toLocaleString('si-LK', { dateStyle:'medium', timeStyle:'short' })
        : (data.dateKey || '');
      const message = document.createElement('p');
      message.style.cssText = 'margin:0;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.65;';
      message.textContent = data.text || '';
      header.append(author, date);
      card.append(header, message);

      if (isPrayerAdmin) {
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.textContent = 'මකන්න · Delete';
        deleteButton.style.cssText = 'margin-top:10px;padding:7px 12px;border:0;border-radius:8px;background:#8b2e2e;color:#ffffff;font:inherit;font-size:0.85rem;cursor:pointer;';
        deleteButton.addEventListener('click', async () => {
          if (!window.confirm('මෙම යාච්ඤා ඉල්ලීම මකා දමන්නද?')) return;
          deleteButton.disabled = true;
          try {
            await deleteDoc(doc(db, 'prayerRequests', item.id));
            toast('යාච්ඤා ඉල්ලීම මකා දමන ලදී');
            await loadPrayerRequests();
          } catch (error) {
            console.error('Could not delete prayer request:', error);
            toast('මකා දැමීම අසාර්ථකයි: ' + (error.code || error.message || 'permission error'));
            deleteButton.disabled = false;
          }
        });
        card.appendChild(deleteButton);
      }
      list.appendChild(card);
    });
  } catch (error) {
    console.error('Could not load prayer requests:', error);
    list.textContent = 'යාච්ඤා ඉල්ලීම් ලබාගැනීමට නොහැකි විය. Firebase Firestore Rules පරීක්ෂා කරන්න.';
  }
}

// Public Daily Testimonies; only the configured admin can delete.
const dailyTestimonyForm = document.getElementById('dailyTestimonyForm');

async function loadDailyTestimonies() {
  const list = document.getElementById('dailyTestimonyList');
  if (!list) return;
  list.textContent = 'සාක්ෂි ලබාගනිමින්...';
  try {
    const currentUser = await connectFirebase();
    const isTestimonyAdmin = currentUser.uid === DAILY_DISCUSSION_ADMIN_UID;
    const testimoniesQuery = query(collection(db, 'dailyTestimonies'), orderBy('createdAt', 'desc'), limit(100));
    const snapshot = await getDocs(testimoniesQuery);
    list.innerHTML = '';
    if (snapshot.empty) {
      list.textContent = 'තවම සාක්ෂි පළ කර නැත. පළමු සාක්ෂිය ඔබට එක් කළ හැකියි.';
      return;
    }
    snapshot.forEach(item => {
      const data = item.data();
      const card = document.createElement('article');
      card.style.cssText = 'padding:12px;border:1px solid #d9e2dc;border-radius:12px;background:#ffffff;color:#24352c;';
      const header = document.createElement('div');
      header.style.cssText = 'display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;';
      const author = document.createElement('strong');
      author.textContent = data.displayName || 'නම සඳහන් කර නැත';
      const date = document.createElement('span');
      date.style.cssText = 'font-size:0.78rem;color:#6b7d72;';
      date.textContent = data.createdAt?.toDate ? data.createdAt.toDate().toLocaleString('si-LK', { dateStyle:'medium', timeStyle:'short' }) : (data.dateKey || '');
      const message = document.createElement('p');
      message.style.cssText = 'margin:0;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.65;';
      message.textContent = data.text || '';
      header.append(author, date);
      card.append(header, message);
      if (isTestimonyAdmin) {
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.textContent = 'මකන්න · Delete';
        deleteButton.style.cssText = 'margin-top:10px;padding:7px 12px;border:0;border-radius:8px;background:#8b2e2e;color:#ffffff;font:inherit;font-size:0.85rem;cursor:pointer;';
        deleteButton.addEventListener('click', async () => {
          if (!window.confirm('මෙම සාක්ෂිය මකා දමන්නද?')) return;
          deleteButton.disabled = true;
          try {
            await deleteDoc(doc(db, 'dailyTestimonies', item.id));
            toast('සාක්ෂිය මකා දමන ලදී');
            await loadDailyTestimonies();
          } catch (error) {
            console.error('Could not delete testimony:', error);
            toast('මකා දැමීම අසාර්ථකයි: ' + (error.code || error.message || 'permission error'));
            deleteButton.disabled = false;
          }
        });
        card.appendChild(deleteButton);
      }
      list.appendChild(card);
    });
  } catch (error) {
    console.error('Could not load daily testimonies:', error);
    list.textContent = 'සාක්ෂි ලබාගැනීමට නොහැකි විය. Firebase Firestore Rules පරීක්ෂා කරන්න.';
  }
}

document.getElementById('openDailyTestimoniesBtn')?.addEventListener('click', async () => {
  document.getElementById('otherMenu').hidden = true;
  document.getElementById('dailyDiscussionPanel').hidden = true;
  document.getElementById('prayerRequestsPanel').hidden = true;
  document.getElementById('dailyTestimoniesPanel').hidden = false;
  await loadDailyTestimonies();
  document.getElementById('dailyTestimonyText')?.focus();
});

document.getElementById('backFromDailyTestimoniesBtn')?.addEventListener('click', () => {
  document.getElementById('dailyTestimoniesPanel').hidden = true;
  document.getElementById('otherMenu').hidden = false;
  document.getElementById('openDailyTestimoniesBtn')?.focus();
});

document.getElementById('refreshDailyTestimoniesBtn')?.addEventListener('click', loadDailyTestimonies);

dailyTestimonyForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const nameInput = document.getElementById('dailyTestimonyName');
  const textInput = document.getElementById('dailyTestimonyText');
  const status = document.getElementById('dailyTestimonyStatus');
  const submitButton = document.getElementById('submitDailyTestimonyBtn');
  const message = (textInput?.value || '').trim();
  const displayName = (nameInput?.value || '').trim().slice(0, 40);
  if (!message) {
    if (status) status.textContent = 'කරුණාකර ඔබගේ සාක්ෂිය ලියන්න.';
    textInput?.focus();
    return;
  }
  submitButton.disabled = true;
  submitButton.textContent = 'පළ කරමින්...';
  if (status) status.textContent = 'ඔබගේ සාක්ෂිය සුරකිමින්...';
  try {
    const user = await connectFirebase();
    await addDoc(collection(db, 'dailyTestimonies'), {
      uid: user.uid,
      displayName: displayName || 'නම සඳහන් කර නැත',
      text: message.slice(0, 800),
      dateKey: getLocalDateKey(new Date()),
      createdAt: serverTimestamp()
    });
    textInput.value = '';
    if (status) status.textContent = 'ඔබගේ සාක්ෂිය සාර්ථකව පළ කළා. ස්තුතියි!';
    await loadDailyTestimonies();
  } catch (error) {
    console.error('Could not publish testimony:', error);
    if (status) status.textContent = 'සාක්ෂිය පළ කිරීමට නොහැකි විය. Firebase Firestore Rules අවසර පරීක්ෂා කරන්න.';
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'සාක්ෂිය පළ කරන්න';
  }
});

document.getElementById('openPrayerRequestsBtn')?.addEventListener('click', async () => {
  document.getElementById('otherMenu').hidden = true;
  document.getElementById('dailyDiscussionPanel').hidden = true;
  document.getElementById('prayerRequestsPanel').hidden = false;
  await loadPrayerRequests();
  document.getElementById('prayerRequestText')?.focus();
});

document.getElementById('backFromPrayerRequestsBtn')?.addEventListener('click', () => {
  document.getElementById('prayerRequestsPanel').hidden = true;
  document.getElementById('otherMenu').hidden = false;
  document.getElementById('openPrayerRequestsBtn')?.focus();
});

document.getElementById('refreshPrayerRequestsBtn')?.addEventListener('click', loadPrayerRequests);

prayerRequestForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const nameInput = document.getElementById('prayerRequestName');
  const textInput = document.getElementById('prayerRequestText');
  const status = document.getElementById('prayerRequestStatus');
  const submitButton = document.getElementById('submitPrayerRequestBtn');
  const message = (textInput?.value || '').trim();
  const displayName = (nameInput?.value || '').trim().slice(0, 40);

  if (!message) {
    if (status) status.textContent = 'කරුණාකර යාච්ඤා ඉල්ලීම ලියන්න.';
    textInput?.focus();
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'පළ කරමින්...';
  if (status) status.textContent = 'ඔබගේ යාච්ඤා ඉල්ලීම සුරකිමින්...';

  try {
    const user = await connectFirebase();
    await addDoc(collection(db, 'prayerRequests'), {
      uid: user.uid,
      displayName: displayName || 'නම සඳහන් කර නැත',
      text: message.slice(0, 600),
      dateKey: getLocalDateKey(new Date()),
      createdAt: serverTimestamp()
    });
    textInput.value = '';
    if (status) status.textContent = 'ඔබගේ යාච්ඤා ඉල්ලීම සාර්ථකව පළ කළා. ස්තුතියි!';
    await loadPrayerRequests();
  } catch (error) {
    console.error('Could not publish prayer request:', error);
    if (status) status.textContent = 'යාච්ඤා ඉල්ලීම පළ කිරීමට නොහැකි විය. Firebase Firestore Rules අවසර අවශ්‍යයි.';
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'යාච්ඤා ඉල්ලීම පළ කරන්න';
  }
});

async function loadDailyDiscussions() {
  const list = document.getElementById('dailyDiscussionList');
  if (!list) return;
  list.textContent = 'අදහස් ලබාගනිමින්...';

  try {
    const currentUser = await connectFirebase();
    const isDiscussionAdmin = currentUser.uid === DAILY_DISCUSSION_ADMIN_UID;
    const discussionQuery = query(
      collection(db, 'dailyDiscussions'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snapshot = await getDocs(discussionQuery);
    list.innerHTML = '';

    if (!isDiscussionAdmin) {
      const adminHint = document.createElement('p');
      adminHint.style.cssText = 'margin:0 0 12px;padding:10px;border-radius:8px;background:#fff4df;color:#80521b;font-size:0.78rem;overflow-wrap:anywhere;';
      adminHint.textContent = 'Delete option පෙන්වීමට UID එක නොගැළපේ. මෙම App එකේ දැනට භාවිත වන UID: ' + currentUser.uid;
      list.appendChild(adminHint);
    }

    if (snapshot.empty) {
      const empty = document.createElement('p');
      empty.style.cssText = 'margin:0;color:#52695c;font-size:0.88rem;';
      empty.textContent = 'තවම අදහස් පළ කර නැත. ඔබගේ අදහස පළ කර සාකච්ඡාව ආරම්භ කරන්න.';
      list.appendChild(empty);
      return;
    }

    snapshot.forEach(item => {
      const data = item.data();
      const card = document.createElement('article');
      card.style.cssText = 'padding:12px;border:1px solid #d9e2dc;border-radius:12px;background:#ffffff;color:#24352c;';
      const header = document.createElement('div');
      header.style.cssText = 'display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;';
      const author = document.createElement('strong');
      author.textContent = data.displayName || 'නම සඳහන් කර නැත';
      const date = document.createElement('span');
      date.style.cssText = 'font-size:0.78rem;color:#6b7d72;';
      let dateLabel = data.dateKey || '';
      if (data.createdAt?.toDate) {
        dateLabel = data.createdAt.toDate().toLocaleString('si-LK', {
          dateStyle: 'medium',
          timeStyle: 'short'
        });
      }
      date.textContent = dateLabel;
      const message = document.createElement('p');
      message.style.cssText = 'margin:0;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.65;';
      message.textContent = data.text || '';
      const verse = document.createElement('div');
      verse.style.cssText = 'margin-top:8px;font-size:0.8rem;color:#52695c;';
      verse.textContent = data.verseRef ? 'අද පදය: ' + data.verseRef : '';
      header.append(author, date);
      card.append(header, message);
      if (data.verseRef) card.appendChild(verse);

      if (isDiscussionAdmin) {
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.textContent = 'මකන්න · Delete';
        deleteButton.style.cssText = 'margin-top:10px;padding:7px 12px;border:0;border-radius:8px;background:#8b2e2e;color:#ffffff;font:inherit;font-size:0.85rem;cursor:pointer;';
        deleteButton.addEventListener('click', async () => {
          if (!window.confirm('මෙම අදහස මකා දමන්නද?')) return;
          deleteButton.disabled = true;
          try {
            await deleteDoc(doc(db, 'dailyDiscussions', item.id));
            toast('අදහස මකා දමන ලදී · Discussion deleted');
            await loadDailyDiscussions();
          } catch (error) {
            console.error('Could not delete Daily Discussion:', error);
            toast('Delete අසාර්ථකයි: ' + (error.code || error.message || 'permission error'));
            deleteButton.disabled = false;
          }
        });
        card.appendChild(deleteButton);
      }

      list.appendChild(card);
    });
  } catch (error) {
    console.error('Could not load Daily Discussion:', error);
    list.textContent = 'අදහස් ලබාගැනීමට නොහැකි විය. Firebase Firestore Rules අවසර පරීක්ෂා කරන්න.';
  }
}

document.getElementById('openDailyDiscussionBtn')?.addEventListener('click', async () => {
  const menu = document.getElementById('otherMenu');
  const panel = document.getElementById('dailyDiscussionPanel');
  if (menu) menu.hidden = true;
  if (panel) panel.hidden = false;
  const currentRef = (activeVerse || today)?.ref || 'අද දවසේ බයිබල් පදය';
  const refEl = document.getElementById('discussionVerseReference');
  if (refEl) refEl.textContent = currentRef;
  await loadDailyDiscussions();
  document.getElementById('discussionText')?.focus();
});

document.getElementById('backToOtherMenuBtn')?.addEventListener('click', () => {
  document.getElementById('dailyDiscussionPanel').hidden = true;
  document.getElementById('otherMenu').hidden = false;
  document.getElementById('openDailyDiscussionBtn')?.focus();
});

document.getElementById('refreshDailyDiscussionsBtn')?.addEventListener('click', loadDailyDiscussions);

dailyDiscussionForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const nameInput = document.getElementById('discussionDisplayName');
  const textInput = document.getElementById('discussionText');
  const status = document.getElementById('dailyDiscussionStatus');
  const submitButton = document.getElementById('submitDailyDiscussionBtn');
  const message = (textInput?.value || '').trim();
  const displayName = (nameInput?.value || '').trim().slice(0, 40);

  if (!message) {
    if (status) status.textContent = 'කරුණාකර ඔබගේ අදහස ලියන්න.';
    textInput?.focus();
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'පළ කරමින්...';
  if (status) status.textContent = 'ඔබගේ අදහස සුරකිමින්...';

  try {
    const user = await connectFirebase();
    await addDoc(collection(db, 'dailyDiscussions'), {
      uid: user.uid,
      displayName: displayName || 'නම සඳහන් කර නැත',
      text: message.slice(0, 600),
      verseRef: (activeVerse || today)?.ref || '',
      dateKey: getLocalDateKey(new Date()),
      createdAt: serverTimestamp()
    });
    textInput.value = '';
    if (status) status.textContent = 'ඔබගේ අදහස සාර්ථකව පළ කළා. ස්තුතියි!';
    await loadDailyDiscussions();
  } catch (error) {
    console.error('Could not publish Daily Discussion:', error);
    if (status) status.textContent = 'අදහස පළ කිරීමට නොහැකි විය. Firebase Firestore Rules අවසර යාවත්කාලීන කළ යුතු විය හැකියි.';
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'අදහස පළ කරන්න';
  }
});

let currentVerseUtterance = null;

function stopVerseSpeech(clearStatus = false) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  currentVerseUtterance = null;
  const status = document.getElementById('verseAudioStatus');
  if (status) status.textContent = clearStatus ? '' : 'හඬ නවතා ඇත.';
}

function numberToSinhalaOrdinal(value) {
  const words = {
    1: 'පළමුවන', 2: 'දෙවන', 3: 'තුන්වන', 4: 'හතරවන', 5: 'පස්වන',
    6: 'හයවන', 7: 'හත්වන', 8: 'අටවන', 9: 'නවවන', 10: 'දහවන',
    11: 'එකොළොස්වන', 12: 'දොළොස්වන', 13: 'දහතුන්වන', 14: 'දහහතරවන',
    15: 'පහළොස්වන', 16: 'දහසයවන', 17: 'දහහත්වන', 18: 'දහඅටවන',
    19: 'දහනවවන', 20: 'විසිවන', 21: 'විසි එක්වන', 22: 'විසි දෙවන',
    23: 'විසි තුන්වන', 24: 'විසි හතරවන', 25: 'විසි පස්වන',
    26: 'විසි හයවන', 27: 'විසි හත්වන', 28: 'විසි අටවන',
    29: 'විසි නවවන', 30: 'තිස්වන', 31: 'තිස් එක්වන'
  };
  if (words[value]) return words[value];
  if (value >= 32 && value <= 99) {
    const tens = Math.floor(value / 10) * 10;
    const units = value % 10;
    const tensWords = {40:'හතළිස්', 50:'පනස්', 60:'හැට', 70:'හැත්තෑ', 80:'අසූ', 90:'අනූ'};
    const prefix = tensWords[tens] || ({30:'තිස්'}[tens]);
    if (!prefix) return String(value);
    if (!units) return prefix + 'වන';
    const unitWords = {1:'එක්',2:'දෙ',3:'තුන්',4:'හතර',5:'පහ',6:'හය',7:'හත්',8:'අට',9:'නව'};
    return prefix + ' ' + unitWords[units] + 'වන';
  }
  return String(value);
}

function getSinhalaSpokenReference(reference) {
  const books = {
    'Genesis':'උත්පත්ති', 'Exodus':'නික්මයාම', 'Leviticus':'ලෙවී කථාව',
    'Numbers':'ගණන් කථාව', 'Deuteronomy':'ද්විතීය කථාව',
    'Joshua':'යෝෂුවා', 'Judges':'විනිශ්චයකාරයන්ගේ පොත', 'Ruth':'රූත්',
    '1 Samuel':'පළමුවන සාමුවෙල්', '2 Samuel':'දෙවන සාමුවෙල්',
    '1 Kings':'පළමුවන රාජාවලිය', '2 Kings':'දෙවන රාජාවලිය',
    '1 Chronicles':'පළමුවන ලේකම්', '2 Chronicles':'දෙවන ලේකම්',
    'Ezra':'එස්රා', 'Nehemiah':'නෙහෙමියා', 'Esther':'එස්තර්',
    'Job':'යෝබ්', 'Psalm':'ගීතාවලිය', 'Psalms':'ගීතාවලිය',
    'Proverbs':'හිතෝපදේශ', 'Ecclesiastes':'දේශනාකාරයා', 'Song of Solomon':'සලමොන්ගේ ගීතිකාව',
    'Isaiah':'යෙසායා', 'Jeremiah':'යෙරෙමියා', 'Lamentations':'විලාප ගී',
    'Ezekiel':'එසකියෙල්', 'Daniel':'දානියෙල්', 'Hosea':'හොෂෙයා',
    'Joel':'යෝවෙල්', 'Amos':'ආමොස්', 'Obadiah':'ඔබදියා', 'Jonah':'යෝනා',
    'Micah':'මීකා', 'Nahum':'නාහුම්', 'Habakkuk':'හබක්කුක්',
    'Zephaniah':'ශෙපනියා', 'Haggai':'හග්ගයි', 'Zechariah':'සෙකරියා',
    'Malachi':'මලාකි', 'Matthew':'මතෙව්', 'Mark':'මාර්ක්', 'Luke':'ලූක්',
    'John':'යොහන්', 'Acts':'ක්‍රියා', 'Romans':'රෝම',
    '1 Corinthians':'පළමුවන කොරින්ති', '2 Corinthians':'දෙවන කොරින්ති',
    'Galatians':'ගලාති', 'Ephesians':'එපීස', 'Philippians':'පිලිප්පි',
    'Colossians':'කොලොස්සි', '1 Thessalonians':'පළමුවන තෙසලෝනික',
    '2 Thessalonians':'දෙවන තෙසලෝනික', '1 Timothy':'පළමුවන තිමෝති',
    '2 Timothy':'දෙවන තිමෝති', 'Titus':'තීතස්', 'Philemon':'පිලෙමොන්',
    'Hebrews':'හෙබ්‍රෙව්', 'James':'යාකොබ්', '1 Peter':'පළමුවන පේතෘස්',
    '2 Peter':'දෙවන පේතෘස්', '1 John':'පළමුවන යොහන්',
    '2 John':'දෙවන යොහන්', '3 John':'තුන්වන යොහන්',
    'Jude':'යූදස්', 'Revelation':'එළිදරව්'
  };

  const match = String(reference || '').trim().match(/^(.+?)\s+(\d+):(\d+)(?:\s*[–-]\s*(\d+))?$/);
  if (!match) return String(reference || '');
  const book = books[match[1]] || match[1];
  const chapter = numberToSinhalaOrdinal(Number(match[2]));
  const verseStart = numberToSinhalaOrdinal(Number(match[3]));
  const verseEnd = match[4] ? numberToSinhalaOrdinal(Number(match[4])) : null;
  const verseText = verseEnd
    ? `${verseStart} සිට ${verseEnd} පදය දක්වා`
    : `${verseStart} පදය`;
  return `${book} පොත, ${chapter} පරිච්ඡේදය, ${verseText}`;
}

function speakActiveVerse() {
  const verse = activeVerse || today;
  const status = document.getElementById('verseAudioStatus');

  if (!verse?.si) {
    if (status) status.textContent = 'සවන් දීමට බයිබල් පදයක් නොමැත.';
    return;
  }

  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    if (status) status.textContent = 'මෙම උපකරණයේ හඬ කියවීමේ පහසුකම නොමැත.';
    return;
  }

  window.speechSynthesis.cancel();

  const voice = window.speechSynthesis.getVoices()
    .find(item => /^si([-_]|$)/i.test(item.lang || ''));

  // Read the introduction and reference first, then start the verse
  // as a separate utterance for better compatibility with Android TTS.
  const referenceUtterance = new SpeechSynthesisUtterance(
    `අද දවසේ බයිබල් පදයයි. ${getSinhalaSpokenReference(verse.ref)}.`
  );
  referenceUtterance.lang = 'si-LK';
  referenceUtterance.rate = 0.78;
  referenceUtterance.pitch = 1.08;
  if (voice) referenceUtterance.voice = voice;

  const verseUtterance = new SpeechSynthesisUtterance(verse.si);
  verseUtterance.lang = 'si-LK';
  verseUtterance.rate = 0.78;
  verseUtterance.pitch = 1.08;
  if (voice) verseUtterance.voice = voice;

  referenceUtterance.onstart = () => {
    if (status) status.textContent = 'අද දවසේ බයිබල් පදයේ යොමුව කියවමින්...';
  };

  referenceUtterance.onend = () => {
    if (currentVerseUtterance !== referenceUtterance) return;
    currentVerseUtterance = verseUtterance;
    if (status) status.textContent = 'දැන් බයිබල් පදය කියවමින්...';
    window.speechSynthesis.speak(verseUtterance);
  };

  referenceUtterance.onerror = () => {
    if (currentVerseUtterance !== referenceUtterance) return;
    currentVerseUtterance = null;
    if (status) status.textContent = 'පදයේ යොමුව කියවීමට නොහැකි විය. Text-to-Speech සැකසුම් පරීක්ෂා කරන්න.';
  };

  verseUtterance.onstart = () => {
    if (status) status.textContent = 'බයිබල් පදයට සවන් දෙමින්...';
  };
  verseUtterance.onend = () => {
    if (currentVerseUtterance !== verseUtterance) return;
    currentVerseUtterance = null;
    if (status) status.textContent = 'සවන් දීම අවසන්.';
  };
  verseUtterance.onerror = () => {
    if (currentVerseUtterance !== verseUtterance) return;
    currentVerseUtterance = null;
    if (status) status.textContent = 'බයිබල් පදය කියවීමට නොහැකි විය. Android Text-to-Speech හි සිංහල හඬ පරීක්ෂා කරන්න.';
  };

  currentVerseUtterance = referenceUtterance;
  window.speechSynthesis.speak(referenceUtterance);
}

document.getElementById('listenVerseBtn')?.addEventListener('click', speakActiveVerse);

document.getElementById('pauseVerseBtn')?.addEventListener('click', () => {
  if (!('speechSynthesis' in window)) return;
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
    const status = document.getElementById('verseAudioStatus');
    if (status) status.textContent = 'නැවත සවන් දෙමින්...';
  } else if (window.speechSynthesis.speaking) {
    window.speechSynthesis.pause();
    const status = document.getElementById('verseAudioStatus');
    if (status) status.textContent = 'විරාම කර ඇත.';
  }
});

document.getElementById('stopVerseBtn')?.addEventListener('click', () => {
  stopVerseSpeech(false);
});

function displayVerse(verse) {
  if (!verse) return;
  stopVerseSpeech(true);

  const refEl = document.getElementById('reference');
  const siEl = document.getElementById('sinhala');
  const enEl = document.getElementById('english');
  const meaningSiEl = document.getElementById('meaningSi');
  const meaningEnEl = document.getElementById('meaningEn');
  const relatedEl = document.getElementById('related');

  if (refEl) refEl.textContent = verse.ref;
  const plannedPassage = Boolean(verse.readingPlanUrl);
  let planLink = document.getElementById('readingPlanMainPassage');
  if (plannedPassage) {
    // Do not embed YouVersion: its cross-origin cookie notice cannot be hidden by this app.
    // Show a clean in-app link instead, opening the exact passage in a new tab.
    if (!planLink) {
      planLink = document.createElement('a');
      planLink.id = 'readingPlanMainPassage';
      planLink.target = '_blank';
      planLink.rel = 'noopener noreferrer';
      planLink.textContent = 'බයිබල් පාඨය කියවන්න';
      planLink.style.cssText = 'display:block;width:fit-content;max-width:100%;box-sizing:border-box;text-align:center;text-decoration:none;border:1px solid #c39a54;border-radius:12px;padding:12px 18px;background:#20382e;color:#fff;font-weight:600;margin:0 0 14px;';
      if (siEl) siEl.insertAdjacentElement('afterend', planLink);
    }
    planLink.href = verse.readingPlanUrl;
    if (siEl) siEl.style.display = 'none';
    if (enEl) enEl.style.display = 'none';
    const audioControls = document.getElementById('verseAudioControls');
    const audioStatus = document.getElementById('verseAudioStatus');
    if (audioControls) audioControls.style.display = 'none';
    if (audioStatus) audioStatus.style.display = 'none';
  } else {
    if (planLink) planLink.remove();
    if (siEl) { siEl.style.display = ''; siEl.textContent = `“${verse.si}”`; }
    if (enEl) { enEl.style.display = ''; enEl.textContent = `“${verse.en || ''}”`; }
    const audioControls = document.getElementById('verseAudioControls');
    const audioStatus = document.getElementById('verseAudioStatus');
    if (audioControls) audioControls.style.display = '';
    if (audioStatus) audioStatus.style.display = '';
  }
  drawVerseImage(verse);
  if (meaningSiEl) meaningSiEl.textContent = verse.meaningSi || '';
  if (meaningEnEl) meaningEnEl.textContent = verse.meaningEn || '';

  if (relatedEl) {
    const relatedList = Array.isArray(verse.related) ? verse.related : [];
    relatedEl.innerHTML = '';

    relatedList.forEach(([ref, description]) => {
      // Use the complete Sinhala verse from the app's verse library when available.
      // Keep the existing Sinhala text as a fallback for older/custom related entries.
      const savedVerse = getAllVerses().find(item => item.ref === ref);
      const fullSinhalaText = savedVerse?.si || description || '';

      const item = document.createElement('div');
      item.style.marginBottom = '10px';

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'related-verse-button';
      button.textContent = ref + ' — සම්පූර්ණ පදය කියවන්න';
      button.style.cssText = 'display:block;width:100%;text-align:left;padding:11px 14px;border-radius:12px;border:1px solid #d5dfd8;background:#f3f7f4;color:#172d22;font-family:inherit;font-weight:600;cursor:pointer;';

      const verseText = document.createElement('div');
      verseText.textContent = fullSinhalaText;
      verseText.style.cssText = 'display:none;white-space:pre-wrap;margin-top:8px;padding:10px 14px;border-radius:12px;background:#eef3ef;line-height:1.8;color:#3d5448;';

      button.addEventListener('click', () => {
        const isHidden = verseText.style.display === 'none';
        verseText.style.display = isHidden ? 'block' : 'none';
        button.textContent = ref + (isHidden ? ' — පදය සඟවන්න' : ' — සම්පූර්ණ පදය කියවන්න');
      });

      item.appendChild(button);
      item.appendChild(verseText);
      relatedEl.appendChild(item);
    });
  }
}

function getReadingPlan2027VerseForDate(date = localDate) {
  if (date.getFullYear() !== 2027 || date.getMonth() < 0 || date.getMonth() > 5) return null;
  const month = readingPlan2027[date.getMonth()];
  const item = month?.items.find(entry => Number(entry.day) === date.getDate());
  if (!item) return null;
  return {
    ref: item.ref,
    si: '',
    en: '',
    meaningSi: item.title + ' · ' + month.theme,
    meaningEn: '2027 දිනපතා බයිබල් කියවීමේ සැලැස්ම',
    related: [],
    readingPlanUrl: getReadingPlan2027BibleUrl(item.ref)
  };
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

  const currentDecDay = localDate.getMonth() === 11
    ? localDate.getDate()
    : null;

  listEl.innerHTML = decVerses.map((verse, idx) => {
    const dayNum = verse.day || (idx + 1);
    const isTodayBtn = Number(dayNum) === Number(currentDecDay);
    const bg = isTodayBtn ? '#1d3b2b' : '#f3f7f4';
    const fg = isTodayBtn ? '#ffffff' : '#172d22';

    return `
      <button type="button"
        class="dec-verse-button"
        data-day="${dayNum}"
        data-ref="${verse.ref}"
        style="display:block;width:100%;text-align:left;margin-bottom:10px;padding:12px 14px;border-radius:12px;border:1px solid #d5dfd8;background:${bg};color:${fg};font-family:inherit;font-weight:600;cursor:pointer;">
        December ${dayNum} — ${verse.ref}
      </button>
    `;
  }).join('');

  listEl.querySelectorAll('.dec-verse-button').forEach(btn => {
    btn.addEventListener('click', () => {
      const selected = decVerses.find(v =>
        Number(v.day) === Number(btn.dataset.day) &&
        v.ref === btn.dataset.ref
      );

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
  title.textContent = month.name + ' 2027';
  theme.textContent = 'මාසික තේමාව: ' + month.theme;
  tabs.innerHTML = readingPlan2027.map((item, index) => `
    <button type="button" data-month-index="${index}" aria-pressed="${index === monthIndex}"
      style="border:1px solid #cbd8ce;border-radius:999px;padding:8px 12px;background:${index === monthIndex ? '#1d3b2b' : '#fff'};color:${index === monthIndex ? '#fff' : '#1d3b2b'};font:inherit;font-size:.8rem;font-weight:700;cursor:pointer;"> ${item.name} </button>`).join('');
  list.innerHTML = month.items.map((item, index) => {
    const bibleUrl = getReadingPlan2027BibleUrl(item.ref);
    return `
      <article style="border:1px solid #e0e7e1;border-radius:12px;background:#fffefa;margin-bottom:8px;overflow:hidden;">
        <button type="button" class="reading-plan-2027-verse-toggle" data-verse-index="${index}"
          aria-expanded="false"
          style="display:flex;width:100%;gap:12px;align-items:flex-start;padding:11px 12px;border:0;background:transparent;text-align:left;color:inherit;font:inherit;cursor:pointer;">
          <span style="flex:0 0 34px;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#eaf0e9;color:#1d3b2b;font-weight:800;">${item.day}</span>
          <span style="min-width:0;flex:1;">
            <strong style="display:block;color:#1d3b2b;">${item.ref}</strong>
            <span style="display:block;color:#52695c;font-size:.86rem;">${item.title}</span>
            <span class="reading-plan-2027-toggle-label" style="display:inline-block;margin-top:5px;color:#8a6735;font-size:.78rem;font-weight:700;">පදය මෙතැනින් කියවන්න ↓</span>
          </span>
        </button>
        <div class="reading-plan-2027-verse-panel" hidden style="padding:0 10px 10px;">
          <iframe title="${item.ref} – Sinhala Revised Old Version" src="about:blank" data-src="${bibleUrl}"
            loading="lazy" referrerpolicy="strict-origin-when-cross-origin"
            style="display:block;width:100%;height:360px;border:1px solid #d9e2dc;border-radius:10px;background:#fff;"></iframe>
          <p style="margin:7px 3px 0;color:#64746a;font-size:.75rem;">YouVersion SROV 1995 · අදාළ පදය පමණි</p>
        </div>
      </article>`;
  }).join('');
  list.querySelectorAll('.reading-plan-2027-verse-toggle').forEach(button => {
    button.addEventListener('click', () => {
      const article = button.closest('article');
      const panel = article.querySelector('.reading-plan-2027-verse-panel');
      const iframe = panel.querySelector('iframe');
      const isOpen = !panel.hidden;
      panel.hidden = isOpen;
      button.setAttribute('aria-expanded', String(!isOpen));
      const label = button.querySelector('.reading-plan-2027-toggle-label');
      if (label) label.textContent = isOpen ? 'පදය මෙතැනින් කියවන්න ↓' : 'පදය වසන්න ↑';
      if (!isOpen && iframe.src === 'about:blank') iframe.src = iframe.dataset.src;
    });
  });
  tabs.querySelectorAll('[data-month-index]').forEach(button => button.addEventListener('click', () => render2027ReadingPlan(Number(button.dataset.monthIndex))));
}
const readingPlan2027Button = document.getElementById('openReadingPlan2027Btn');
const readingPlan2027Modal = document.getElementById('readingPlan2027Modal');
if (readingPlan2027Button && readingPlan2027Modal) {
  readingPlan2027Button.addEventListener('click', () => {
    readingPlan2027Modal.hidden = false;
    const currentMonth = new Date().getFullYear() === 2027 ? Math.min(5, Math.max(0, new Date().getMonth())) : 0;
    render2027ReadingPlan(currentMonth);
  });
  document.getElementById('closeReadingPlan2027Btn')?.addEventListener('click', () => { readingPlan2027Modal.hidden = true; });
  readingPlan2027Modal.addEventListener('click', event => { if (event.target === readingPlan2027Modal) readingPlan2027Modal.hidden = true; });
}

const today = resolveDefaultVerse();
activeVerse = today;
displayVerse(activeVerse);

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
    return Array.isArray(dates)
      ? [...new Set(dates.filter(value => /^\d{4}-\d{2}-\d{2}$/.test(value)))].sort()
      : [];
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

function renderReadingStreak() {
  const currentEl = document.getElementById('currentReadingStreak');
  const bestEl = document.getElementById('bestReadingStreak');
  const weekEl = document.getElementById('readingStreakWeek');
  const button = document.getElementById('markVerseReadBtn');
  const status = document.getElementById('readingStreakStatus');
  if (!currentEl || !bestEl || !weekEl || !button || !status) return;

  const { current, best, todayKey, dateSet } = calculateReadingStreaks(getReadingDates());
  currentEl.textContent = String(current);
  bestEl.textContent = String(best);

  const dayNames = ['ඉ', 'ස', 'අ', 'බ', 'බ්‍ර', 'සි', 'සෙ'];
  weekEl.innerHTML = '';
  for (let offset = 6; offset >= 0; offset--) {
    const date = shiftLocalDate(new Date(), -offset);
    const key = getLocalDateKey(date);
    const done = dateSet.has(key);
    const item = document.createElement('div');
    item.style.cssText = 'flex:1;min-width:0;text-align:center;';
    const circle = document.createElement('div');
    circle.textContent = done ? '✓' : '·';
    circle.style.cssText = `width:30px;height:30px;margin:0 auto 4px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;background:${done ? '#1d3b2b' : '#e8eee9'};color:${done ? '#ffffff' : '#819187'};`;
    const label = document.createElement('span');
    label.textContent = dayNames[date.getDay()];
    label.style.cssText = 'font-size:0.72rem;color:#52695c;';
    item.append(circle, label);
    weekEl.appendChild(item);
  }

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

async function saveReadingDatesToCloud(dates) {
  const user = await connectFirebase();
  const streakRef = doc(db, 'users', user.uid, 'readingStreak', 'main');
  await setDoc(streakRef, { dates, schemaVersion: 1, updatedAt: serverTimestamp() }, { merge: true });
}

async function syncReadingStreakFromCloud() {
  const status = document.getElementById('readingStreakStatus');
  try {
    const user = await connectFirebase();
    const streakRef = doc(db, 'users', user.uid, 'readingStreak', 'main');
    const snapshot = await getDoc(streakRef);
    const localDates = getReadingDates();
    const cloudDates = snapshot.exists() && Array.isArray(snapshot.data().dates)
      ? snapshot.data().dates.filter(value => /^\\d{4}-\\d{2}-\\d{2}$/.test(value))
      : [];
    // Merge so the first cloud sync migrates existing local history without overwriting cloud history.
    const mergedDates = [...new Set([...cloudDates, ...localDates])].sort();
    writeReadingDatesLocally(mergedDates);
    if (!snapshot.exists() || mergedDates.length !== cloudDates.length) {
      await saveReadingDatesToCloud(mergedDates);
    }
    renderReadingStreak();
    if (status) status.textContent = 'Reading History Cloud එකට Sync කර ඇත.';
  } catch (error) {
    console.error('Reading streak cloud sync failed:', error);
    renderReadingStreak();
    if (status) status.textContent = 'Cloud Sync තාවකාලිකව අසාර්ථකයි. Internet සහ Firebase Rules පරීක්ෂා කරන්න.';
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
  try {
    await saveReadingDatesToCloud(dates);
    if (status) status.textContent = 'අද කියවීම Firebase Cloud එකට සුරක්ෂිතව Save කළා.';
  } catch (error) {
    console.error('Could not save reading streak to Firebase:', error);
    if (status) status.textContent = 'Device එකේ Save කළා. Cloud Sync සඳහා Internet / Firebase Rules පරීක්ෂා කරන්න.';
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
  if (auth.currentUser) return auth.currentUser;
  if (currentUser) return currentUser;
  if (firebaseConnectPromise) return firebaseConnectPromise;

  firebaseConnectPromise = signInAnonymously(auth)
    .then(result => {
      currentUser = result.user;
      return currentUser;
    })
    .finally(() => {
      firebaseConnectPromise = null;
    });
  return firebaseConnectPromise;
}

// Restore existing cloud history and migrate this browser's previous local history.
connectFirebase()
  .then(() => syncReadingStreakFromCloud())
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

async function enableDailyNotifications() {
  const button = document.getElementById('enableNotificationsBtn');
  const status = document.getElementById('notificationStatus');

  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    if (status) status.textContent = 'මෙම browser එකේ notifications සහාය නොදක්වයි.';
    return;
  }

  if (button) {
    button.disabled = true;
    button.textContent = 'Enabling...';
  }

  try {
    const permission = await Notification.requestPermission();

    if (permission !== 'granted') {
      if (status) status.textContent = 'Notifications අවසරය ලබා දී නැත. Browser settings වලින් අවසර දෙන්න.';
      return;
    }

    const messaging = await messagingInstancePromise;
    if (!messaging) {
      if (status) status.textContent = 'මෙම browser එකේ Firebase notifications සහාය නොදක්වයි.';
      return;
    }

    const registration = await navigator.serviceWorker.ready;
    const token = await getToken(messaging, {
      vapidKey: VAPID_PUBLIC_KEY,
      serviceWorkerRegistration: registration
    });

    if (!token) {
      if (status) status.textContent = 'Notification token එක ලබාගත නොහැකි විය.';
      return;
    }

    const user = await connectFirebase();
    await setDoc(doc(db, 'notificationTokens', user.uid), {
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
    }, { merge: true });

    if (status) status.textContent = 'දිනපතා දැනුම්දීම් සක්‍රියයි · Daily notifications enabled.';
    if (button) button.textContent = 'Notifications Enabled';

    onMessage(messaging, payload => {
      const title = payload.notification?.title || 'Daily Word';
      const body = payload.notification?.body || 'අද දවසේ දේව වචනය කියවන්න.';
      toast(title + ' — ' + body);
    });
  } catch (error) {
    console.error('Unable to enable notifications:', error);
    if (status) status.textContent = 'සක්‍රිය කළ නොහැක. නැවත උත්සාහ කරන්න.';
    if (button) button.textContent = 'Enable Daily Notifications';
  } finally {
    if (button && button.textContent === 'Enabling...') {
      button.disabled = false;
      button.textContent = 'Enable Daily Notifications';
    } else if (button && button.textContent !== 'Notifications Enabled') {
      button.disabled = false;
    }
  }
}

document.getElementById('enableNotificationsBtn')?.addEventListener('click', enableDailyNotifications);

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

    const reflectionsRef = collection(
      db,
      'users',
      user.uid,
      'reflections'
    );

    const historyQuery = query(
      reflectionsRef,
      orderBy('updatedAt', 'desc')
    );

    const snapshot = await getDocs(historyQuery);

    if (snapshot.empty) {
      historyElement.innerHTML +=
        '<p style="color:#52695c;">තවම සුරැකි සටහන් නැත. · No saved reflections yet.</p>';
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
      heading.textContent =
        data.verseRef || 'සුරැකි සටහන · Saved reflection';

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

          localStorage.removeItem(
            'dailyword-reflection-' + (data.verseRef || '')
          );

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
    historyElement.innerHTML +=
      '<p style="color:#a33;">Reflection History load කිරීමට නොහැක.</p>';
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
      note.style.cssText = 'margin:6px 0 0;white-space:pre-wrap;color:#3d5448;';
      note.textContent = entry.reflection || 'සටහනක් ඇතුළත් කර නැත.';
      card.append(heading, note);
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
    await loadReflectionHistory();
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
      await loadDailyDiscussions();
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

renderFavorites();
renderDecemberList();
startLiveCustomVersesSync();
setupAdminPanel();
loadReflectionForRef((activeVerse || today).ref);
