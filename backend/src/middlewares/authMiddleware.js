import { auth } from '../config/firebase.js';
import { config } from '../config/index.js';

export const verifyToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized: no token' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decodedToken = await auth.verifyIdToken(token);
        req.user = decodedToken;
        next();
    } catch (error) {
        console.error('Error verifying token:', error);
        return res.status(401).json({ message: 'Unauthorized: invalid token' });
    }
}

export const verifyApiToken = (req, res, next) => {
    const apiToken = req.headers['x-api-key'];
    if (!apiToken || apiToken !== config.apiToken) {
        return res.status(401).json({ message: 'Unauthorized: invalid API token' });
    }
    next();
}