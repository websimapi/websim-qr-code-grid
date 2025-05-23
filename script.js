import QRCode from 'qrcode';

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
            new QRCode(qrItem, {
                text: qrData,
                width: 90, // Slightly smaller than container to fit border
                height: 90,
                colorDark : "#000000",
                colorLight : "#ffffff",
                correctLevel : QRCode.CorrectLevel.H
            });
        } catch (error) {
            console.error("Error generating QR code for item " + i + ":", error);
            qrItem.textContent = "Error"; // Fallback text
        }
    }
});

