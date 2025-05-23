let appContainer;
let mainHeading;

// Configuration constants
const COUNTDOWN_START_VALUE = 5;
const SINGLE_QR_IMAGE_SIZE = 150; // Pixel size for the QR code image itself (start & countdown)
const GRID_QR_IMAGE_SIZE = 90;    // Pixel size for QR code images in the grid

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
            showGridScreen();
        }
    }

    // Initiate the first step of the countdown (e.g., display "5")
    displayCountdownStep();
}

/**
 * Displays the 4x4 grid of "YOU LOSE" QR codes.
 */
function showGridScreen() {
    if (!appContainer || !mainHeading) return;

    mainHeading.textContent = "QR Code Grid - Scan one if you dare!";
    appContainer.innerHTML = ''; // Clear previous content
    appContainer.className = 'grid-mode'; // Apply grid container styling

    const gridSize = 4;
    const qrData = "YOU LOSE";

    for (let i = 0; i < gridSize * gridSize; i++) {
        const qrItemDiv = document.createElement('div');
        qrItemDiv.classList.add('qr-code-item');
        appContainer.appendChild(qrItemDiv);

        try {
            new window.QRCode(qrItemDiv, {
                text: qrData,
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
}