chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'translate') {
        translateText(request.text, request.targetLang)
            .then(translatedText => {
                sendResponse({ translatedText: translatedText });
            })
            .catch(error => {
                console.error('Translation error:', error);
                sendResponse({ error: 'Translation failed' });
            });
        return true; // Indica resposta assíncrona
    }
});

async function translateText(text, targetLang) {
    try {
        // Usando a API gratuita do Google Translate (pode ter limites ou bloqueios)
        // URL: https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl={targetLang}&dt=t&q={text}

        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;

        console.log(`Background: Fetching translation from ${url}`);
        const response = await fetch(url);

        if (!response.ok) {
            console.error(`Background: API request failed with status ${response.status}`);
            return null;
        }

        const data = await response.json();
        console.log('Background: API response received', data);

        // A estrutura da resposta é um array de arrays. O texto traduzido está geralmente em data[0][0][0]
        // data[0] contém as sentenças traduzidas
        if (data && data[0]) {
            return data[0].map(sentence => sentence[0]).join('');
        }
        return null;
    } catch (error) {
        console.error('API Error:', error);
        return null;
    }
}
