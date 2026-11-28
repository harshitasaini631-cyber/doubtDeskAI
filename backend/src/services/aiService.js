const AppError = require('../utils/AppError');

const TIMEOUT_MS = 30000;

const buildPrompt = ({ subject, title, description }) =>
  `You are a patient school/college tutor. Answer the student's doubt clearly with step-by-step explanation, ` +
  `a short example if useful, and keep it concise.\n\nSubject: ${subject}\nDoubt: ${title}\nDetails: ${description}`;

async function post(url, headers, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`AI provider responded ${res.status}: ${(await res.text()).slice(0, 300)}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

const providers = {
  async mock(doubt) {
    return {
      model: 'mock',
      content: `[MOCK AI ANSWER]\nSubject: ${doubt.subject}\nQuestion: ${doubt.title}\n\nStep 1: Understand what is being asked.\nStep 2: Apply the relevant concept.\nStep 3: Verify your result.\n\n(Set AI_PROVIDER=gemini or anthropic in .env for real answers.)`,
    };
  },

  async gemini(doubt) {
    const model = process.env.AI_MODEL || 'gemini-2.0-flash';
    const data = await post(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      { 'x-goog-api-key': process.env.AI_API_KEY },
      { contents: [{ parts: [{ text: buildPrompt(doubt) }] }] }
    );
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('');
    if (!text) throw new Error('Empty response from Gemini');
    return { model, content: text };
  },

  async anthropic(doubt) {
    const model = process.env.AI_MODEL || 'claude-sonnet-5-5';
    const data = await post(
      'https://api.anthropic.com/v1/messages',
      { 'x-api-key': process.env.AI_API_KEY, 'anthropic-version': '2023-06-01' },
      { model, max_tokens: 1000, messages: [{ role: 'user', content: buildPrompt(doubt) }] }
    );
    const text = data?.content?.filter((b) => b.type === 'text').map((b) => b.text).join('');
    if (!text) throw new Error('Empty response from Anthropic');
    return { model, content: text };
  },
};

exports.generateAnswer = async (doubt) => {
  const name = (process.env.AI_PROVIDER || 'mock').toLowerCase();
  const provider = providers[name];
  if (!provider) throw new AppError(500, `Unknown AI_PROVIDER "${name}"`);
  if (name !== 'mock' && !process.env.AI_API_KEY) throw new AppError(500, 'AI_API_KEY is not set in .env');

  try {
    return await provider(doubt);
  } catch (err) {
    console.error('[AI error]', err.message);
    const reason = err.name === 'AbortError' ? 'AI service timed out' : 'AI service is unavailable';
    throw new AppError(502, reason);
  }
};
