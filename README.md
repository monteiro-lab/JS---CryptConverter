# CryptConverter

Conversor de moedas com interface premium, atualização dinâmica de câmbio e insights gerados por IA para contextualizar cada par selecionado.

O CryptConverter combina uma experiência visual moderna com uma camada prática de conversão monetária. A aplicação consulta taxas de câmbio atualizadas, mantém cache local para reduzir chamadas repetidas e usa um proxy em Node.js para solicitar análises curtas de mercado sem expor a chave da OpenAI no navegador.

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Demonstração funcional](#demonstração-funcional)
- [Principais recursos](#principais-recursos)
- [Tecnologias utilizadas](#tecnologias-utilizadas)
- [Arquitetura](#arquitetura)
- [Moedas suportadas](#moedas-suportadas)
- [Como executar](#como-executar)
- [Configuração de ambiente](#configuração-de-ambiente)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como usar](#como-usar)
- [Tratamento de erros](#tratamento-de-erros)
- [Boas práticas de segurança](#boas-práticas-de-segurança)
- [Próximos passos sugeridos](#próximos-passos-sugeridos)
- [Licença](#licença)

## Sobre o projeto

O CryptConverter é uma aplicação web para conversão de moedas fiduciárias com foco em usabilidade, clareza visual e contexto informativo.

Mais do que exibir o valor convertido, o projeto entrega uma leitura rápida do par de moedas selecionado por meio de insights gerados por IA. Essa abordagem torna a experiência mais rica para quem deseja comparar moedas, entender relações cambiais e visualizar dados de forma simples, sem depender de uma interface pesada ou de configuração complexa.

Apesar do nome CryptConverter, a versão atual trabalha com moedas tradicionais, como dólar, real, euro, libra, iene e outras moedas internacionais.

## Demonstração funcional

A aplicação permite:

- Informar um valor numérico.
- Escolher a moeda de origem.
- Escolher a moeda de destino.
- Inverter rapidamente o par selecionado.
- Visualizar o valor convertido.
- Consultar a taxa usada na conversão.
- Receber três insights curtos gerados por IA sobre o par de moedas.

## Principais recursos

### Conversão dinâmica

As taxas são carregadas a partir de uma API pública de câmbio e aplicadas automaticamente ao valor informado pelo usuário.

### Cache local inteligente

As cotações consultadas são armazenadas no `localStorage` por 10 minutos. Isso reduz chamadas repetidas, melhora a resposta da interface e evita requisições desnecessárias durante o uso contínuo.

### Insights com IA

O frontend envia o par de moedas e a taxa atual para um proxy local. Esse proxy consulta a API da OpenAI e retorna três comentários curtos, objetivos e informativos sobre o contexto do par selecionado.

### Interface customizada

O projeto não depende de bibliotecas de UI. Os seletores, estados de carregamento, mensagens de erro, animações e efeitos visuais são implementados com JavaScript e CSS próprios.

### Experiência visual imersiva

A interface usa glassmorphism, gradientes animados, destaque neon e uma animação de partículas em canvas para criar uma estética tecnológica sem comprometer a simplicidade de uso.

## Tecnologias utilizadas

### Frontend

- HTML5
- CSS3
- JavaScript Vanilla
- Canvas API
- LocalStorage
- Fetch API

### Backend

- Node.js
- Express
- CORS
- Dotenv
- OpenAI SDK

### APIs externas

- ExchangeRate API pública via `open.er-api.com`
- OpenAI API para geração de insights

## Arquitetura

O projeto é dividido em duas partes principais.

### Aplicação web

Responsável por:

- Renderizar a interface.
- Controlar os campos de entrada.
- Popular os seletores de moedas.
- Buscar taxas de câmbio.
- Aplicar cache local.
- Atualizar os resultados na tela.
- Solicitar insights ao proxy local.

### Proxy local

Responsável por:

- Ler variáveis de ambiente.
- Proteger a chave da OpenAI.
- Receber requisições do frontend.
- Validar os parâmetros enviados.
- Gerar insights com IA.
- Retornar os dados em formato JSON.

Esse desenho evita que a chave da OpenAI seja exposta diretamente no navegador.

## Moedas suportadas

A versão atual inclui as seguintes moedas:

| Código | Moeda |
|---|---|
| USD | Dólar Americano |
| BRL | Real Brasileiro |
| EUR | Euro |
| GBP | Libra Esterlina |
| JPY | Iene Japonês |
| CAD | Dólar Canadense |
| AUD | Dólar Australiano |
| CHF | Franco Suíço |
| CNY | Yuan Chinês |
| INR | Rúpia Indiana |
| MXN | Peso Mexicano |
| ARS | Peso Argentino |

## Como executar

### Pré-requisitos

Antes de começar, tenha instalado:

- Node.js
- npm
- Um navegador moderno
- Uma chave de API da OpenAI, caso queira usar os insights de IA

### Clone o repositório

```bash
git clone https://github.com/monteiro-lab/JS---CryptConverter.git
cd JS---CryptConverter
```

### Instale as dependências

```bash
npm install
```

### Configure as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
OPENAI_API_KEY=sua_chave_da_openai
OPENAI_MODEL=modelo_disponivel_na_sua_conta
PORT=3000
```

A variável `OPENAI_MODEL` é opcional. Caso não seja definida, o projeto usa o modelo padrão configurado no arquivo `proxy-server.js`.

### Inicie o proxy local

```bash
node proxy-server.js
```

Quando iniciado corretamente, o servidor ficará disponível em:

```text
http://localhost:3000
```

### Abra a aplicação

Abra o arquivo `index.html` no navegador.

Para uma experiência melhor durante o desenvolvimento, use uma extensão como Live Server no VS Code ou sirva os arquivos estáticos com um servidor local.

## Configuração de ambiente

| Variável | Obrigatória | Descrição |
|---|---:|---|
| `OPENAI_API_KEY` | Sim | Chave usada pelo proxy para acessar a OpenAI API. |
| `OPENAI_MODEL` | Não | Modelo usado para gerar os insights. |
| `PORT` | Não | Porta em que o proxy será iniciado. O padrão é `3000`. |

## Estrutura do projeto

```text
JS---CryptConverter/
├── assets/
├── node_modules/
├── .gitignore
├── app.js
├── index.html
├── package-lock.json
├── package.json
├── proxy-server.js
└── styles.css
```

### Principais arquivos

| Arquivo | Responsabilidade |
|---|---|
| `index.html` | Estrutura da interface da aplicação. |
| `styles.css` | Estilos visuais, responsividade, glassmorphism, gradientes e animações. |
| `app.js` | Lógica de conversão, seleção de moedas, cache, chamadas de API e atualização da interface. |
| `proxy-server.js` | Servidor Express responsável por intermediar as chamadas para a OpenAI. |
| `.env` | Arquivo local para variáveis sensíveis. Não deve ser versionado. |
| `package.json` | Lista de dependências do backend. |

## Como usar

1. Informe o valor que deseja converter.
2. Selecione a moeda de origem.
3. Selecione a moeda de destino.
4. Aguarde a atualização automática do resultado.
5. Use o botão de inversão para trocar rapidamente as moedas.
6. Consulte a seção de insights para ver um resumo contextual gerado por IA.

## Tratamento de erros

A aplicação possui mensagens específicas para alguns cenários comuns.

### Valor inválido

Quando o valor informado é menor ou igual a zero, a interface exibe uma mensagem solicitando um valor válido.

### Falha na API de câmbio

Se a consulta de taxas falhar, o usuário recebe uma mensagem indicando erro ao buscar as cotações.

### Proxy indisponível

Se o proxy local não estiver rodando, os insights de IA não serão carregados. A conversão de moedas pode continuar funcionando, mas a seção de insights exibirá uma mensagem de falha.

### Chave da OpenAI ausente

Se `OPENAI_API_KEY` não estiver configurada, o proxy será encerrado para evitar chamadas inválidas e facilitar o diagnóstico.

## Boas práticas de segurança

- Nunca exponha `OPENAI_API_KEY` no frontend.
- Mantenha o arquivo `.env` fora do versionamento.
- Use o proxy local para intermediar chamadas sensíveis.
- Em produção, restrinja CORS para domínios confiáveis.
- Valide entradas no backend antes de encaminhar dados para serviços externos.
- Evite versionar a pasta `node_modules`.

## Próximos passos sugeridos

- Adicionar um script `start` ao `package.json`.
- Incluir um modo de produção com frontend servido pelo Express.
- Adicionar testes para a lógica de conversão.
- Criar fallback visual quando a API de câmbio estiver indisponível.
- Persistir histórico de conversões recentes.
- Permitir busca textual no seletor de moedas.
- Adicionar suporte a criptomoedas, caso o nome do projeto evolua nessa direção.
- Publicar uma versão demonstrável em ambiente web.

## Licença

Este repositório ainda não possui uma licença definida.

Antes de usar, distribuir ou modificar o projeto em contextos públicos ou comerciais, adicione um arquivo `LICENSE` com a licença escolhida.