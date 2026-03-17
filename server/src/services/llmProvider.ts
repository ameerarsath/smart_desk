export interface ClassificationResult {
    predictedCategory: 'billing' | 'tech' | 'shipping' | 'other';
    confidence: number;
}

export interface DraftResult {
    draftReply: string;
    citations: string[];
}

export interface LLMProvider {
    classify(text: string): Promise<ClassificationResult>;
    draft(text: string, articles: Array<{ _id: string; title: string; body: string }>): Promise<DraftResult>;
}

export class StubLLMProvider implements LLMProvider {
    async classify(text: string): Promise<ClassificationResult> {
        const lowerText = text.toLowerCase();

        // Billing keywords
        if (this.hasKeywords(lowerText, ['refund', 'invoice', 'payment', 'charge', 'bill', 'cost', 'price'])) {
            return { predictedCategory: 'billing', confidence: 0.85 };
        }

        // Tech keywords
        if (this.hasKeywords(lowerText, ['error', 'bug', 'crash', 'login', 'password', '500', 'stack', 'broken'])) {
            return { predictedCategory: 'tech', confidence: 0.80 };
        }

        // Shipping keywords
        if (this.hasKeywords(lowerText, ['delivery', 'shipment', 'package', 'tracking', 'shipping', 'order'])) {
            return { predictedCategory: 'shipping', confidence: 0.75 };
        }

        // Default to other with lower confidence
        return { predictedCategory: 'other', confidence: 0.60 };
    }

    async draft(text: string, articles: Array<{ _id: string; title: string; body: string }>): Promise<DraftResult> {
        const citations = articles.map(a => a._id);

        let draftReply = "Thank you for contacting support. Based on your inquiry, I've found some relevant information that should help:\n\n";

        articles.forEach((article, index) => {
            draftReply += `${index + 1}. ${article.title}\n`;
            // Add a snippet of the article body
            const snippet = article.body.substring(0, 100) + (article.body.length > 100 ? '...' : '');
            draftReply += `   ${snippet}\n\n`;
        });

        draftReply += "If you need further assistance, please don't hesitate to reach out.\n\nBest regards,\nSupport Team";

        return { draftReply, citations };
    }

    private hasKeywords(text: string, keywords: string[]): boolean {
        return keywords.some(keyword => text.includes(keyword));
    }
}

export class OpenAILLMProvider implements LLMProvider {
    private apiKey: string;
    private baseURL = 'https://api.openai.com/v1';

    constructor(apiKey: string) {
        this.apiKey = apiKey;
    }

    async classify(text: string): Promise<ClassificationResult> {
        const prompt = `
Classify this support ticket into one of these categories: billing, tech, shipping, other.

Ticket: "${text}"

Respond with JSON only:
{
  "predictedCategory": "category",
  "confidence": 0.0
}`;

        try {
            const response = await fetch(`${this.baseURL}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: 'gpt-3.5-turbo',
                    messages: [{ role: 'user', content: prompt }],
                    max_tokens: 100,
                    temperature: 0.1,
                }),
            });

            const data = await response.json();
            const content = data.choices[0].message.content;
            return JSON.parse(content);
        } catch (error) {
            // Fallback to stub behavior
            const stub = new StubLLMProvider();
            return stub.classify(text);
        }
    }

    async draft(text: string, articles: Array<{ _id: string; title: string; body: string }>): Promise<DraftResult> {
        const articlesText = articles.map((a, i) => `[${i + 1}] ${a.title}: ${a.body.substring(0, 200)}...`).join('\n\n');

        const prompt = `
Draft a helpful support response for this ticket using the provided knowledge base articles.

Ticket: "${text}"

Knowledge Base Articles:
${articlesText}

Instructions:
- Write a helpful, professional response
- Reference relevant articles with [1], [2], etc.
- Keep it concise but complete
- End with offering further assistance

Respond with JSON only:
{
  "draftReply": "response text with [1] citations",
  "citations": ["articleId1", "articleId2"]
}`;

        try {
            const response = await fetch(`${this.baseURL}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: 'gpt-3.5-turbo',
                    messages: [{ role: 'user', content: prompt }],
                    max_tokens: 300,
                    temperature: 0.3,
                }),
            });

            const data = await response.json();
            const content = data.choices[0].message.content;
            const result = JSON.parse(content);

            return {
                draftReply: result.draftReply,
                citations: articles.map(a => a._id)
            };
        } catch (error) {
            // Fallback to stub behavior
            const stub = new StubLLMProvider();
            return stub.draft(text, articles);
        }
    }
}