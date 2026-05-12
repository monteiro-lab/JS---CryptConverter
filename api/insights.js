const OpenAI = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Método não permitido. Use POST.' });
        return;
    }

    if (!process.env.OPENAI_API_KEY) {
        res.status(500).json({ error: 'OPENAI_API_KEY não definido no ambiente.' });
        return;
    }

    const { from, to, rate } = req.body || {};
    if (!from || !to || !rate) {
        res.status(400).json({ error: 'Parâmetros inválidos. Envie from, to e rate.' });
        return;
    }

    try {
        const response = await openai.chat.completions.create({
            model: OPENAI_MODEL,
            temperature: 0.6,
            messages: [
                { role: 'system', content: 'Atue como um analista financeiro conciso. Forneça apenas 3 bullets curtos e informativos.' },
                { role: 'user', content: `Gere 3 bullets curtos (máx 15 palavras cada) com curiosidades ou contexto do par de moedas ${from}/${to} com a taxa atual de ${rate}. Não dê conselhos financeiros.` }
            ]
        });

        const insightsText = response.choices[0]?.message?.content;
        const insights = insightsText ? insightsText.split(/\n+/).filter(Boolean).map(line => line.replace(/^[-•\s]+/, '').trim()) : [];
        if (!insights.length) {
            throw new Error('Resposta inválida da OpenAI');
        }

        res.status(200).json({ insights });
    } catch (error) {
        console.error('erro openai:', error?.response?.data || error.message || error);
        res.status(500).json({ error: 'Falha ao gerar insights da IA.' });
    }
};
