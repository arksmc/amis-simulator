import { GE_DECAY_MULTIPLIER } from '../config.js';
import { gameState, saveGameState } from '../state.js';
import { showNotification } from '../notifications.js';
import { getBatchNameForDay, updateDayDisplay } from '../ui/render.js';

// this part ensures that the simulation moves forward one enlistment day at a time
export function advanceDay() {
    if (!gameState.gameStarted) {
        showNotification("⚠️ Start the enlistment period first", 'warning');
        return;
    }

    if (gameState.currentDay >= 5) {
        showNotification("⚠️ Already on final day (Day 5)", 'warning');
        return;
    }

    gameState.currentDay++;
    saveGameState();
    updateDayDisplay();

    const batchName = getBatchNameForDay(gameState.currentDay);
    showNotification(`📅 Advanced to Day ${gameState.currentDay}! Batch ${batchName} can now enlist.`, 'info');

    console.log(`Advanced to Day ${gameState.currentDay}. GE Decay Multiplier: ${GE_DECAY_MULTIPLIER[gameState.currentDay]}x`);
}
