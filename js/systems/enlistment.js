import { BATCH_SCHEDULE } from '../config.js';
import { courseCatalog } from '../data.js';
import { gameState, saveGameState } from '../state.js';
import { showNotification } from '../notifications.js';
import { checkForCrash } from './crash.js';
import { updateMissionUI } from './mission.js';
import { renderCart, renderSchedule, searchCourses } from '../ui/render.js';

// this part ensures that a lecture also pulls its matching lab into the cart
export function addToCart(courseId) {
    if (checkForCrash()) return;

    const course = courseCatalog.find(c => c.id === courseId);

    const pushToCart = (item) => {
        if (!gameState.myCart.find(c => c.id === item.id)) {
            gameState.myCart.push(item);
        }
    };

    if (course) {
        pushToCart(course);

        // BUDDY LOGIC
        const isMain = !course.code.includes("Lab") && !course.code.includes(".1");

        if (isMain) {
            const baseCode = course.code.split(" - ")[0];
            const sectionLetter = course.code.split(" - ")[1]?.split(" ")[0];

            if (sectionLetter) {
                const labMatch = courseCatalog.find(c =>
                    c.code.startsWith(baseCode) &&
                    (c.code.includes("Lab") || c.code.includes(".1")) &&
                    c.code.includes(`- ${sectionLetter}`)
                );

                if (labMatch) pushToCart(labMatch);
            }
        }

        saveGameState();
        renderCart();
        searchCourses();
        showNotification(`✓ Added ${course.code} to cart`, 'success');
    }
}

// this part ensures that cart edits are only allowed before enlistment opens
export function removeFromCart(courseId) {
    if (gameState.gameStarted) return;
    gameState.myCart = gameState.myCart.filter(c => c.id !== courseId);
    saveGameState();
    renderCart();
}

// this part ensures that overlapping class times are treated as a schedule conflict
export function hasConflict(newCourse) {
    for (let existing of gameState.enlistedCourses) {
        if (existing.gridData.day === newCourse.gridData.day) {
            const newStart = newCourse.gridData.start;
            const newEnd = newStart + newCourse.gridData.duration;
            const existStart = existing.gridData.start;
            const existEnd = existStart + existing.gridData.duration;
            if (newStart < existEnd && newEnd > existStart) return true;
        }
    }
    return false;
}

function resetButton(btn, text) {
    btn.innerText = text;
    btn.style.opacity = "1";
    btn.disabled = false;
}

// this part ensures that a single enlist attempt waits, validates, then succeeds or fails
export function attemptSingleEnlist(courseId, btnElement) {
    if (!gameState.gameStarted) return;
    if (checkForCrash()) return;

    // this part ensures that players cannot enlist before their batch priority day
    const playerEnlistmentDay = BATCH_SCHEDULE[gameState.playerBatch];
    if (gameState.currentDay < playerEnlistmentDay) {
        showNotification(`❌ You may not enlist as it is not your scheduled date yet. Your enlistment starts on Day ${playerEnlistmentDay}.`, 'error');
        return;
    }

    const originalText = btnElement.innerText;
    btnElement.innerText = "...";
    btnElement.style.opacity = "0.7";
    btnElement.disabled = true;

    const lag = Math.floor(Math.random() * 2000) + 1000;

    setTimeout(() => {
        if (checkForCrash()) return;

        const course = gameState.myCart.find(c => c.id === courseId);

        if (!course) {
            showNotification("❌ ERROR: Course not found in cart", 'error');
            resetButton(btnElement, originalText);
            return;
        }

        if (course.slots <= 0) {
            showNotification(`❌ FAILED: ${course.code} is CLOSED. No slots available.`, 'error');
            resetButton(btnElement, originalText);
            return;
        }

        if (hasConflict(course)) {
            showNotification(`❌ FAILED: Schedule conflict with ${course.code}!`, 'error');
            resetButton(btnElement, originalText);
            return;
        }

        if (Math.random() < 0.6) {
            // SUCCESS
            course.slots--;
            gameState.enlistedCourses.push(course);
            saveGameState();
            renderSchedule();
            renderCart();
            updateMissionUI();
            showNotification(`✓ SUCCESS: Enlisted in ${course.code}`, 'success');
        } else {
            // FAILURE
            const excuses = ["Slot taken by another student", "Database lock timeout", "Prerequisite check failed", "Session expired"];
            showNotification(`❌ FAILED: ${excuses[Math.floor(Math.random() * excuses.length)]}`, 'error');
            resetButton(btnElement, originalText);
        }
    }, lag);
}

// this part ensures that Enlist All always feels like a gateway timeout failure
export function attemptEnlistAll() {
    if (!gameState.gameStarted) {
        showNotification("⚠️ Enlistment not open yet", 'warning');
        return;
    }

    if (checkForCrash()) return;

    const btn = document.getElementById("enlist-all-btn");
    if (!btn) return;

    const originalText = btn.innerText;
    btn.innerText = "Processing...";
    btn.style.opacity = "0.7";

    setTimeout(() => {
        if (checkForCrash()) return;

        showNotification("❌ 504 Gateway Timeout: Server didn't respond in time", 'error');
        btn.innerText = originalText;
        btn.style.opacity = "1";
    }, 3000);
}
