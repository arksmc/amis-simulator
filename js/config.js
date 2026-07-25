// this part ensures that batch years map to the correct enlistment priority day
export const BATCH_SCHEDULE = {
    "2021": 1, // Day 1 - Seniors/5th year
    "2022": 2, // Day 2 - 4th year
    "2023": 3, // Day 3 - 3rd year
    "2024": 4, // Day 4 - 2nd year
    "2025": 5  // Day 5 - Freshmen
};

// this part ensures that GE courses decay faster on earlier enlistment days
export const GE_DECAY_MULTIPLIER = {
    1: 3.0, // Day 1: GEs decay 3x faster
    2: 2.5, // Day 2: GEs decay 2.5x faster
    3: 2.0, // Day 3: GEs decay 2x faster
    4: 1.5, // Day 4: GEs decay 1.5x faster
    5: 1.0  // Day 5: Normal decay
};

// this part ensures that fake outages use a single tunable crash policy
export const CRASH_CONFIG = {
    enabled: true,
    crashChance: 0.05, // 5% chance per button click
    decayRate: 1500,   // slots decay every 1.5 seconds during crash
    errorMessages: [
        "502 Bad Gateway",
        "500 Internal Server Error",
        "503 Service Unavailable",
        "Database Connection Lost"
    ]
};
