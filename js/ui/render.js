import { BATCH_SCHEDULE } from '../config.js';
import { courseCatalog } from '../data.js';
import { gameState } from '../state.js';
import { checkForCrash } from '../systems/crash.js';

// this part ensures that a day number can be shown as the matching batch year
export function getBatchNameForDay(day) {
    for (const [batch, batchDay] of Object.entries(BATCH_SCHEDULE)) {
        if (batchDay === day) return batch;
    }
    return "Unknown";
}

// this part ensures that the day banner shows whether the player may enlist yet
export function updateDayDisplay() {
    const dayElement = document.getElementById("current-day-display");
    if (!dayElement) return;

    const batchName = getBatchNameForDay(gameState.currentDay);
    const playerCanEnlist = gameState.currentDay >= BATCH_SCHEDULE[gameState.playerBatch];
    const statusColor = playerCanEnlist ? '#28a745' : '#dc3545';
    const statusText = playerCanEnlist ? 'You can enlist' : `Wait until Day ${BATCH_SCHEDULE[gameState.playerBatch]}`;

    dayElement.innerHTML = `
        <strong>Day ${gameState.currentDay}</strong> of 5 | 
        Batch ${batchName} Priority | 
        <span style="color: ${statusColor}; font-weight: bold;">${statusText}</span>
    `;
}

// this part ensures that search results match the typed course code query
export function searchCourses() {
    if (checkForCrash()) return;

    const query = document.getElementById("search-input").value.toUpperCase();
    const resultsContainer = document.getElementById("search-results");
    resultsContainer.innerHTML = "";

    if (!query) return;

    const results = courseCatalog.filter(c => c.code.toUpperCase().includes(query));

    if (results.length === 0) {
        resultsContainer.innerHTML = "<p style='color:#666; font-style:italic;'>No courses found.</p>";
        return;
    }

    results.forEach(course => {
        const inCart = gameState.myCart.find(c => c.id === course.id);
        const btnState = inCart ? 'disabled style="background-color:#ccc"' : '';
        const btnText = inCart ? 'Added' : 'Add';

        const resultHTML = `
            <div style="border-bottom:1px solid #eee; padding: 10px; display:flex; justify-content:space-between; align-items:center;">
                <div>
                    <strong>${course.code}</strong><br>
                    <span style="font-size:0.85rem; color:#666;">${course.time} | ${course.room}</span>
                </div>
                <button onclick="addToCart('${course.id}')" ${btnState} 
                    style="background: #28a745; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer;">
                    ${btnText}
                </button>
            </div>
        `;
        resultsContainer.innerHTML += resultHTML;
    });
}

// this part ensures that the active enlistment panel mirrors the current cart
export function renderCart() {
    const container = document.getElementById("course-list");
    if (!container) return;

    container.innerHTML = "";

    if (gameState.myCart.length === 0) {
        container.innerHTML = "<p style='text-align:center; color:#999; padding:20px;'>Your cart is empty. Search for classes below.</p>";
        return;
    }

    gameState.myCart.forEach(course => {
        const isEnlisted = gameState.enlistedCourses.find(c => c.id === course.id);

        let btnText = "Enlist";
        let btnStyle = "";
        let btnDisabled = "";

        if (!gameState.gameStarted) {
            btnText = "Waiting...";
            btnStyle = 'background-color:#ccc; cursor:not-allowed;';
            btnDisabled = "disabled";
        } else if (isEnlisted) {
            btnText = "Enlisted";
            btnStyle = 'background-color:gray; cursor:not-allowed;';
            btnDisabled = "disabled";
        }

        let badgeClass = "slots-badge";
        if (course.slots === 0) badgeClass += " slots-full";
        else if (course.slots < 5) badgeClass += " slots-low";

        // this part ensures that a full section is shown as CLOSED instead of 0 slots
        const slotDisplay = course.slots === 0 ? 'CLOSED' : `${course.slots}/${course.totalSlots}`;

        const cardHTML = `
        <div class="course-card">
            <div class="cc-header">
                <div class="cc-header-left">
                    <span>${course.code}</span>
                    <span class="units-badge">${course.units} units</span>
                </div>
                <span>▼</span>
            </div>
            <div class="cc-body">
                <div class="class-details">
                    <span class="detail-row">Time: ${course.time}</span>
                    <span class="detail-row">Days: ${course.days.join('')}</span>
                    <span class="detail-row">Location: ${course.room}</span>
                    <span class="${badgeClass}">${slotDisplay}</span>
                </div>
                <div class="action-col">
                    <span class="status-text">Bookmarked</span>
                    <div class="btn-group">
                        <button class="btn-enlist" onclick="attemptSingleEnlist('${course.id}', this)" style="${btnStyle}" ${btnDisabled}>${btnText}</button>
                        <button class="btn-remove" onclick="removeFromCart('${course.id}')">Remove</button>
                    </div>
                </div>
            </div>
        </div>`;
        container.innerHTML += cardHTML;
    });
}

// this part ensures that enlisted classes appear on the weekly schedule grid
export function renderSchedule() {
    const container = document.querySelector(".schedule-container");
    if (!container) return;

    let gridHTML = `<div class="schedule-grid">`;
    const days = ["Time", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    days.forEach(d => gridHTML += `<div class="grid-header">${d}</div>`);

    for (let i = 7; i <= 19; i++) {
        gridHTML += `<div class="time-label" style="grid-row: ${i - 5}">${i}:00</div>`;
        for (let j = 0; j < 6; j++) gridHTML += `<div class="grid-cell"></div>`;
    }

    let blocksHTML = "";
    gameState.enlistedCourses.forEach(course => {
        const rowStart = (course.gridData.start - 7) + 2;
        const rowSpan = course.gridData.duration;
        const col = course.gridData.day;

        blocksHTML += `
            <div class="class-block" style="grid-column: ${col}; grid-row: ${rowStart} / span ${Math.ceil(rowSpan)};">
                <strong>${course.code}</strong>
                <span>${course.room}</span>
            </div>
        `;
    });

    gridHTML += blocksHTML + `</div>`;
    container.innerHTML = gridHTML;
}
