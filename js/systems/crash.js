import { CRASH_CONFIG } from '../config.js';
import { gameState, saveGameState } from '../state.js';

// this part ensures that interactive controls cannot be used while the system is down
function disableAllButtons() {
    const buttons = document.querySelectorAll('button, input');
    buttons.forEach(btn => {
        btn.disabled = true;
        btn.style.opacity = '0.5';
        btn.style.cursor = 'not-allowed';
    });
}

// this part ensures that a fake outage looks like a real nginx failure page
export function triggerSystemCrash() {
    if (!CRASH_CONFIG.enabled) return;

    gameState.systemCrashed = true;

    localStorage.setItem('amisCrashData', JSON.stringify({
        timestamp: Date.now()
    }));

    saveGameState();

    const errorMsg = CRASH_CONFIG.errorMessages[
        Math.floor(Math.random() * CRASH_CONFIG.errorMessages.length)
    ];

    const crashModal = document.createElement('div');
    crashModal.id = 'crash-modal';
    crashModal.innerHTML = `
        <div style="
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: white;
            z-index: 9999;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
        ">
            <h1 style="
                font-size: 3rem;
                font-weight: normal;
                color: #333;
                margin-bottom: 20px;
                border-bottom: 1px solid #ccc;
                padding-bottom: 20px;
                width: 600px;
                text-align: center;
            ">${errorMsg}</h1>
            <p style="
                color: #666;
                font-size: 0.9rem;
                text-align: center;
            ">nginx/1.27.0</p>
        </div>
    `;

    document.body.appendChild(crashModal);
    disableAllButtons();

    console.error(`💥 SYSTEM CRASH: ${errorMsg}`);
}

// this part ensures that each action has a chance to trigger a crash
export function checkForCrash() {
    if (!CRASH_CONFIG.enabled || gameState.systemCrashed) return false;

    if (Math.random() < CRASH_CONFIG.crashChance) {
        triggerSystemCrash();
        return true;
    }
    return false;
}
