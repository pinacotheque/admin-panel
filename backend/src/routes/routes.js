import express from 'express';
import * as configService from '../services/configService.js';
import * as aiService from '../services/aiService.js';
import { getCountryCode } from '../utils/geoip.js';
import { verifyToken, verifyApiToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/configs', verifyToken, async (req, res) => {
    try {
        const configs = await configService.getConfig();
        res.status(200).json(configs);
    } catch (error) {
        res.status(500).json({ error: 'Configs could not be fetched' });
    }
});

router.post('/configs', verifyToken, async (req, res) => {
    const { parameterKey, value } = req.body;

    if (!parameterKey || !value) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    try {
        const newConfig = await configService.createConfig(req.body);
        res.status(201).json(newConfig);
    } catch (error) {
        res.status(500).json({ error: 'Config could not be created' });
    }
});

router.put('/configs/:id', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { updatedData, lastUpdated } = req.body;
        const result = await configService.updateConfig(id, updatedData, lastUpdated);
        res.status(200).json(result);
    } catch (error) {
        if (error.message === 'Conflict detected') {
            return res.status(409).json({ error: 'Conflict detected' });
        }
        if (error.message === 'Config not found') {
            return res.status(404).json({ error: 'Config not found' });
        }
        res.status(500).json({ error: 'Update failed' });
    }
});

router.delete('/configs/:id', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;
        await configService.deleteConfig(id);
        res.status(200).json({ message: 'Deleted successfully' });
    } catch (error) {
        if (error.status === 404) {
            return res.status(404).json({ error: 'Config not found' });
        }
        res.status(500).json({ error: 'Delete failed' });
    }
});

router.get('/serving-configs', verifyApiToken, async (req, res) => {
    try {
        const ip = req.headers['x-forwarded-for'] || req.ip;
        const countryCode = req.query.countryCode || await getCountryCode(ip) || 'TR';
        const config = await configService.getServingConfig(countryCode);
        console.log("ip, countryCode:", ip, countryCode);

        res.status(200).json(config);
    }
    catch (error) {
        res.status(500).json({ error: 'Serving config cannot be displayed' });
    }
});

router.post('/configs/ai-suggest', verifyToken, async (req, res) => {
    const { parameterKey, defaultValue, description, existingAudiences } = req.body;

    if (!parameterKey || !defaultValue) {
        return res.status(400).json({ error: 'parameterKey and defaultValue are required' });
    }

    try {
        const suggestions = await aiService.suggestCountryValues({
            parameterKey,
            defaultValue,
            description,
            existingAudiences: existingAudiences || [],
        });
        res.status(200).json({ suggestions });
    } catch (error) {
        if (error.message === 'API key not given') {
            return res.status(503).json({ error: 'Set GEMINI_API_KEY' });
        }
        console.error('AI suggestion error:', error.response?.data ?? error.message, error.stack);
        res.status(500).json({ error: 'Failed to generate AI suggestions', detail: error.message });
    }
});

export default router;