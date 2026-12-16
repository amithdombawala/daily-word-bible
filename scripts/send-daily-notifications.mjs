import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";

const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
if (!serviceAccountJson) {
  throw new Error("Missing FIREBASE_SERVICE_ACCOUNT_JSON GitHub secret.");
}

const serviceAccount = JSON.parse(serviceAccountJson);
const app = initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore(app);
const messaging = getMessaging(app);

const appUrl = "https://amithdombawala.github.io/daily-word-bible/";
const testOnly = process.env.TEST_ONLY === "true";
const snapshot = testOnly
  ? await db.collection("notificationTokens").where("testTarget", "==", true).get()
  : await db.collection("notificationTokens").get();

if (testOnly && snapshot.empty) {
  throw new Error("No phone is marked for a test. Open the app using the test-preparation link first.");
}

if (snapshot.empty) {
  console.log("No registered notification tokens. Nothing to send.");
  process.exit(0);
}

const entries = snapshot.docs
  .map((doc) => ({ ref: doc.ref, token: doc.data().token, deviceInfo: doc.data().deviceInfo || null, serviceWorkerScope: doc.data().serviceWorkerScope || null }))
  .filter((entry) => typeof entry.token === "string" && entry.token.length > 0);

console.log(`Found ${entries.length} notification token(s).`);
entries.forEach((entry, index) => {
  const info = entry.deviceInfo || {};
  console.log(`Token ${index + 1}: standalone=${info.standalone ?? 'unknown'}, platform=${info.platform || 'unknown'}, userAgent=${info.userAgent || 'unknown'}, scope=${entry.serviceWorkerScope || 'unknown'}`);
});

for (let start = 0; start < entries.length; start += 500) {
  const batch = entries.slice(start, start + 500);
  const result = await messaging.sendEachForMulticast({
    tokens: batch.map((entry) => entry.token),
    notification: {
      title: testOnly ? "Daily Word · Test Notification" : "Daily Word · අද දවසේ දේව වචනය",
      body: testOnly ? "ඔබගේ phone එකට test notification එක සාර්ථකව ලැබුණා!" : "අද දවසේ බයිබල් පදය කියවීමට Daily Word විවෘත කරන්න."
    },
    data: { url: appUrl },
    webpush: {
      headers: { Urgency: "high", TTL: "86400" },
      fcmOptions: { link: appUrl },
      notification: {
        icon: `${appUrl}icon-192.png`,
        badge: `${appUrl}icon-192.png`
      }
    }
  });

  const invalidRefs = [];
  result.responses.forEach((response, index) => {
    console.log(`Token ${start + index + 1} delivery: ${response.success ? 'ACCEPTED_BY_FCM' : 'FAILED'}${response.error?.code ? ' (' + response.error.code + ')' : ''}`);
    if (!response.success) {
      const code = response.error?.code || "";
      console.error("FCM send failed:", code, response.error?.message || "");
      if (
        code.includes("registration-token-not-registered") ||
        code.includes("invalid-registration-token")
      ) {
        invalidRefs.push(batch[index].ref);
      }
    }
  });

  if (invalidRefs.length) {
    const writeBatch = db.batch();
    invalidRefs.forEach((ref) => writeBatch.delete(ref));
    await writeBatch.commit();
    console.log(`Removed ${invalidRefs.length} expired token(s).`);
  }

  console.log(`Sent ${result.successCount}; failed ${result.failureCount}.`);
}

console.log("Daily Word notification run completed.");
