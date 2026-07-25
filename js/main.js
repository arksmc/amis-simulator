import { BATCH_SCHEDULE, GE_DECAY_MULTIPLIER } from './config.js';
import { gameState, saveGameState, loadGameState, clearGameState } from './state.js';
import { showNotification } from './notifications.js';
import { startAnxiety } from './systems/anxiety.js';
import { advanceDay } from './systems/day.js';
import {
    addToCart,
    removeFromCart,
    attemptSingleEnlist,
    attemptEnlistAll
} from './systems/enlistment.js';
import { initializeMission, updateMissionUI } from './systems/mission.js';
import {
    getBatchNameForDay,
    updateDayDisplay,
    searchCourses,
    renderCart,
    renderSchedule
} from './ui/render.js';

console.log("AMIS Simulator v4.2 - Day-by-Day Enlistment System Active");

// this part ensures that HTML onclick handlers can reach module functions
window.startGame = startGame;
window.advanceDay = advanceDay;
window.resetGame = resetGame;
window.attemptEnlistAll = attemptEnlistAll;
window.searchCourses = searchCourses;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.attemptSingleEnlist = attemptSingleEnlist;

// this part ensures that starting enlistment opens the day loop and anxiety engine
export function startGame() {
    gameState.gameStarted = true;
    document.getElementById("start-btn").style.display = "none";

    const dayBtn = document.getElementById("advance-day-btn");
    if (dayBtn) dayBtn.style.display = "inline-block";

    saveGameState();
    renderCart();
    startAnxiety();
    updateDayDisplay();
    showNotification(`⚡ ENLISTMENT PERIOD IS NOW OPEN. Day ${gameState.currentDay} - Batch ${getBatchNameForDay(gameState.currentDay)} can enlist.`, 'info');
}

// this part ensures that reset wipes saved progress and reloads a clean session
export function resetGame() {
    if (confirm("Are you sure you want to reset the game? All progress will be lost.")) {
        clearGameState();
        location.reload();
    }
}

// this part ensures that the page boots from login choices and any saved game state
document.addEventListener('DOMContentLoaded', function() {
    console.log("🎮 AMIS Simulator v4.2 - Initializing...");

    const selectedDegree = localStorage.getItem('selectedDegree');
    const selectedBatch = localStorage.getItem('selectedBatch');

    // this part ensures that players without a degree/batch are sent back to login
    if (!selectedDegree || !selectedBatch) {
        console.log("No degree/batch selected, redirecting to login...");
        window.location.href = 'login.html';
        return;
    }

    gameState.playerBatch = selectedBatch;
    console.log(`Player: ${selectedDegree}, Batch ${gameState.playerBatch}, Enlistment Day: ${BATCH_SCHEDULE[gameState.playerBatch]}`);

    const stateLoaded = loadGameState();

    if (stateLoaded) {
        console.log("✅ Game state restored");

        if (gameState.gameStarted) {
            console.log("🔄 Resuming game...");
            document.getElementById("start-btn").style.display = "none";
            const dayBtn = document.getElementById("advance-day-btn");
            if (dayBtn) dayBtn.style.display = "inline-block";
            startAnxiety();
            updateDayDisplay();
        }
    } else {
        console.log("🆕 Starting fresh game");
        initializeMission();
    }

    renderSchedule();
    renderCart();
    updateMissionUI();
    updateDayDisplay();

    console.log("✅ All systems initialized");
    console.log(`GE decay table ready (${Object.keys(GE_DECAY_MULTIPLIER).length} days)`);
});

console.log("AMIS Simulator v4.2 - Script loaded successfully.");
