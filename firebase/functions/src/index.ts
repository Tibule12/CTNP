import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { onCall, HttpsError } from "firebase-functions/v2/https";

initializeApp();

const db = getFirestore();

export const allocateTodayCapacity = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Admin login is required.");
  }

  const queueId = String(request.data.queueId ?? "");
  const capacity = Number(request.data.capacity ?? 0);

  if (!queueId || !Number.isInteger(capacity) || capacity < 1) {
    throw new HttpsError("invalid-argument", "queueId and capacity are required.");
  }

  const queueRef = db.collection("queues").doc(queueId);
  const entriesRef = queueRef.collection("entries");
  const waiting = await entriesRef
    .where("status", "==", "waiting")
    .orderBy("queueNumber", "asc")
    .limit(capacity)
    .get();

  const batch = db.batch();
  const selectedTokens: string[] = [];

  waiting.docs.forEach((doc) => {
    const data = doc.data();
    if (typeof data.fcmToken === "string") selectedTokens.push(data.fcmToken);
    batch.update(doc.ref, {
      status: "selected",
      selectedAt: FieldValue.serverTimestamp(),
    });
  });

  batch.update(queueRef, {
    lastAllocatedAt: FieldValue.serverTimestamp(),
  });

  await batch.commit();

  if (selectedTokens.length) {
    await getMessaging().sendEachForMulticast({
      tokens: selectedTokens,
      notification: {
        title: "CTNP queue update",
        body: "Congratulations. You have been selected for today's service session. Please report during the service window.",
      },
    });
  }

  return {
    selected: waiting.size,
  };
});
