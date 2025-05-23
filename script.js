let appContainer;
let mainHeading;

// Configuration constants
const COUNTDOWN_START_VALUE = 5;
const SINGLE_QR_IMAGE_SIZE = 150; // Pixel size for the QR code image itself (start & countdown)
const GRID_QR_IMAGE_SIZE = 90;    // Pixel size for QR code images in the grid
const GREEN_CIRCLE_QR_DATA = "🟢";
const GREEN_CIRCLE_QR_SIZE = GRID_QR_IMAGE_SIZE; // Use same size as grid QR codes
const GREEN_CIRCLE_ANIMATION_START_DELAY = 2000; // ms, delay before animation starts
const GREEN_CIRCLE_MOVE_INTERVAL = 1500; // ms, how often it moves

const GRID_ROWS = 4;
const GRID_COLS = 4;
const CELL_SIZE = 100; // px, from .qr-code-item width/height in CSS
const GAP_SIZE = 10;   // px, from grid-mode gap in CSS

// Global variables for the green circle element and its animation
let greenCircleQRCodeEl = null;
let currentGreenCircleRow = -1; 
let currentGreenCircleCol = -1;
let greenCircleMoveIntervalId = null;

document.addEventListener('DOMContentLoaded', () => {
    appContainer = document.getElementById('app-container');
    mainHeading = document.getElementById('main-heading');

    if (!appContainer || !mainHeading) {
        console.error("Essential HTML elements (app-container or main-heading) not found!");
        // Fallback: Display error in body if containers are missing
        document.body.innerHTML = '<h1 style="color: red;">Error: App initialization failed. Check console.</h1>';
        return;
    }

    // Ensure QRCode library is loaded
    if (typeof window.QRCode === "undefined") {
        console.error("QRCode.js library not loaded!");
        mainHeading.textContent = "Error: QR Code library missing!";
        return;
    }

    showStartScreen();
});

/**
 * Generates and displays a single centered QR code.
 * @param {string} data - The data to encode in the QR code.
 * @param {number} qrImageSize - The width and height of the QR code image.
 * @param {boolean} isClickable - Whether the QR code should be clickable.
 * @param {function|null} clickCallback - Function to call on click (if isClickable).
 */
function generateSingleCenteredQRCode(data, qrImageSize, isClickable, clickCallback) {
    if (!appContainer) return;

    appContainer.innerHTML = ''; // Clear previous content
    appContainer.className = 'single-qr-mode'; // Apply styling for centering

    const qrWrapperDiv = document.createElement('div');
    qrWrapperDiv.classList.add('single-qr-display');

    try {
        new window.QRCode(qrWrapperDiv, {
            text: data,
            width: qrImageSize,
            height: qrImageSize,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: window.QRCode.CorrectLevel.H
        });
    } catch (error) {
        console.error("Error generating single QR code:", error);
        qrWrapperDiv.textContent = "Error generating QR";
    }

    if (isClickable && typeof clickCallback === 'function') {
        qrWrapperDiv.classList.add('clickable');
        qrWrapperDiv.addEventListener('click', clickCallback, { once: true }); // Remove listener after one click
    }

    appContainer.appendChild(qrWrapperDiv);
}

/**
 * Displays the initial "Tap To Start!" screen.
 */
function showStartScreen() {
    if (!mainHeading) return;
    if (greenCircleMoveIntervalId) { // Clear any existing animation interval if game restarts
        clearInterval(greenCircleMoveIntervalId);
        greenCircleMoveIntervalId = null;
    }
    mainHeading.textContent = "QR Code Adventures";
    generateSingleCenteredQRCode("Tap To Start!", SINGLE_QR_IMAGE_SIZE, true, startCountdown);
}

/**
 * Starts and manages the countdown sequence.
 */
function startCountdown() {
    if (!mainHeading) return;
    mainHeading.textContent = "Get Ready...";
    let currentCount = COUNTDOWN_START_VALUE;

    function displayCountdownStep() {
        if (currentCount > 0) {
            generateSingleCenteredQRCode(String(currentCount), SINGLE_QR_IMAGE_SIZE, false, null);
            currentCount--;
            setTimeout(displayCountdownStep, 1000);
        } else {
            // Countdown finished (after "1" has been shown for 1 second)
            // Display "GO!"
            mainHeading.textContent = "GO!";
            generateSingleCenteredQRCode("GO!", SINGLE_QR_IMAGE_SIZE, false, null);
            // Then, after 1 second, show the grid
            setTimeout(showGridScreen, 1000);
        }
    }

    // Initiate the first step of the countdown (e.g., display "5")
    displayCountdownStep();
}

/**
 * Displays the 4x4 grid of "YOU LOSE" QR codes and the moving green circle.
 */
function showGridScreen() {
    if (!appContainer || !mainHeading) return;

    mainHeading.textContent = "Follow the Green Circle!";
    appContainer.innerHTML = ''; // Clear previous content
    appContainer.className = 'grid-mode'; // Apply grid container styling

    // Generate the "YOU LOSE" grid
    const gridSize = GRID_ROWS * GRID_COLS;
    const qrDataLose = "YOU LOSE";

    for (let i = 0; i < gridSize; i++) {
        const qrItemDiv = document.createElement('div');
        qrItemDiv.classList.add('qr-code-item');
        appContainer.appendChild(qrItemDiv);

        try {
            new window.QRCode(qrItemDiv, {
                text: qrDataLose,
                width: GRID_QR_IMAGE_SIZE,
                height: GRID_QR_IMAGE_SIZE,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: window.QRCode.CorrectLevel.H
            });
        } catch (error) {
            console.error("Error generating grid QR code for item " + i + ":", error);
            qrItemDiv.textContent = "Error"; // Fallback text
        }
    }

    // Create and add the green circle QR code
    greenCircleQRCodeEl = document.createElement('div');
    greenCircleQRCodeEl.classList.add('green-circle-qr');
    greenCircleQRCodeEl.style.width = `${GREEN_CIRCLE_QR_SIZE}px`;
    greenCircleQRCodeEl.style.height = `${GREEN_CIRCLE_QR_SIZE}px`;
    
    appContainer.appendChild(greenCircleQRCodeEl);

    try {
        new window.QRCode(greenCircleQRCodeEl, {
            text: GREEN_CIRCLE_QR_DATA,
            width: GREEN_CIRCLE_QR_SIZE,
            height: GREEN_CIRCLE_QR_SIZE,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: window.QRCode.CorrectLevel.L // Changed from H to L for the green circle
        });
    } catch (error) {
        console.error("Error generating green circle QR code:", error);
        greenCircleQRCodeEl.textContent = "Error"; // Fallback text
    }

    // Position it initially in the center of the grid container.
    const gridContainerWidth = GRID_COLS * CELL_SIZE + (GRID_COLS - 1) * GAP_SIZE;
    const gridContainerHeight = GRID_ROWS * CELL_SIZE + (GRID_ROWS - 1) * GAP_SIZE;
    
    greenCircleQRCodeEl.style.left = `${(gridContainerWidth - GREEN_CIRCLE_QR_SIZE) / 2}px`;
    greenCircleQRCodeEl.style.top = `${(gridContainerHeight - GREEN_CIRCLE_QR_SIZE) / 2}px`;

    currentGreenCircleRow = -1; // Reset position tracking, as it's centered, not on a cell initially
    currentGreenCircleCol = -1;

    // Start animation after a delay
    if (greenCircleMoveIntervalId) clearInterval(greenCircleMoveIntervalId);
    
    setTimeout(() => {
        moveGreenCircleQRCode(); // Initial move to a cell
        greenCircleMoveIntervalId = setInterval(moveGreenCircleQRCode, GREEN_CIRCLE_MOVE_INTERVAL);
    }, GREEN_CIRCLE_ANIMATION_START_DELAY);
}

/**
 * Moves the green circle QR code to a new random cell on the grid.
 */
function moveGreenCircleQRCode() {
    if (!greenCircleQRCodeEl || !appContainer.classList.contains('grid-mode')) {
        if (greenCircleMoveIntervalId) clearInterval(greenCircleMoveIntervalId);
        return;
    }

    let newRow, newCol;
    // Ensure it moves to a *new* cell if it's already on a cell (and grid has more than 1 cell)
    do {
        newRow = Math.floor(Math.random() * GRID_ROWS);
        newCol = Math.floor(Math.random() * GRID_COLS);
    } while (GRID_ROWS * GRID_COLS > 1 && newRow === currentGreenCircleRow && newCol === currentGreenCircleCol);

    currentGreenCircleRow = newRow;
    currentGreenCircleCol = newCol;

    // Calculate position to place the green QR within a grid cell's item area.
    // .qr-code-item is CELL_SIZE x CELL_SIZE (e.g., 100x100).
    // QR images are GRID_QR_IMAGE_SIZE (e.g., 90x90) and centered in item.
    // Offset for green circle (same size) to align with item's QR:
    const offsetXY = (CELL_SIZE - GREEN_CIRCLE_QR_SIZE) / 2; 

    const targetX = newCol * (CELL_SIZE + GAP_SIZE) + offsetXY;
    const targetY = newRow * (CELL_SIZE + GAP_SIZE) + offsetXY;
    
    greenCircleQRCodeEl.style.left = `${targetX}px`;
    greenCircleQRCodeEl.style.top = `${targetY}px`;
}