// this part ensures that decimal hours become readable AM/PM clock labels
export function formatTime(hour) {
    const h = Math.floor(hour);
    const m = (hour % 1) * 60;
    const period = h >= 12 ? 'PM' : 'AM';
    const displayHour = h > 12 ? h - 12 : (h === 0 ? 12 : h);
    return `${String(displayHour).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

// this part ensures that lecture and lab sections are generated as a linked pair
export function generateBuddyPair(name, section, dayLec, startLec, startLab) {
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

// this part ensures that each degree program has concrete mission tracks to complete
export const degreeGoals = {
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

// this part ensures that the searchable catalog is the single source of section data
export const courseCatalog = [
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
