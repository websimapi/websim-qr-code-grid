// import 'qrcode'; // Removed: QRCode will be available globally via the script tag in index.html

document.addEventListener('DOMContentLoaded', () => {
    const gridContainer = document.getElementById('qr-grid-container');
    const gridSize = 4;
    const qrData = "YOU LOSE";

    if (!gridContainer) {
        console.error("Grid container not found!");
        return;
    }

    for (let i = 0; i < gridSize * gridSize; i++) {
        const qrItem = document.createElement('div');
        qrItem.classList.add('qr-code-item');
        qrItem.id = `qr-${i}`;
        gridContainer.appendChild(qrItem);

        try {
            // Use window.QRCode as the library attaches itself to the global scope
            new window.QRCode(qrItem, {
                text: qrData,
                width: 90, // Slightly smaller than container to fit border
                height: 90,
                colorDark : "#000000",
                colorLight : "#ffffff",
                correctLevel : window.QRCode.CorrectLevel.H // Access CorrectLevel via window.QRCode
            });
        } catch (error) {
            console.error("Error generating QR code for item " + i + ":", error);
            qrItem.textContent = "Error"; // Fallback text
        }
    }
});