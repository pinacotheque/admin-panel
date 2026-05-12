import admin from 'firebase-admin';
import { config } from './index.js';

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: config.firebase.projectId,
      privateKey: config.firebase.privateKey,
      clientEmail: config.firebase.clientEmail,
    }),
  });
}
export const db = admin.firestore();
export const auth = admin.auth();