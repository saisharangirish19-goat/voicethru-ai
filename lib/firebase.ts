import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAihKMLLq9sTvbFGyYBsdFzkGQzAl1ZzGU",
  authDomain: "voicethru-ai.firebaseapp.com",
  projectId: "voicethru-ai",
  storageBucket: "voicethru-ai.firebasestorage.app",
  messagingSenderId: "1045332887797",
  appId: "1:1045332887797:web:8fe43fda786d8dc4ce1dbc",
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const db = getFirestore(app);
