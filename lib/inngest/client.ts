import { Inngest} from "inngest";
if (!process.env.GEMINI_API_KEY) {
    console.warn("GEMINI_API_KEY is missing");
}

export const inngest = new Inngest({
    id: 'signalist',
    ai: { gemini: { apiKey: process.env.GEMINI_API_KEY! }}
})
