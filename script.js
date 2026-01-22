// DOM Elements
const tabs = document.querySelectorAll('.tab');
const cards = document.querySelectorAll('.card');
const qrModal = document.getElementById('qrModal');
const successModal = document.getElementById('successModal');
const dateBox = document.querySelector('.input-box');
const qrReaderDiv = document.getElementById('qr-reader');

// Variables
let autoSuccessTimer;
let mediaStream = null;
let countdownInterval;

// Tab Switching
function switchTab(index) {
    tabs.forEach((tab, i) => {
        tab.classList.toggle('active', i === index);
    });
}

// Outlet Selection
function selectOutlet(element) {
    cards.forEach(card => card.classList.remove('selected'));
    element.classList.add('selected');
}

// QR Modal (Real camera with auto-success)
async function openQR() {
    qrModal.classList.add('show');
    
    // Clear any existing timer
    if (autoSuccessTimer) {
        clearTimeout(autoSuccessTimer);
    }
    
    if (countdownInterval) {
        clearInterval(countdownInterval);
    }
    
    // Create countdown display
    const scannerOverlay = document.querySelector('.scanner-overlay');
    if (scannerOverlay) {
        let countdownDiv = scannerOverlay.querySelector('.countdown-display');
        if (!countdownDiv) {
            countdownDiv = document.createElement('div');
            countdownDiv.className = 'countdown-display';
            countdownDiv.innerHTML = 'Auto-success in: <span id="countdown">5</span>s';
            scannerOverlay.appendChild(countdownDiv);
        }
        countdownDiv.style.display = 'block';
    }
    
    // Start camera
    try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "environment", // Use back camera
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        });
        
        // Create video element
        const video = document.createElement('video');
        video.id = 'camera-stream';
        video.autoplay = true;
        video.playsInline = true;
        video.srcObject = mediaStream;
        
        // Clear previous content and add video
        qrReaderDiv.innerHTML = '';
        qrReaderDiv.appendChild(video);
        
        // Start countdown
        startCountdown();
        
    } catch (error) {
        console.error('Error accessing camera:', error);
        // Fallback to simulated camera if real camera fails
        qrReaderDiv.innerHTML = `
            <div style="width:100%;height:100%;background:#111;display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px;">
                <div style="text-align:center;">
                    <div style="font-size:48px;margin-bottom:20px;">📷</div>
                    <div>Camera access denied</div>
                    <div style="font-size:14px;margin-top:10px;color:#aaa;">Auto-success in: <span id="countdown">5</span>s</div>
                </div>
            </div>
        `;
        startCountdown();
    }
}

function startCountdown() {
    let countdown = 1;
    const countdownElement = document.getElementById('countdown');
    
    countdownInterval = setInterval(() => {
        countdown--;
        if (countdownElement) {
            countdownElement.textContent = countdown;
        }
        
        if (countdown <= 0) {
            clearInterval(countdownInterval);
        }
    }, 1000);
    
    // Auto show success modal after 5 seconds
    autoSuccessTimer = setTimeout(() => {
        closeQR();
        showSuccess();
    }, 2000);
}

function closeQR() {
    qrModal.classList.remove('show');
    
    // Clear timers
    if (autoSuccessTimer) {
        clearTimeout(autoSuccessTimer);
        autoSuccessTimer = null;
    }
    
    if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
    }
    
    // Stop camera stream
    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        mediaStream = null;
    }
    
    // Hide countdown display
    const countdownDiv = document.querySelector('.countdown-display');
    if (countdownDiv) {
        countdownDiv.style.display = 'none';
    }
}

// Success Modal
function showSuccess() {
    successModal.classList.add('show');
}

function closeSuccess() {
    successModal.classList.remove('show');
}

function availMeal() {
    alert('Meal availed successfully!');
    closeSuccess();
}

// Other functions
function showOutletSchedule() {
    alert('Outlet Schedule:\n\nBreakfast: 7:00 AM - 10:00 AM\nLunch: 12:00 PM - 3:00 PM\nDinner: 7:00 PM - 10:00 PM');
}

function showBookingTime() {
    alert('Booking Time Window:\n\nOpen: 6:00 AM\nClose: 10:00 PM\n\nBook at least 2 hours before meal time.');
}

function openProfile() {
    alert('User profile would open here');
}

function openDatePicker() {
    alert('Date picker would open here');
    
    const today = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    dateBox.innerHTML = `${today} – ${today} <i class="fas fa-calendar-alt"></i>`;
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    console.log('Kitchen Meal Booking System loaded');
    
    // Card selection
    cards.forEach(card => {
        card.addEventListener('click', function() {
            selectOutlet(this);
        });
    });
    
    // Tab switching
    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
            switchTab(index);
        });
    });
    
    // Select first outlet by default
    if (cards.length > 0) {
        selectOutlet(cards[0]);
    }
    
    // Header buttons
    document.querySelector('.fa-bars').addEventListener('click', () => {
        alert('Menu would open here');
    });
    
    document.querySelector('.fa-bookmark').addEventListener('click', () => {
        alert('Bookmarked items would appear here');
    });
    
    document.querySelector('.fa-qrcode').addEventListener('click', () => {
        openQR();
    });
    
    // Scan button in meal card
    document.querySelector('.scan-btn').addEventListener('click', openQR);
    
    // Cancel button in QR modal
    document.querySelector('.qr-cancel').addEventListener('click', closeQR);
    
    // Close modals on outside click
    document.addEventListener('click', (e) => {
        if (qrModal.classList.contains('show') && 
            !e.target.closest('.modal-content') && 
            !e.target.closest('.scan-btn')) {
            closeQR();
        }
        
        if (successModal.classList.contains('show') && 
            !e.target.closest('.success-card')) {
            closeSuccess();
        }
    });
    
    // Escape key to close modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeQR();
            closeSuccess();
        }
    });
});