const store = new Map();
let idCounter = 1;

const createDocRef = (id) => ({
    id,
    get: async () => ({
        id,
        exists: store.has(id),
        data: () => store.get(id),
    }),
    update: async (data) => {
        if (store.has(id)) {
            store.set(id, { ...store.get(id), ...data });
        }
    },
    delete: async () => {
        store.delete(id);
    },
});

const collection = {
    add: async (data) => {
        const id = `mock-id-${idCounter++}`;
        store.set(id, { ...data });
        return { id };
    },
    get: async () => ({
        docs: Array.from(store.entries()).map(([id, data]) => ({
            id,
            data: () => data,
            exists: true,
        })),
    }),
    doc: (id) => createDocRef(id),
};

export const db = {
    collection: () => collection,
    runTransaction: async (fn) => {
        const transaction = {
            get: async (ref) => ref.get(),
            update: (ref, data) => {
                if (store.has(ref.id)) {
                    store.set(ref.id, { ...store.get(ref.id), ...data });
                }
            },
        };
        return fn(transaction);
    },
};

export const auth = {
    verifyIdToken: async (token) => {
        if (token === 'test-firebase-token') {
            return { uid: 'test-uid', email: 'test@company.com' };
        }
        throw Object.assign(new Error('Invalid token'), { code: 'auth/invalid-id-token' });
    },
};
