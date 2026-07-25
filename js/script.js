console.log("AMIS Simulator v4.2 - Day-by-Day Enlistment System Active");

// ============================================
// DAY-BY-DAY ENLISTMENT SYSTEM
// ============================================
const BATCH_SCHEDULE = {
    "2021": 1,  // Day 1 - Seniors/5th year
    "2022": 2,  // Day 2 - 4th year
    "2023": 3,  // Day 3 - 3rd year
    "2024": 4,  // Day 4 - 2nd year
    "2025": 5   // Day 5 - Freshmen
};

let currentDay = 1;
let playerBatch = null;

// GE courses decay faster on early days
const GE_DECAY_MULTIPLIER = {
    1: 3.0,  // Day 1: GEs decay 3x faster
    2: 2.5,  // Day 2: GEs decay 2.5x faster
    3: 2.0,  // Day 3: GEs decay 2x faster
    4: 1.5,  // Day 4: GEs decay 1.5x faster
    5: 1.0   // Day 5: Normal decay
};

// ============================================
// NOTIFICATION SYSTEM
// ============================================
function showNotification(message, type = 'error') {
    // Remove existing notifications
    const existing = document.getElementById('notification-banner');
    if (existing) existing.remove();
    
    const colors = {
        'error': { bg: '#f8d7da', border: '#dc3545', text: '#721c24' },
        'warning': { bg: '#fff3cd', border: '#ffc107', text: '#856404' },
        'success': { bg: '#d4edda', border: '#28a745', text: '#155724' },
        'info': { bg: '#d1ecf1', border: '#17a2b8', text: '#0c5460' }
    };
    
    const color = colors[type] || colors['error'];
    
    const banner = document.createElement('div');
    banner.id = 'notification-banner';
    banner.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: ${color.bg};
        color: ${color.text};
        padding: 15px 20px;
        text-align: center;
        border-bottom: 3px solid ${color.border};
        z-index: 9998;
        font-weight: 500;
        animation: slideDown 0.3s ease;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    `;
    banner.textContent = message;
    
    document.body.prepend(banner);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
        banner.style.animation = 'slideUp 0.3s ease';
        setTimeout(() => banner.remove(), 300);
    }, 4000);
}

// Add animation styles
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideDown {
        from { transform: translateY(-100%); }
        to { transform: translateY(0); }
    }
    @keyframes slideUp {
        from { transform: translateY(0); }
        to { transform: translateY(-100%); }
    }
`;
document.head.appendChild(notificationStyles);

// ============================================
// CRASH SYSTEM CONFIGURATION
// ============================================
const CRASH_CONFIG = {
    enabled: true,
    crashChance: 0.05,  // 5% chance per button click
    decayRate: 1500,    // Slots decay every 1.5 seconds during crash
    errorMessages: [
        "502 Bad Gateway",
        "500 Internal Server Error",
        "503 Service Unavailable",
        "Database Connection Lost"
    ]
};

let systemCrashed = false;
let anxietyInterval = null;

// ============================================
// LOCALSTORAGE PERSISTENCE SYSTEM
// ============================================
function saveGameState() {
    const selectedDegree = localStorage.getItem('selectedDegree') || 'BS CS';
    const selectedBatch = localStorage.getItem('selectedBatch') || '2025';
    
    const gameData = {
        myCart: myCart,
        enlistedCourses: enlistedCourses,
        courseCatalog: courseCatalog.map(c => ({
            id: c.id,
            slots: c.slots
        })),
        currentTargetList: currentTargetList,
        gameStarted: gameStarted,
        degree: selectedDegree,
        batch: selectedBatch,
        currentDay: currentDay,
        timestamp: Date.now()
    };
    localStorage.setItem('amisGameState', JSON.stringify(gameData));
}

function loadGameState() {
    const saved = localStorage.getItem('amisGameState');
    if (!saved) return false;
    
    try {
        const gameData = JSON.parse(saved);
        
        // Restore cart and enlisted courses
        myCart = gameData.myCart || [];
        enlistedCourses = gameData.enlistedCourses || [];
        currentTargetList = gameData.currentTargetList || [];
        gameStarted = gameData.gameStarted || false;
        currentDay = gameData.currentDay || 1;
        playerBatch = gameData.batch || localStorage.getItem('selectedBatch') || '2025';
        
        // Restore slot counts
        if (gameData.courseCatalog) {
            gameData.courseCatalog.forEach(saved => {
                const course = courseCatalog.find(c => c.id === saved.id);
                if (course) {
                    course.slots = saved.slots;
                }
            });
        }
        
        // Calculate time-based slot decay if there was a crash
        const crashData = localStorage.getItem('amisCrashData');
        if (crashData) {
            const crash = JSON.parse(crashData);
            const timePassed = Date.now() - crash.timestamp;
            const secondsPassed = Math.floor(timePassed / 1000);
            const slotsToDecay = Math.floor(secondsPassed / (CRASH_CONFIG.decayRate / 1000));
            
            console.log(`⚠️ CRASH RECOVERY: ${secondsPassed}s passed, decaying ${slotsToDecay} slots...`);
            
            // Apply decay to random courses (prioritize GEs)
            for (let i = 0; i < slotsToDecay; i++) {
                const randomCourse = courseCatalog[Math.floor(Math.random() * courseCatalog.length)];
                if (randomCourse.slots > 0) {
                    randomCourse.slots--;
                }
            }
            
            // Clear crash data
            localStorage.removeItem('amisCrashData');
            showNotification(`⚠️ System recovered from crash. ${slotsToDecay} slots were lost during downtime.`, 'warning');
        }
        
        return true;
    } catch (e) {
        console.error("Failed to load game state:", e);
        return false;
    }
}

function clearGameState() {
    localStorage.removeItem('amisGameState');
    localStorage.removeItem('amisCrashData');
    // Don't clear selectedDegree - they keep their course unless they manually change it
}

// ============================================
// CRASH TRIGGER SYSTEM (NGINX-style)
// ============================================
function triggerSystemCrash() {
    if (!CRASH_CONFIG.enabled) return;
    
    systemCrashed = true;
    
    // Save crash timestamp
    localStorage.setItem('amisCrashData', JSON.stringify({
        timestamp: Date.now()
    }));
    
    // Save current game state
    saveGameState();
    
    // Pick random error message
    const errorMsg = CRASH_CONFIG.errorMessages[
        Math.floor(Math.random() * CRASH_CONFIG.errorMessages.length)
    ];
    
    // Create NGINX-style crash page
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
    
    // Disable all interactive elements
    disableAllButtons();
    
    console.error(`💥 SYSTEM CRASH: ${errorMsg}`);
}

function disableAllButtons() {
    const buttons = document.querySelectorAll('button, input');
    buttons.forEach(btn => {
        btn.disabled = true;
        btn.style.opacity = '0.5';
        btn.style.cursor = 'not-allowed';
    });
}

function checkForCrash() {
    if (!CRASH_CONFIG.enabled || systemCrashed) return false;
    
    if (Math.random() < CRASH_CONFIG.crashChance) {
        triggerSystemCrash();
        return true;
    }
    return false;
}

// ============================================
// HELPER FUNCTIONS
// ============================================
function generateBuddyPair(name, section, dayLec, startLec, startLab) {
    const lecDays = dayLec === 2 ? ["M", "W"] : (dayLec === 3 ? ["T", "TH"] : ["W", "F"]);
    const labDay = lecDays[0];
    return [
        { 
            id: `${name.replace(/\s/g, '')}${section}L`, 
            code: `${name} - ${section} (Lecture)`, 
            units: 3, 
            time: `${formatTime(startLec)} - ${formatTime(startLec + 1.5)}`, 
            days: lecDays, 
            room: "TBA", 
            slots: 25, 
            totalSlots: 25, 
            gridData: { day: dayLec, start: startLec, duration: 1.5 } 
        },
        { 
            id: `${name.replace(/\s/g, '')}${section}Lab`, 
            code: `${name} - ${section} (Lab)`, 
            units: 2, 
            time: `${formatTime(startLab)} - ${formatTime(startLab + 3)}`, 
            days: [labDay], 
            room: "TBA Lab", 
            slots: 20, 
            totalSlots: 20, 
            gridData: { day: dayLec, start: startLab, duration: 3 } 
        }
    ];
}

function formatTime(hour) {
    const h = Math.floor(hour);
    const m = (hour % 1) * 60;
    const period = h >= 12 ? 'PM' : 'AM';
    const displayHour = h > 12 ? h - 12 : (h === 0 ? 12 : h);
    return `${String(displayHour).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

// ============================================
// EXPANDED DEGREE GOALS (4 Programs)
// ============================================
const degreeGoals = {
    "BS CS": [
        { 
            name: "Core CS Track", 
            list: [
                "CMSC 21 - A (Lecture)", 
                "CMSC 21 - A (Lab)", 
                "MATH 53 - A", 
                "HK 12 - B1 (Basketball)",
                "ARTS 1 - U"
            ] 
        },
        { 
            name: "Math Heavy Track", 
            list: [
                "CMSC 21 - B (Lecture)", 
                "CMSC 21 - B (Lab)", 
                "MATH 53 - B", 
                "STAT 101 - A",
                "ETHICS 1 - W"
            ] 
        },
        { 
            name: "Balanced Track", 
            list: [
                "CMSC 21 - C (Lecture)", 
                "CMSC 21 - C (Lab)", 
                "MATH 53 - C", 
                "HK 12 - V1 (Volleyball)",
                "KAS 1 - U"
            ] 
        }
    ],
    "BS ABE": [
        {
            name: "Engineering Core Track",
            list: [
                "MATH 53 - A",
                "MATH 28 - A",
                "AGRI 21 - A",
                "HK 13 - F1 (Frisbee)",
                "ETHICS 1 - Y"
            ]
        },
        {
            name: "Agricultural Focus Track",
            list: [
                "MATH 53 - B",
                "AGRI 21 - A",
                "AAE 111 - A",
                "HK 12 - B1 (Basketball)",
                "KAS 1 - X"
            ]
        },
        {
            name: "Systems Track",
            list: [
                "MATH 53 - C",
                "MATH 28 - B",
                "AAE 111 - A",
                "STAT 101 - B",
                "ARTS 1 - W"
            ]
        }
    ],
    "BS DevCom": [
        { 
            name: "DevCom Core Track", 
            list: [
                "DEVC 20 - A (Lecture)", 
                "DEVC 20 - A (Lab)", 
                "COMM 3 - X",
                "HIST 1 - U",
                "HK 13 - F1 (Frisbee)"
            ] 
        },
        {
            name: "Communication Focus Track",
            list: [
                "DEVC 20 - B (Lecture)",
                "DEVC 20 - B (Lab)",
                "COMM 3 - Y",
                "ARTS 1 - Z",
                "HK 13 - D1 (Dance)"
            ]
        },
        {
            name: "Development Track",
            list: [
                "DEVC 20 - C (Lecture)",
                "DEVC 20 - C (Lab)",
                "DEVC 30 - B (Lecture)",
                "HIST 1 - Z",
                "ETHICS 1 - Z"
            ]
        }
    ],
    "BS Chemistry": [
        { 
            name: "General Chemistry Track", 
            list: [
                "CHEM 17 - A", 
                "CHEM 17.1 - A", 
                "MATH 53 - A",
                "STAT 101 - C",
                "ETHICS 1 - Y"
            ] 
        },
        {
            name: "Analytical Track",
            list: [
                "CHEM 17 - B",
                "CHEM 17.1 - B",
                "MATH 53 - B",
                "MATH 28 - C",
                "HK 12 - V1 (Volleyball)"
            ]
        },
        {
            name: "Research Track",
            list: [
                "CHEM 17 - C",
                "CHEM 17.1 - C",
                "MATH 53 - C",
                "STAT 101 - A",
                "KAS 1 - Y"
            ]
        }
    ]
};

// ============================================
// COURSE CATALOG
// ============================================
const courseCatalog = [
    // === CMSC 21 (Buddy System) ===
    { id: "C21LA", code: "CMSC 21 - A (Lecture)", units: 3, time: "09:00 AM - 10:30 AM", days: ["T", "TH"], room: "ICS LH1", slots: 25, totalSlots: 25, gridData: { day: 3, start: 9, duration: 1.5 } },
    { id: "C21AA", code: "CMSC 21 - A (Lab)", units: 2, time: "01:00 PM - 04:00 PM", days: ["M"], room: "ICS PC1", slots: 20, totalSlots: 20, gridData: { day: 2, start: 13, duration: 3 } },
    { id: "C21LB", code: "CMSC 21 - B (Lecture)", units: 3, time: "10:30 AM - 12:00 PM", days: ["T", "TH"], room: "ICS LH1", slots: 25, totalSlots: 25, gridData: { day: 3, start: 10.5, duration: 1.5 } },
    { id: "C21AB", code: "CMSC 21 - B (Lab)", units: 2, time: "01:00 PM - 04:00 PM", days: ["W"], room: "ICS PC1", slots: 20, totalSlots: 20, gridData: { day: 4, start: 13, duration: 3 } },
    { id: "C21LC", code: "CMSC 21 - C (Lecture)", units: 3, time: "01:00 PM - 02:30 PM", days: ["T", "TH"], room: "ICS LH1", slots: 25, totalSlots: 25, gridData: { day: 3, start: 13, duration: 1.5 } },
    { id: "C21AC", code: "CMSC 21 - C (Lab)", units: 2, time: "01:00 PM - 04:00 PM", days: ["F"], room: "ICS PC1", slots: 20, totalSlots: 20, gridData: { day: 6, start: 13, duration: 3 } },

    // === DEVC 20 (Buddy System) ===
    ...generateBuddyPair("DEVC 20", "A", 2, 9, 13), 
    ...generateBuddyPair("DEVC 20", "B", 3, 10.5, 13),
    ...generateBuddyPair("DEVC 20", "C", 4, 13, 13),

    // === DEVC 30 & 40 ===
    ...generateBuddyPair("DEVC 30", "B", 3, 9, 13),
    ...generateBuddyPair("DEVC 40", "C", 4, 10.5, 13),

    // === CHEM 17 & 17.1 (Buddy System) ===
    { id: "CH17A", code: "CHEM 17 - A", units: 3, time: "08:00 AM - 09:30 AM", days: ["T", "TH"], room: "PS LH1", slots: 80, totalSlots: 80, gridData: { day: 3, start: 8, duration: 1.5 } },
    { id: "CH171A", code: "CHEM 17.1 - A", units: 2, time: "01:00 PM - 04:00 PM", days: ["T"], room: "PS Lab", slots: 20, totalSlots: 20, gridData: { day: 3, start: 13, duration: 3 } },
    { id: "CH17B", code: "CHEM 17 - B", units: 3, time: "10:30 AM - 12:00 PM", days: ["T", "TH"], room: "PS LH1", slots: 80, totalSlots: 80, gridData: { day: 3, start: 10.5, duration: 1.5 } },
    { id: "CH171B", code: "CHEM 17.1 - B", units: 2, time: "01:00 PM - 04:00 PM", days: ["TH"], room: "PS Lab", slots: 20, totalSlots: 20, gridData: { day: 5, start: 13, duration: 3 } },
    { id: "CH17C", code: "CHEM 17 - C", units: 3, time: "01:00 PM - 02:30 PM", days: ["M", "W"], room: "PS LH1", slots: 80, totalSlots: 80, gridData: { day: 2, start: 13, duration: 1.5 } },
    { id: "CH171C", code: "CHEM 17.1 - C", units: 2, time: "01:00 PM - 04:00 PM", days: ["F"], room: "PS Lab", slots: 20, totalSlots: 20, gridData: { day: 6, start: 13, duration: 3 } },

    // === HK 12 & 13 (PE Courses) ===
    { id: "HK12B", code: "HK 12 - B1 (Basketball)", isGE: true, units: 2, time: "08:00 AM - 11:00 AM", days: ["M"], room: "Gym", slots: 20, totalSlots: 20, gridData: { day: 2, start: 8, duration: 3 } },
    { id: "HK12V", code: "HK 12 - V1 (Volleyball)", isGE: true, units: 2, time: "01:00 PM - 04:00 PM", days: ["F"], room: "Gym", slots: 20, totalSlots: 20, gridData: { day: 6, start: 13, duration: 3 } },
    { id: "HK13F", code: "HK 13 - F1 (Frisbee)", isGE: true, units: 2, time: "08:00 AM - 11:00 AM", days: ["W"], room: "Field", slots: 20, totalSlots: 20, gridData: { day: 4, start: 8, duration: 3 } },
    { id: "HK13D", code: "HK 13 - D1 (Dance)", isGE: true, units: 2, time: "02:00 PM - 05:00 PM", days: ["TH"], room: "Studio", slots: 20, totalSlots: 20, gridData: { day: 5, start: 14, duration: 3 } },
    { id: "HK13T", code: "HK 13 - T1 (Tennis)", isGE: true, units: 2, time: "07:00 AM - 10:00 AM", days: ["S"], room: "Court", slots: 15, totalSlots: 15, gridData: { day: 7, start: 7, duration: 3 } },

    // === ARTS 1 ===
    { id: "ART1U", code: "ARTS 1 - U", isGE: true, units: 3, time: "09:00 AM - 10:30 AM", days: ["M", "W"], room: "CAS A1", slots: 40, totalSlots: 40, gridData: { day: 2, start: 9, duration: 1.5 } },
    { id: "ART1W", code: "ARTS 1 - W", isGE: true, units: 3, time: "10:30 AM - 12:00 PM", days: ["T", "TH"], room: "CAS A1", slots: 40, totalSlots: 40, gridData: { day: 3, start: 10.5, duration: 1.5 } },
    { id: "ART1Z", code: "ARTS 1 - Z", isGE: true, units: 3, time: "01:00 PM - 02:30 PM", days: ["W", "F"], room: "CAS A1", slots: 40, totalSlots: 40, gridData: { day: 4, start: 13, duration: 1.5 } },

    // === ETHICS 1 ===
    { id: "ETH1W", code: "ETHICS 1 - W", isGE: true, units: 3, time: "04:00 PM - 05:30 PM", days: ["M", "W"], room: "NCAS Aud", slots: 100, totalSlots: 100, gridData: { day: 2, start: 16, duration: 1.5 } },
    { id: "ETH1Y", code: "ETHICS 1 - Y", isGE: true, units: 3, time: "04:00 PM - 05:30 PM", days: ["T", "TH"], room: "NCAS Aud", slots: 100, totalSlots: 100, gridData: { day: 3, start: 16, duration: 1.5 } },
    { id: "ETH1Z", code: "ETHICS 1 - Z", isGE: true, units: 3, time: "10:30 AM - 12:00 PM", days: ["W", "F"], room: "NCAS Aud", slots: 100, totalSlots: 100, gridData: { day: 4, start: 10.5, duration: 1.5 } },

    // === KAS 1 ===
    { id: "KAS1U", code: "KAS 1 - U", isGE: true, units: 3, time: "07:00 AM - 08:30 AM", days: ["M", "W"], room: "CAS", slots: 35, totalSlots: 35, gridData: { day: 2, start: 7, duration: 1.5 } },
    { id: "KAS1X", code: "KAS 1 - X", isGE: true, units: 3, time: "01:00 PM - 02:30 PM", days: ["T", "TH"], room: "CAS", slots: 35, totalSlots: 35, gridData: { day: 3, start: 13, duration: 1.5 } },
    { id: "KAS1Y", code: "KAS 1 - Y", isGE: true, units: 3, time: "09:00 AM - 10:30 AM", days: ["W", "F"], room: "CAS", slots: 35, totalSlots: 35, gridData: { day: 4, start: 9, duration: 1.5 } },

    // === HIST 1 ===
    { id: "HIST1U", code: "HIST 1 - U", isGE: true, units: 3, time: "08:30 AM - 10:00 AM", days: ["M", "W"], room: "CAS", slots: 40, totalSlots: 40, gridData: { day: 2, start: 8.5, duration: 1.5 } },
    { id: "HIST1Z", code: "HIST 1 - Z", isGE: true, units: 3, time: "02:30 PM - 04:00 PM", days: ["T", "TH"], room: "CAS", slots: 40, totalSlots: 40, gridData: { day: 3, start: 14.5, duration: 1.5 } },

    // === COMM 3 ===
    { id: "COM3X", code: "COMM 3 - X", isGE: true, units: 3, time: "10:30 AM - 12:00 PM", days: ["M", "W"], room: "CDC", slots: 25, totalSlots: 25, gridData: { day: 2, start: 10.5, duration: 1.5 } },
    { id: "COM3Y", code: "COMM 3 - Y", isGE: true, units: 3, time: "01:00 PM - 02:30 PM", days: ["T", "TH"], room: "CDC", slots: 25, totalSlots: 25, gridData: { day: 3, start: 13, duration: 1.5 } },
    { id: "COM3W", code: "COMM 3 - W", isGE: true, units: 3, time: "09:00 AM - 10:30 AM", days: ["W", "F"], room: "CDC", slots: 25, totalSlots: 25, gridData: { day: 4, start: 9, duration: 1.5 } },

    // === MATH 53 (High Difficulty GE) ===
    { id: "M53A", code: "MATH 53 - A", isGE: true, units: 5, time: "08:30 AM - 10:00 AM", days: ["T", "W", "TH", "F"], room: "MB LH", slots: 40, totalSlots: 40, gridData: { day: 3, start: 8.5, duration: 1.5 } },
    { id: "M53B", code: "MATH 53 - B", isGE: true, units: 5, time: "10:30 AM - 12:00 PM", days: ["T", "W", "TH", "F"], room: "MB LH", slots: 40, totalSlots: 40, gridData: { day: 3, start: 10.5, duration: 1.5 } },
    { id: "M53C", code: "MATH 53 - C", isGE: true, units: 5, time: "01:00 PM - 02:30 PM", days: ["T", "W", "TH", "F"], room: "MB LH", slots: 40, totalSlots: 40, gridData: { day: 3, start: 13, duration: 1.5 } },

    // === STAT 101 ===
    { id: "ST101A", code: "STAT 101 - A", isGE: true, units: 3, time: "07:00 AM - 08:30 AM", days: ["W", "F"], room: "PS LH", slots: 25, totalSlots: 25, gridData: { day: 4, start: 7, duration: 1.5 } },
    { id: "ST101B", code: "STAT 101 - B", isGE: true, units: 3, time: "04:00 PM - 05:30 PM", days: ["M", "W"], room: "PS LH", slots: 5, totalSlots: 25, gridData: { day: 2, start: 16, duration: 1.5 } },
    { id: "ST101C", code: "STAT 101 - C", isGE: true, units: 3, time: "08:30 AM - 10:00 AM", days: ["T", "TH"], room: "PS LH", slots: 25, totalSlots: 25, gridData: { day: 3, start: 8.5, duration: 1.5 } },

    // === MATH 28 ===
    { id: "M28A", code: "MATH 28 - A", isGE: true, units: 3, time: "07:00 AM - 08:30 AM", days: ["T", "TH"], room: "MB 201", slots: 30, totalSlots: 30, gridData: { day: 3, start: 7, duration: 1.5 } },
    { id: "M28B", code: "MATH 28 - B", isGE: true, units: 3, time: "08:30 AM - 10:00 AM", days: ["W", "F"], room: "MB 201", slots: 30, totalSlots: 30, gridData: { day: 4, start: 8.5, duration: 1.5 } },
    { id: "M28C", code: "MATH 28 - C", isGE: true, units: 3, time: "01:00 PM - 02:30 PM", days: ["T", "TH"], room: "MB 201", slots: 30, totalSlots: 30, gridData: { day: 3, start: 13, duration: 1.5 } },

    // === AGRI & AAE ===
    { id: "AG21A", code: "AGRI 21 - A", units: 3, time: "08:00 AM - 09:30 AM", days: ["T", "TH"], room: "Agri Hall", slots: 30, totalSlots: 30, gridData: { day: 3, start: 8, duration: 1.5 } },
    { id: "AAE111A", code: "AAE 111 - A", units: 3, time: "10:30 AM - 12:00 PM", days: ["M", "W"], room: "CEM", slots: 25, totalSlots: 25, gridData: { day: 2, start: 10.5, duration: 1.5 } }
];

// State for the current mission
let currentTargetList = [];

// --- GAME STATE ---
let myCart = []; 
let enlistedCourses = []; 
let gameStarted = false;

// --- SEARCH FUNCTIONS ---
function searchCourses() {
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
        const inCart = myCart.find(c => c.id === course.id);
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

function addToCart(courseId) {
    if (checkForCrash()) return;
    
    const course = courseCatalog.find(c => c.id === courseId);
    
    const pushToCart = (item) => {
        if (!myCart.find(c => c.id === item.id)) {
            myCart.push(item);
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

// --- START GAME TRIGGER ---
function startGame() {
    gameStarted = true;
    document.getElementById("start-btn").style.display = "none"; 
    
    // Show day advancement button
    const dayBtn = document.getElementById("advance-day-btn");
    if (dayBtn) dayBtn.style.display = "inline-block";
    
    saveGameState();
    renderCart(); 
    startAnxiety(); 
    updateDayDisplay();
    showNotification(`⚡ ENLISTMENT PERIOD IS NOW OPEN. Day ${currentDay} - Batch ${getBatchNameForDay(currentDay)} can enlist.`, 'info');
}

// --- ADVANCE DAY (For testing and progression) ---
function advanceDay() {
    if (!gameStarted) {
        showNotification("⚠️ Start the enlistment period first", 'warning');
        return;
    }
    
    if (currentDay >= 5) {
        showNotification("⚠️ Already on final day (Day 5)", 'warning');
        return;
    }
    
    currentDay++;
    saveGameState();
    updateDayDisplay();
    
    const batchName = getBatchNameForDay(currentDay);
    showNotification(`📅 Advanced to Day ${currentDay}! Batch ${batchName} can now enlist.`, 'info');
    
    console.log(`Advanced to Day ${currentDay}. GE Decay Multiplier: ${GE_DECAY_MULTIPLIER[currentDay]}x`);
}

function getBatchNameForDay(day) {
    for (const [batch, batchDay] of Object.entries(BATCH_SCHEDULE)) {
        if (batchDay === day) return batch;
    }
    return "Unknown";
}

function updateDayDisplay() {
    const dayElement = document.getElementById("current-day-display");
    if (dayElement) {
        const batchName = getBatchNameForDay(currentDay);
        const playerCanEnlist = currentDay >= BATCH_SCHEDULE[playerBatch];
        const statusColor = playerCanEnlist ? '#28a745' : '#dc3545';
        const statusText = playerCanEnlist ? 'You can enlist' : `Wait until Day ${BATCH_SCHEDULE[playerBatch]}`;
        
        dayElement.innerHTML = `
            <strong>Day ${currentDay}</strong> of 5 | 
            Batch ${batchName} Priority | 
            <span style="color: ${statusColor}; font-weight: bold;">${statusText}</span>
        `;
    }
}

// --- RESET GAME ---
function resetGame() {
    if (confirm("Are you sure you want to reset the game? All progress will be lost.")) {
        clearGameState();
        location.reload();
    }
}

// --- RENDER CART ---
function renderCart() {
    const container = document.getElementById("course-list");
    if (!container) return;
    
    container.innerHTML = ""; 

    if (myCart.length === 0) {
        container.innerHTML = "<p style='text-align:center; color:#999; padding:20px;'>Your cart is empty. Search for classes below.</p>";
        return;
    }

    myCart.forEach(course => {
        const isEnlisted = enlistedCourses.find(c => c.id === course.id);
        
        let btnText = "Enlist";
        let btnStyle = "";
        let btnDisabled = "";

        if (!gameStarted) {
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

        // Show "CLOSED" instead of "0/X"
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

function removeFromCart(courseId) {
    if (gameStarted) return; 
    myCart = myCart.filter(c => c.id !== courseId);
    saveGameState();
    renderCart();
}

// --- RENDER SCHEDULE ---
function renderSchedule() {
    const container = document.querySelector(".schedule-container");
    if(!container) return; 

    let gridHTML = `<div class="schedule-grid">`;
    const days = ["Time", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    days.forEach(d => gridHTML += `<div class="grid-header">${d}</div>`);

    for (let i = 7; i <= 19; i++) {
        gridHTML += `<div class="time-label" style="grid-row: ${i - 5}">${i}:00</div>`;
        for(let j=0; j<6; j++) gridHTML += `<div class="grid-cell"></div>`;
    }

    let blocksHTML = "";
    enlistedCourses.forEach(course => {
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

// --- ENLISTMENT LOGIC ---
function attemptSingleEnlist(courseId, btnElement) {
    if (!gameStarted) return;
    if (checkForCrash()) return;

    // Check if it's the player's scheduled day
    const playerEnlistmentDay = BATCH_SCHEDULE[playerBatch];
    if (currentDay < playerEnlistmentDay) {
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
        
        const course = myCart.find(c => c.id === courseId);
        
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
            enlistedCourses.push(course);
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

function resetButton(btn, text) {
    btn.innerText = text;
    btn.style.opacity = "1";
    btn.disabled = false;
}

function attemptEnlistAll() {
    if (!gameStarted) { 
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

function hasConflict(newCourse) {
    for (let existing of enlistedCourses) {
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

// --- ANXIETY ENGINE ---
function startAnxiety() {
    console.log("Anxiety Engine Started...");
    
    if (anxietyInterval) {
        clearInterval(anxietyInterval);
    }
    
    anxietyInterval = setInterval(() => {
        if (!gameStarted || systemCrashed) return; 

        const randomIndex = Math.floor(Math.random() * courseCatalog.length); 
        const course = courseCatalog[randomIndex];
        const isEnlisted = enlistedCourses.find(c => c.id === course.id);
        
        if (!isEnlisted && course.slots > 0) {
            // GE courses decay faster on early days
            const isGE = course.isGE || false;
            const decayMultiplier = isGE ? (GE_DECAY_MULTIPLIER[currentDay] || 1.0) : 1.0;
            const decayChance = 0.5 * decayMultiplier;
            
            if (Math.random() < decayChance) {
                course.slots--;
                console.log(`[Day ${currentDay}] Slot stolen from ${course.code}. Remaining: ${course.slots} (GE: ${isGE}, Multiplier: ${decayMultiplier.toFixed(1)}x)`);
                saveGameState();
                renderCart(); 
            }
        }
    }, 1500); 
}

// --- MISSION LOGIC ---
function initializeMission() {
    const selectedDegree = localStorage.getItem('selectedDegree') || 'BS CS';
    
    console.log(`Initializing mission for: ${selectedDegree}`);
    
    const possibleSchedules = degreeGoals[selectedDegree] || degreeGoals["BS CS"];
    const randomSchedule = possibleSchedules[Math.floor(Math.random() * possibleSchedules.length)];
    
    currentTargetList = randomSchedule.list;
    
    const degreeElement = document.getElementById("target-degree");
    if(degreeElement) {
        degreeElement.innerHTML = `
            ${selectedDegree}<br>
            <span style="font-size:0.75rem; color:#666; font-weight:normal;">Mission: ${randomSchedule.name}</span>
        `;
    }
    
    updateMissionUI();
}

function updateMissionUI() {
    const listContainer = document.getElementById("mission-list");
    if(!listContainer) return;
    
    listContainer.innerHTML = "";
    let completedCount = 0;

    currentTargetList.forEach(courseCode => {
        const isDone = enlistedCourses.some(c => c.code === courseCode);
        if(isDone) completedCount++;
        
        listContainer.innerHTML += `
            <li style="margin-bottom: 5px; color: ${isDone ? '#28a745' : '#333'}; 
                text-decoration: ${isDone ? 'line-through' : 'none'}; font-weight: ${isDone ? 'bold' : 'normal'};">
                ${courseCode} ${isDone ? '✓' : ''}
            </li>
        `;
    });

    // WIN CONDITION
    if (completedCount === currentTargetList.length && currentTargetList.length > 0) {
        setTimeout(() => {
            showNotification("🎉 MISSION ACCOMPLISHED! You survived AMIS!", 'success');
            gameStarted = false; 
        }, 500);
    }
}

// --- INITIALIZE ---
document.addEventListener('DOMContentLoaded', function() {
    console.log("🎮 AMIS Simulator v4.2 - Initializing...");
    
    // Check if user has selected both degree and batch
    const selectedDegree = localStorage.getItem('selectedDegree');
    const selectedBatch = localStorage.getItem('selectedBatch');
    
    if (!selectedDegree || !selectedBatch) {
        console.log("No degree/batch selected, redirecting to login...");
        window.location.href = 'login.html';
        return;
    }
    
    playerBatch = selectedBatch;
    console.log(`Player: ${selectedDegree}, Batch ${playerBatch}, Enlistment Day: ${BATCH_SCHEDULE[playerBatch]}`);
    
    const stateLoaded = loadGameState();
    
    if (stateLoaded) {
        console.log("✅ Game state restored");
        
        if (gameStarted) {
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
});

console.log("AMIS Simulator v4.2 - Script loaded successfully.");