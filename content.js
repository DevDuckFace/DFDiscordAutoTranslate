// Configuração padrão
let config = {
    enabled: false,
    targetLang: 'pt'
};

// Carregar configurações iniciais
chrome.storage.local.get(['enabled', 'targetLang'], (result) => {
    if (result.enabled !== undefined) config.enabled = result.enabled;
    if (result.targetLang) config.targetLang = result.targetLang;

    if (config.enabled) {
        startObserving();
    }
});

// Ouvir atualizações de configuração
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'updateConfig') {
        config = request.config;
        if (config.enabled) {
            startObserving();
            // Opcional: Traduzir mensagens já visíveis ao ativar
            processExistingMessages();
        } else {
            stopObserving();
        }
    }
});

let observer = null;

function startObserving() {
    if (observer) return; // Já está rodando

    console.log('Discord Translator: Iniciando observação...');

    const targetNode = document.body;
    const configObserver = { childList: true, subtree: true };

    observer = new MutationObserver((mutationsList) => {
        for (const mutation of mutationsList) {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        // Verifica se é uma mensagem ou contém mensagens
                        processNode(node);
                    }
                });
            }
        }
    });

    observer.observe(targetNode, configObserver);
    processExistingMessages();
}

function stopObserving() {
    if (observer) {
        observer.disconnect();
        observer = null;
        console.log('Discord Translator: Observação parada.');
    }
}

function processExistingMessages() {
    console.log('Discord Translator: Buscando mensagens existentes...');
    // Tenta múltiplos seletores para garantir compatibilidade
    const selectors = [
        '[id^="message-content-"]', // ID padrão
        'div[class*="messageContent"]', // Classe parcial
        'div[class*="markup"]' // Outra classe comum em mensagens
    ];

    let messages = [];
    for (const selector of selectors) {
        const found = document.querySelectorAll(selector);
        if (found.length > 0) {
            console.log(`Discord Translator: Encontradas ${found.length} mensagens com seletor "${selector}"`);
            messages = found;
            break;
        }
    }

    if (messages.length === 0) {
        console.log('Discord Translator: Nenhuma mensagem encontrada com os seletores atuais.');
    }

    messages.forEach(processMessageElement);
}

function processNode(node) {
    // Se o próprio nó for uma mensagem
    if (isMessageNode(node)) {
        processMessageElement(node);
        return;
    }

    // Procurar mensagens dentro do nó adicionado
    if (node.querySelectorAll) {
        const selectors = ['[id^="message-content-"]', 'div[class*="messageContent"]', 'div[class*="markup"]'];
        selectors.forEach(selector => {
            const messages = node.querySelectorAll(selector);
            messages.forEach(processMessageElement);
        });
    }
}

function isMessageNode(node) {
    if (!node || node.nodeType !== Node.ELEMENT_NODE) return false;

    if (node.id && node.id.startsWith('message-content-')) return true;
    if (node.className && typeof node.className === 'string') {
        if (node.className.includes('messageContent') || node.className.includes('markup')) return true;
    }

    return false;
}

function processMessageElement(element) {
    // Evitar retradução
    if (element.getAttribute('data-translated') === 'true') return;

    // Marcar como processado para evitar loops
    element.setAttribute('data-translated', 'true');

    console.log('Discord Translator: Processando elemento para tradução...', element);

    // Extração de texto mais limpa com fallback
    let originalText = extractCleanText(element);

    // Remove códigos de emoji (ex: :smile:, :pepe_wow:)
    // Regex: dois pontos, seguido de caracteres alfanuméricos ou underscore, seguido de dois pontos
    if (originalText) {
        originalText = originalText.replace(/:[a-zA-Z0-9_]+:/g, '').trim();
    }

    if (!originalText || originalText.trim() === '') {
        // console.warn('Discord Translator: Texto vazio após limpeza.'); // Log opcional
        return;
    }

    console.log('Discord Translator: Traduzindo mensagem limpa...', originalText.substring(0, 20) + '...');

    // Enviar para background para tradução
    chrome.runtime.sendMessage(
        {
            action: 'translate',
            text: originalText,
            targetLang: config.targetLang
        },
        (response) => {
            if (chrome.runtime.lastError) {
                console.error('Discord Translator: Erro de comunicação:', chrome.runtime.lastError);
                return;
            }

            if (response && response.translatedText) {
                // Limpeza pós-tradução (caso algo tenha passado)
                let cleanTranslation = response.translatedText;
                // Remove padrões comuns de "Clique para saber mais" se aparecerem traduzidos
                cleanTranslation = cleanTranslation.replace(/Clique para saber mais/gi, '');
                cleanTranslation = cleanTranslation.replace(/Click to learn more/gi, '');

                console.log('Discord Translator: Tradução recebida:', cleanTranslation.substring(0, 20) + '...');
                injectTranslation(element, cleanTranslation);
            } else if (response && response.error) {
                console.error('Discord Translator: Erro na tradução:', response.error);
            }
        }
    );
}

function extractCleanText(element) {
    try {
        // Clona o elemento para não modificar o DOM original durante a extração
        const clone = element.cloneNode(true);

        // Remove imagens de emoji (que contêm alt text como :smile:)
        const emojis = clone.querySelectorAll('img[class*="emoji"]');
        emojis.forEach(img => img.remove());

        // Remove elementos ocultos ou de sistema que possam estar poluindo
        const hiddenElements = clone.querySelectorAll('[aria-hidden="true"], [hidden], style*="display: none"]');
        hiddenElements.forEach(el => el.remove());

        // Tenta pegar apenas o texto direto
        let text = clone.innerText || clone.textContent;

        // Se a limpeza resultou em vazio, tenta o texto original como fallback
        if (!text || text.trim() === '') {
            console.warn('Discord Translator: Texto limpo vazio, usando fallback.');
            return element.innerText || element.textContent;
        }

        return text.trim();
    } catch (e) {
        console.error('Discord Translator: Erro na extração de texto, usando fallback.', e);
        return element.innerText || element.textContent;
    }
}

function injectTranslation(element, translatedText) {
    // Criar elemento de tradução
    const translationDiv = document.createElement('div');
    translationDiv.style.color = '#43b581'; // Cor esverdeada para diferenciar
    translationDiv.style.fontSize = '0.9em';
    translationDiv.style.marginTop = '4px';
    translationDiv.style.borderLeft = '3px solid #43b581';
    translationDiv.style.paddingLeft = '6px';
    translationDiv.innerText = translatedText;

    element.appendChild(translationDiv);
}
