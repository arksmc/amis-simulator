import { degreeGoals } from '../data.js';
import { gameState } from '../state.js';
import { showNotification } from '../notifications.js';

// this part ensures that the mission checklist reflects enlisted courses and win state
export function updateMissionUI() {
    const listContainer = document.getElementById("mission-list");
    if (!listContainer) return;

    listContainer.innerHTML = "";
    let completedCount = 0;

    gameState.currentTargetList.forEach(courseCode => {
        const isDone = gameState.enlistedCourses.some(c => c.code === courseCode);
        if (isDone) completedCount++;

        listContainer.innerHTML += `
            <li style="margin-bottom: 5px; color: ${isDone ? '#28a745' : '#333'}; 
                text-decoration: ${isDone ? 'line-through' : 'none'}; font-weight: ${isDone ? 'bold' : 'normal'};">
                ${courseCode} ${isDone ? '✓' : ''}
            </li>
        `;
    });

    // this part ensures that completing every target course ends the mission successfully
    if (completedCount === gameState.currentTargetList.length && gameState.currentTargetList.length > 0) {
        setTimeout(() => {
            showNotification("🎉 MISSION ACCOMPLISHED! You survived AMIS!", 'success');
            gameState.gameStarted = false;
        }, 500);
    }
}

// this part ensures that a fresh game picks a random track for the selected degree
export function initializeMission() {
    const selectedDegree = localStorage.getItem('selectedDegree') || 'BS CS';

    console.log(`Initializing mission for: ${selectedDegree}`);

    const possibleSchedules = degreeGoals[selectedDegree] || degreeGoals["BS CS"];
    const randomSchedule = possibleSchedules[Math.floor(Math.random() * possibleSchedules.length)];

    gameState.currentTargetList = randomSchedule.list;

    const degreeElement = document.getElementById("target-degree");
    if (degreeElement) {
        degreeElement.innerHTML = `
            ${selectedDegree}<br>
            <span style="font-size:0.75rem; color:#666; font-weight:normal;">Mission: ${randomSchedule.name}</span>
        `;
    }

    updateMissionUI();
}
