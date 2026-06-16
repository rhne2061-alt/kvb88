import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { env } from "./env";

let firestore: ReturnType<typeof getFirestore> | null = null;
let storage: ReturnType<typeof getStorage> | null = null;

export const initFirebaseAdmin = (): void => {
  try {
    if (getApps().length > 0) {
      console.log("Firebase Admin already initialized");
      firestore = getFirestore();
      storage = getStorage();
      return;
    }

    const serviceAccount = JSON.parse(env.FIREBASE_ADMIN_KEY);
    const app = initializeApp({
      credential: cert(serviceAccount),
      storageBucket: "ai-studio-applet-webapp-f2e41.appspot.com"
    });
    
    firestore = getFirestore(app);
    storage = getStorage(app);
    console.log("Firebase Admin initialized successfully");
  } catch (error) {
    console.error("Failed to initialize Firebase Admin:", error);
    throw error;
  }
};

export const getFirestoreInstance = (): ReturnType<typeof getFirestore> => {
  if (!firestore) {
    throw new Error("Firebase Admin not initialized");
  }
  return firestore;
};

export const getStorageInstance = (): ReturnType<typeof getStorage> => {
  if (!storage) {
    throw new Error("Firebase Admin not initialized");
  }
  return storage;
};