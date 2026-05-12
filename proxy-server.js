const dotenvResult = require('dotenv').config({ override: true });
if (dotenvResult.error) {
    console.warn('não foi possível carregar .env', dotenvResult.error);
}
const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';

if (!process.env.OPENAI_API_KEY) {
    console.error('ERRO: OPENAI_API_KEY não definido. Crie um arquivo .env com sua chave.');
    process.exit(1);
}

app.post('/api/insights', async (req, res) => {
    const { from, to, rate } = req.body;
    if (!from || !to || !rate) {
        return res.status(400).json({ error: 'parâmetros inválidos. envie from, to e rate.' });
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
            throw new Error('resposta inválida da openai');
        }

        res.json({ insights });
    } catch (error) {
        console.error('erro openai:', error?.response?.data || error.message || error);
        res.status(500).json({ error: 'falha ao gerar insights da IA' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`proxy server rodando na porta ${PORT}`));