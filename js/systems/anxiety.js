import { GE_DECAY_MULTIPLIER } from '../config.js';
import { courseCatalog } from '../data.js';
import { gameState, saveGameState } from '../state.js';
import { renderCart } from '../ui/render.js';

// this part ensures that open sections keep losing slots while enlistment is active
export function startAnxiety() {
    console.log("Anxiety Engine Started...");

    if (gameState.anxietyInterval) {
        clearInterval(gameState.anxietyInterval);
    }

    gameState.anxietyInterval = setInterval(() => {
        if (!gameState.gameStarted || gameState.systemCrashed) return;

        const randomIndex = Math.floor(Math.random() * courseCatalog.length);
        const course = courseCatalog[randomIndex];
        const isEnlisted = gameState.enlistedCourses.find(c => c.id === course.id);

        if (!isEnlisted && course.slots > 0) {
            // this part ensures that GE courses are drained faster on early days
            const isGE = course.isGE || false;
            const decayMultiplier = isGE ? (GE_DECAY_MULTIPLIER[gameState.currentDay] || 1.0) : 1.0;
            const decayChance = 0.5 * decayMultiplier;

            if (Math.random() < decayChance) {
                course.slots--;
                console.log(`[Day ${gameState.currentDay}] Slot stolen from ${course.code}. Remaining: ${course.slots} (GE: ${isGE}, Multiplier: ${decayMultiplier.toFixed(1)}x)`);
                saveGameState();
                renderCart();
            }
        }
    }, 1500);
}
