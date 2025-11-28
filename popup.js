document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('toggle-translation');
    const langSelect = document.getElementById('target-lang');
    const saveBtn = document.getElementById('save-btn');
    const statusMsg = document.getElementById('status-msg');

    // Carregar configurações salvas
    chrome.storage.local.get(['enabled', 'targetLang'], (result) => {
        toggle.checked = result.enabled !== false; // Padrão true se undefined
        if (result.targetLang) {
            langSelect.value = result.targetLang;
        } else {
            langSelect.value = 'pt'; // Padrão
        }
    });

    // Salvar configurações
    saveBtn.addEventListener('click', () => {
        const enabled = toggle.checked;
        const targetLang = langSelect.value;

        chrome.storage.local.set({ enabled, targetLang }, () => {
            statusMsg.textContent = 'Configurações salvas!';
            setTimeout(() => {
                statusMsg.textContent = '';
            }, 2000);

            // Notificar content script se estiver ativo
            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                if (tabs[0].id) {
                    chrome.tabs.sendMessage(tabs[0].id, {
                        action: 'updateConfig',
                        config: { enabled, targetLang }
                    }).catch(() => {
                        // Ignorar erro se o content script não estiver carregado na página atual
                    });
                }
            });
        });
    });
});
