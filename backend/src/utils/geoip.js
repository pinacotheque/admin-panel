import axios from 'axios';

const PRIVATE_IPS = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];

export const getCountryCode = async (ip) => {
    if (!ip || PRIVATE_IPS.includes(ip)) return null;

    try {
        const justip = ip.includes(',') ? ip.split(',')[0].trim() : ip;
        const { data } = await axios.get(
            `http://ip-api.com/json/${justip}?fields=status,countryCode`,
            { timeout: 3000 }
        );
        return data.status === 'success' ? data.countryCode : null;
    } catch {
        return null;
    }
};
