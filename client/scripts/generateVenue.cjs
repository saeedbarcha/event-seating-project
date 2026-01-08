
const fs = require('fs');
const path = require('path');

const SEAT_COUNT = 15000;
// Venue layout: 3 Sections.
// Section 1 (Premium): Front. 50 rows x 60 cols = 3000 seats.
// Section 2 (Standard): Middle. 80 rows x 100 cols = 8000 seats.
// Section 3 (Balcony): Back. 40 rows x 100 cols = 4000 seats.

const sections = [
    { name: 'Premium', rows: 50, cols: 60, price: 150, startY: 0, color: '#FFD700' },
    { name: 'Standard', rows: 80, cols: 100, price: 100, startY: 600, color: '#C0C0C0' }, // gap
    { name: 'Balcony', rows: 40, cols: 100, price: 50, startY: 1500, color: '#CD7F32' }, // gap
];

const seats = [];

let idCounter = 1;

sections.forEach(section => {
    const { name, rows, cols, price, startY } = section;

    // We're centering everything on a 5000px canvas.
    // The visual center is x=2500.
    const sectionWidth = cols * 30;
    const startX = 2500 - (sectionWidth / 2);

    // Shift the whole seating block down a bit to leave room for the stage
    const startY_offset = startY + 400;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            seats.push({
                id: `s${idCounter++}`,
                section: name,
                row: r + 1,
                seat: c + 1,
                x: startX + (c * 30),
                y: startY_offset + (r * 30),
                status: Math.random() > 0.8 ? 'taken' : 'available', // 20% taken
                price
            });
        }
    }
});

const output = {
    venueName: "Mega Arena",
    seats
};

const outputPath = path.resolve(__dirname, '../public/venue.json');

// Ensure directory exists
const dir = path.dirname(outputPath);
if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
}

fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));

console.log(`Generated ${seats.length} seats in ${outputPath}`);
