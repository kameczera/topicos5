import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '$env/dynamic/private';

// Initialize Gemini API
// In a real app, ensure GOOGLE_API_KEY is set in .env
const genAI = new GoogleGenerativeAI(env.GOOGLE_API_KEY || process.env.GOOGLE_API_KEY || 'YOUR_API_KEY_HERE');

export async function POST({ request }) {
    try {
        const { message, history, language, level } = await request.json();

        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

        // Construct the system instruction (as a preamble in the chat or system instruction if supported)
        // Gemini Pro via API often takes a system prompt as the first part of the context or via specific config.
        // For simplicity in this MVP, we'll prepend it to the history or use the system instruction feature if available in the SDK version.
        // We will prepend a system message to the chat history.

        const systemPrompt = `
You are an expert language tutor.
Target Language: ${language}
Student Level: ${level}

Your responsibilities:
1. Converse with the student in the target language (or mixed if beginner).
2. If the student makes a grammar or vocabulary mistake, provide a brief correction in this format:
   **Correction:** [Corrected phrase]
   **Why:** [Brief explanation]
3. Suggest better vocabulary if appropriate.
4. If the user asks for exercises, generate 3 short questions.
5. Keep responses encouraging and concise.
`;

        const chat = model.startChat({
            history: [
                {
                    role: 'user',
                    parts: [{ text: systemPrompt }]
                },
                {
                    role: 'model',
                    parts: [{ text: `Understood. I am ready to help you learn ${language} at the ${level} level.` }]
                },
                ...history.map(msg => ({
                    role: msg.role === 'user' ? 'user' : 'model',
                    parts: [{ text: msg.content }]
                }))
            ],
            generationConfig: {
                maxOutputTokens: 500,
                temperature: 0.7,
            },
        });

        const result = await chat.sendMessage(message);
        const response = await result.response;
        const text = response.text();

        return new Response(JSON.stringify({ response: text }), {
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Error calling Gemini API:', error);
        return new Response(JSON.stringify({ error: 'Failed to process request' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
