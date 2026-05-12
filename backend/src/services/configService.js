import { db } from '../config/firebase.js';

const collection = db.collection('config');

export const getConfig = async (key) => {
    try {
        const snapshot = await collection.get();
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting the configs:', error);
        throw error;
    }
}

export const createConfig = async (data) => {
    const now = Date.now();
    const docRef = await collection.add({
        ...data,
        createdAt: now,
        updatedAt: now
    });
    return { id: docRef.id, ...data, createdAt: now, updatedAt: now };
}

// Conflict management handled here
export const updateConfig = async (id, updatedData, lastUpdated) => {
    const configRef = collection.doc(id);
    const now = Date.now();

    await db.runTransaction(async (transaction) => {
        const doc = await transaction.get(configRef);
        if (!doc.exists) {
            throw new Error('Config not found');
        }

        if (doc.data().updatedAt !== lastUpdated) {
            throw new Error('Conflict detected');
        }

        transaction.update(configRef, {
            ...updatedData,
            updatedAt: now
        });
    });

    return { id, ...updatedData, updatedAt: now };
}

export const deleteConfig = async (id) => {
    const docRef = collection.doc(id);
    const doc = await docRef.get();
    if (!doc.exists) {
        const error = new Error('Config not found');
        error.status = 404;
        throw error;
    }
    await docRef.delete();
    return { id };
}

export const getServingConfig = async (countryCode) => {
    const snapshot = await collection.get();
    const result = {};

    snapshot.docs.forEach(doc => {
        const data = doc.data();
        const audience = countryCode
            ? data.countryAudience?.find(o => o.countryCode === countryCode)
            : null;
        result[data.parameterKey] = audience ? audience.value : data.value;
    });

    return result;
};