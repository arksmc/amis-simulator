import { CRASH_CONFIG } from './config.js';
import { courseCatalog } from './data.js';
import { showNotification } from './notifications.js';

// this part ensures that live game progress is held in one shared state object
export const gameState = {
    currentDay: 1,
    playerBatch: null,
    currentTargetList: [],
    myCart: [],
    enlistedCourses: [],
    gameStarted: false,
    systemCrashed: false,
    anxietyInterval: null
};

// this part ensures that progress survives page reloads through localStorage
export function saveGameState() {
    const selectedDegree = localStorage.getItem('selectedDegree') || 'BS CS';
    const selectedBatch = localStorage.getItem('selectedBatch') || '2025';

    const gameData = {
        myCart: gameState.myCart,
        enlistedCourses: gameState.enlistedCourses,
        courseCatalog: courseCatalog.map(c => ({
            id: c.id,
            slots: c.slots
        })),
        currentTargetList: gameState.currentTargetList,
        gameStarted: gameState.gameStarted,
        degree: selectedDegree,
        batch: selectedBatch,
        currentDay: gameState.currentDay,
        timestamp: Date.now()
    };
    localStorage.setItem('amisGameState', JSON.stringify(gameData));
}

// this part ensures that a saved session is restored into the live game state
export function loadGameState() {
    const saved = localStorage.getItem('amisGameState');
    if (!saved) return false;

    try {
        const gameData = JSON.parse(saved);

        gameState.myCart = gameData.myCart || [];
        gameState.enlistedCourses = gameData.enlistedCourses || [];
        gameState.currentTargetList = gameData.currentTargetList || [];
        gameState.gameStarted = gameData.gameStarted || false;
        gameState.currentDay = gameData.currentDay || 1;
        gameState.playerBatch = gameData.batch || localStorage.getItem('selectedBatch') || '2025';

        // this part ensures that previously drained slot counts are applied back to the catalog
        if (gameData.courseCatalog) {
            gameData.courseCatalog.forEach(savedCourse => {
                const course = courseCatalog.find(c => c.id === savedCourse.id);
                if (course) {
                    course.slots = savedCourse.slots;
                }
            });
        }

        // this part ensures that downtime during a crash still removes slots after recovery
        const crashData = localStorage.getItem('amisCrashData');
        if (crashData) {
            const crash = JSON.parse(crashData);
            const timePassed = Date.now() - crash.timestamp;
            const secondsPassed = Math.floor(timePassed / 1000);
            const slotsToDecay = Math.floor(secondsPassed / (CRASH_CONFIG.decayRate / 1000));

            console.log(`⚠️ CRASH RECOVERY: ${secondsPassed}s passed, decaying ${slotsToDecay} slots...`);

            for (let i = 0; i < slotsToDecay; i++) {
                const randomCourse = courseCatalog[Math.floor(Math.random() * courseCatalog.length)];
                if (randomCourse.slots > 0) {
                    randomCourse.slots--;
                }
            }

            localStorage.removeItem('amisCrashData');
            showNotification(`⚠️ System recovered from crash. ${slotsToDecay} slots were lost during downtime.`, 'warning');
        }

        return true;
    } catch (e) {
        console.error("Failed to load game state:", e);
        return false;
    }
}

// this part ensures that reset clears progress without wiping degree selection
export function clearGameState() {
    localStorage.removeItem('amisGameState');
    localStorage.removeItem('amisCrashData');
}
