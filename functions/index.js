const { onSchedule } = require("firebase-functions/v2/scheduler");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { getMessaging } = require("firebase-admin/messaging");

initializeApp();

const db = getFirestore();

exports.sendDailyWordNotification = onSchedule(
  {
    schedule: "1 0 * * *",
    timeZone: "Asia/Colombo",
    region: "asia-south1"
  },
  async () => {
    const snapshot = await db.collection("notificationTokens").get();
    if (snapshot.empty) {
      console.log("No notification tokens registered.");
      return;
    }

    const docs = snapshot.docs;
    const entries = docs
      .map(document => ({ ref: document.ref, token: document.data().token }))
      .filter(entry => typeof entry.token === "string" && entry.token.length > 0);

    for (let start = 0; start < entries.length; start += 500) {
      const batch = entries.slice(start, start + 500);
      const response = await getMessaging().sendEachForMulticast({
        tokens: batch.map(entry => entry.token),
        notification: {
          title: "Daily Word · අද දවසේ දේව වචනය",
          body: "අද දවසේ බයිබල් පදය කියවීමට Daily Word විවෘත කරන්න."
        },
        data: { url: "https://amithdombawala.github.io/daily-word-bible/" },
        webpush: {
          fcmOptions: {
            link: "https://amithdombawala.github.io/daily-word-bible/"
          }
        }
      });

      const invalidRefs = [];
      response.responses.forEach((result, index) => {
        if (!result.success) {
          const code = result.error?.code || "";
          if (
            code.includes("registration-token-not-registered") ||
            code.includes("invalid-registration-token")
          ) {
            invalidRefs.push(batch[index].ref);
          } else {
            console.error("Notification send failed:", code, result.error?.message);
          }
        }
      });

      if (invalidRefs.length) {
        const writeBatch = db.batch();
        invalidRefs.forEach(ref => writeBatch.delete(ref));
        await writeBatch.commit();
      }
    }
  }
);
