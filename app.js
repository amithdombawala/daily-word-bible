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
  return [...verses, ...customCloudVerses]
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
