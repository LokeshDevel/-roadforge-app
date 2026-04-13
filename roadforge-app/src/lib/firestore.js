// ============================================================
// RoadForge — Firestore Helpers
// ============================================================

import {
  doc,
  getDoc,
  setDoc,
  addDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  collection,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

/**
 * Creates a user document in Firestore on first login.
 * If the user doc already exists, it does nothing.
 */
export async function createUserDocument(user) {
  if (!user) return;

  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      displayName: user.displayName || '',
      email: user.email || '',
      photoURL: user.photoURL || '',
      createdAt: serverTimestamp(),
    });
  }

  return userRef;
}

/**
 * Saves a generated roadmap to Firestore.
 * Returns the document ID.
 */
export async function saveRoadmap(uid, roadmapData) {
  const roadmapsRef = collection(db, 'users', uid, 'roadmaps');

  const docRef = await addDoc(roadmapsRef, {
    ...roadmapData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Fetches all roadmaps for a user (max 10, newest first).
 */
export async function getUserRoadmaps(uid) {
  const roadmapsRef = collection(db, 'users', uid, 'roadmaps');
  const q = query(roadmapsRef, orderBy('createdAt', 'desc'), limit(10));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

/**
 * Fetches a single roadmap by ID.
 */
export async function getRoadmap(uid, roadmapId) {
  const roadmapRef = doc(db, 'users', uid, 'roadmaps', roadmapId);
  const snap = await getDoc(roadmapRef);

  if (!snap.exists()) {
    throw new Error('Roadmap not found');
  }

  return { id: snap.id, ...snap.data() };
}

/**
 * Updates an existing roadmap (for regeneration).
 */
export async function updateRoadmap(uid, roadmapId, roadmapData) {
  const roadmapRef = doc(db, 'users', uid, 'roadmaps', roadmapId);

  await updateDoc(roadmapRef, {
    ...roadmapData,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Deletes a roadmap.
 */
export async function deleteRoadmap(uid, roadmapId) {
  const roadmapRef = doc(db, 'users', uid, 'roadmaps', roadmapId);
  await deleteDoc(roadmapRef);
}

/**
 * Fetches a roadmap for public view (searches across all users).
 * This requires a separate top-level collection or security rule.
 * For MVP, we'll store a copy in a public 'shared_roadmaps' collection.
 */
export async function getPublicRoadmap(roadmapId) {
  const roadmapRef = doc(db, 'shared_roadmaps', roadmapId);
  const snap = await getDoc(roadmapRef);

  if (!snap.exists()) {
    throw new Error('Shared roadmap not found');
  }

  return { id: snap.id, ...snap.data() };
}

/**
 * Publishes a roadmap to the shared collection.
 */
export async function publishRoadmap(uid, roadmapId, roadmapData) {
  const sharedRef = doc(db, 'shared_roadmaps', roadmapId);

  await setDoc(sharedRef, {
    ...roadmapData,
    ownerUid: uid,
    sharedAt: serverTimestamp(),
  });
}
