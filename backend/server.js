const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const PORT = 3000;

// Permite que o frontend se comunique com o backend
app.use(cors());

// Permite receber JSON
app.use(express.json());

// Verifica se a API Key existe
if (!process.env.GROQ_API_KEY) {
    console.error("ERRO: GROQ_API_KEY não encontrada no arquivo .env");
    process.exit(1);
}

// Rota responsável por gerar o código
app.post("/gerar", async (req, res) => {

    try {

        const texto = req.body.texto;

        // Verifica se o usuário enviou algum texto
        if (!texto || !texto.trim()) {
            return res.status(400).json({
                erro: "Nenhum texto foi enviado."
            });
        }

        const prompt = `Você é um designer web premiado e Programador.

Crie uma landing page COMPLETA e VISUALMENTE IMPRESSIONANTE para o negócio descrito.

Regras de resposta:
- Responda SOMENTE com HTML e CSS puros
- Não use crases, markdown ou explicações
- Não use tags <img>

Identidade visual (capriche e surpreenda):
- Invente uma paleta de cores única que combine com a essência do negócio
- Escolha uma Google Font marcante via @import
- Use emojis grandes no lugar de imagens
- Use CSS moderno: gradientes, sombras, animações sutis, layout generoso, tipografia forte

Estrutura da página:
- Header com nome do negócio e menu
- Hero impactante com título, subtítulo e botão CTA
- Seção de diferenciais com emojis
- Depoimento de cliente
- Footer com contato

Todo o conteúdo em português, criativo e específico para o negócio.`;

        // Chamada para a API da Groq
        const resposta = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
                },

                body: JSON.stringify({
                    model: "openai/gpt-oss-120b",

                    messages: [
                        {
                            role: "system",
                            content: prompt
                        },
                        {
                            role: "user",
                            content: texto
                        }
                    ]
                })
            }
        );

        const dados = await resposta.json();

        // Verifica se a Groq retornou algum erro
        if (!resposta.ok) {

            console.error("Erro retornado pela Groq:", dados);

            return res.status(resposta.status).json({
                erro: "Erro ao comunicar com a API da Groq.",
                detalhes: dados
            });
        }

        // Obtém o conteúdo gerado pela IA
        const resultado = dados.choices[0].message.content;

        // Envia o resultado para o frontend
        res.json({
            resultado: resultado
        });

    } catch (erro) {

        console.error("Erro no servidor:", erro);

        res.status(500).json({
            erro: "Erro interno no servidor.",
            detalhes: erro.message
        });
    }
});

// Inicia o servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});







/*

PARA RODAR O SITE:

1 - cd "C:/Users/Computador/Desktop/VSCode/Gerador de Páginas/backend"

2 - node server.js

3 - EXECUTAR O ARQUIVO index.html

*/