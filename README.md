# Discord Web Translator

Extensão para Google Chrome que traduz automaticamente as mensagens do Discord Web para o idioma de sua preferência.

## Funcionalidades

- **Tradução Automática**: Traduz novas mensagens assim que elas chegam.
- **Seleção de Idioma**: Suporte para vários idiomas (Português, Inglês, Espanhol, etc.).
- **Integração Visual**: As traduções aparecem logo abaixo da mensagem original.
- **Toggle Fácil**: Ative ou desative a tradução rapidamente através do popup.

## Como Instalar

Como esta extensão não está na Chrome Web Store, você precisa instalá-la manualmente (Modo Desenvolvedor):

1. Baixe ou clone este repositório em seu computador.
2. Abra o Google Chrome e digite `chrome://extensions` na barra de endereços.
3. No canto superior direito, ative a opção **"Modo do desenvolvedor"**.
4. Clique no botão **"Carregar sem compactação"** (Load unpacked).
5. Selecione a pasta `discord-translator-extension` onde os arquivos foram salvos.
6. A extensão será instalada e o ícone aparecerá na barra de ferramentas do Chrome.

## Como Usar

1. Abra o [Discord Web](https://discord.com/app) no Chrome.
2. Clique no ícone da extensão na barra de ferramentas.
3. Selecione o idioma para o qual deseja traduzir (ex: "Português").
4. Ative a chave "Traduzir".
5. Clique em "Salvar Configurações".
6. As mensagens no chat começarão a ser traduzidas automaticamente.

## Notas Técnicas

- A extensão usa a API pública do Google Translate. O uso excessivo pode causar bloqueios temporários de IP pela API.
- Se o layout do Discord mudar significativamente, a extensão pode precisar de atualizações nos seletores de CSS (`content.js`).

## Estrutura de Arquivos

- `manifest.json`: Configuração da extensão.
- `popup.html/js/css`: Interface de configuração.
- `content.js`: Script que roda na página do Discord para ler e modificar o DOM.
- `background.js`: Script de fundo para fazer chamadas de API (evitando problemas de CORS).
