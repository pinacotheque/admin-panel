import axios from 'axios';
import { config } from '../config/index.js';


export const suggestCountryValues = async ({ parameterKey, defaultValue, description, existingAudiences = [] }) => {
    const countryList = ['TR', 'DE', 'FR', 'GB', 'IT', 'ES', 'NL'];

    if (!config.geminiApiKey) {
        throw new Error('API key not given');
    }

    const existingCodes = existingAudiences.map(a => a.countryCode);
    const targetCountries = countryList.filter(c => !existingCodes.includes(c));

    if (targetCountries.length === 0) {
        return [];
    }

    const prompt = `You are a configuration management assistant for a multi-country app platform.
An app manager needs country-specific override values for a remote config parameter.

Parameter key: "${parameterKey}"
Default value: "${defaultValue}"${description ? `\nDescription: "${description}"` : ''}

Rules for suggesting values:
- If the value looks like a user-facing text or message, provide a natural localization for each country's language and culture.
- If the value is a number (price, limit, percentage, multiplier), adjust it based on each country's market conditions relative to the default.
- If the value is a boolean or flag-like string (true/false, on/off, enabled/disabled), decide whether it should differ per market.
- Keep the same data type and format as the default value.

Suggest appropriate override values for these countries:
${targetCountries.join(', ')}

Respond ONLY with a valid JSON object in this exact shape, no markdown, no extra text:
{
  "suggestions": [
    { "countryCode": "XX", "value": "suggested value", "reasoning": "only a sentence of explanation" }
  ]
}`;

    const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${config.geminiApiKey}`,
        {
            contents: [
                {
                    parts: [{ text: prompt }]
                }
            ],
            generationConfig: {
                temperature: 0.3,
            }
        },
        {
            headers: {
                'Content-Type': 'application/json',
            },
            timeout: 60000,
        }
    );

    const parts = response.data.candidates[0].content.parts;
    const textPart = parts.filter(p => !p.thought).pop() || parts[parts.length - 1];
    const raw = textPart.text;
    const content = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    const parsed = JSON.parse(content);
    const suggestions = parsed.suggestions || [];

    return suggestions.filter(s => targetCountries.includes(s.countryCode));
};
