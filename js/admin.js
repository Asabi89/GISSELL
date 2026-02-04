// GUSTAVE - Admin Panel JavaScript with Firebase

document.addEventListener('DOMContentLoaded', function() {
    // Security Gate
    const adminGate = document.getElementById('adminGate');
    const verifyBtn = document.getElementById('verifyBtn');
    const securityAnswer = document.getElementById('securityAnswer');
    const gateError = document.getElementById('gateError');
    const correctAnswer = 'david';

    // Check if already authenticated in this session
    if (sessionStorage.getItem('adminAuthenticated') === 'true') {
        adminGate.classList.add('hidden');
    }

    verifyBtn.addEventListener('click', checkAnswer);
    securityAnswer.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') checkAnswer();
    });

    function checkAnswer() {
        const answer = securityAnswer.value.trim().toLowerCase();
        if (answer === correctAnswer) {
            adminGate.classList.add('hidden');
            sessionStorage.setItem('adminAuthenticated', 'true');
        } else {
            gateError.textContent = 'Mauvaise réponse. Réessayez.';
            securityAnswer.value = '';
            securityAnswer.focus();
        }
    }

    // Navigation between sections
    const navLinks = document.querySelectorAll('.admin-nav a');
    const sections = document.querySelectorAll('.admin-section');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = link.getAttribute('data-section');
            
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            sections.forEach(s => s.classList.remove('active'));
            document.getElementById('section-' + sectionId).classList.add('active');
        });
    });

    // Color picker sync
    const colorPickers = [
        { picker: 'colorPrimary', text: 'colorPrimaryText' },
        { picker: 'colorDark', text: 'colorDarkText' },
        { picker: 'colorBackground', text: 'colorBackgroundText' }
    ];

    colorPickers.forEach(({ picker, text }) => {
        const pickerEl = document.getElementById(picker);
        const textEl = document.getElementById(text);

        if (pickerEl && textEl) {
            pickerEl.addEventListener('input', () => {
                textEl.value = pickerEl.value.toUpperCase();
            });

            textEl.addEventListener('input', () => {
                if (/^#[0-9A-Fa-f]{6}$/.test(textEl.value)) {
                    pickerEl.value = textEl.value;
                }
            });
        }
    });

    // Range slider value display
    const heroOverlay = document.getElementById('heroOverlay');
    const rangeValue = document.querySelector('.range-value');
    
    if (heroOverlay && rangeValue) {
        heroOverlay.addEventListener('input', () => {
            rangeValue.textContent = heroOverlay.value + '%';
        });
    }

    // Image upload and convert to base64
    function setupImageUpload(inputId, previewId, dataKey) {
        const input = document.getElementById(inputId);
        const preview = document.getElementById(previewId);

        if (input && preview) {
            input.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    // Check file size (max 500KB for Firebase)
                    if (file.size > 500000) {
                        showToast('Image trop grande. Maximum 500KB.', 'error');
                        return;
                    }
                    
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        preview.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
                        // Store temporarily
                        window.tempImages = window.tempImages || {};
                        window.tempImages[dataKey] = event.target.result;
                    };
                    reader.readAsDataURL(file);
                }
            });
        }
    }

    setupImageUpload('logoUpload', 'logoPreview', 'logoImage');
    setupImageUpload('heroImageUpload', 'heroImagePreview', 'heroImage');

    // Gallery image uploads
    setupGalleryUpload('gallery1Img1Upload', 'gallery1Img1Preview', 'gallery1Img1');
    setupGalleryUpload('gallery1Img2Upload', 'gallery1Img2Preview', 'gallery1Img2');
    setupGalleryUpload('gallery1Img3Upload', 'gallery1Img3Preview', 'gallery1Img3');
    setupGalleryUpload('gallery2Img1Upload', 'gallery2Img1Preview', 'gallery2Img1');
    setupGalleryUpload('gallery2Img2Upload', 'gallery2Img2Preview', 'gallery2Img2');
    setupGalleryUpload('gallery2Img3Upload', 'gallery2Img3Preview', 'gallery2Img3');

    function setupGalleryUpload(inputId, previewId, urlInputId) {
        const input = document.getElementById(inputId);
        const preview = document.getElementById(previewId);
        const urlInput = document.getElementById(urlInputId);

        if (input && preview) {
            input.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    if (file.size > 300000) {
                        showToast('Image trop grande. Maximum 300KB.', 'error');
                        return;
                    }
                    
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        preview.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
                        if (urlInput) urlInput.value = event.target.result;
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        // URL input change updates preview
        if (urlInput && preview) {
            urlInput.addEventListener('change', () => {
                if (urlInput.value && urlInput.value.startsWith('http')) {
                    preview.innerHTML = `<img src="${urlInput.value}" alt="Preview">`;
                }
            });
        }
    }

    // Hero image URL input
    const heroImageUrl = document.getElementById('heroImageUrl');
    const heroImagePreview = document.getElementById('heroImagePreview');
    
    if (heroImageUrl) {
        heroImageUrl.addEventListener('change', () => {
            if (heroImageUrl.value) {
                heroImagePreview.innerHTML = `<img src="${heroImageUrl.value}" alt="Preview">`;
            }
        });
    }

    // Collect all form data
    function collectFormData() {
        const data = {};
        
        // Collect all inputs
        const inputs = document.querySelectorAll('.admin-main input, .admin-main textarea, .admin-main select');
        inputs.forEach(input => {
            if (input.id && input.type !== 'file') {
                data[input.id] = input.value;
            }
        });

        // Add uploaded images
        if (window.tempImages) {
            if (window.tempImages.logoImage) data.logoImage = window.tempImages.logoImage;
            if (window.tempImages.heroImage) data.heroImage = window.tempImages.heroImage;
        }
        
        // If hero image URL is set, use it
        if (heroImageUrl && heroImageUrl.value) {
            data.heroImage = heroImageUrl.value;
        }

        // Add timestamp
        data.lastUpdated = new Date().toISOString();

        return data;
    }

    // Populate form with data
    function populateForm(data) {
        if (!data) return;

        Object.keys(data).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                if (element.type === 'range') {
                    element.value = data[key];
                    const rangeVal = element.parentElement.querySelector('.range-value');
                    if (rangeVal) rangeVal.textContent = data[key] + '%';
                } else if (element.type !== 'file') {
                    element.value = data[key];
                }
            }
        });

        // Update color text inputs
        colorPickers.forEach(({ picker, text }) => {
            const pickerEl = document.getElementById(picker);
            const textEl = document.getElementById(text);
            if (pickerEl && textEl && data[picker]) {
                textEl.value = data[picker].toUpperCase();
            }
        });

        // Load images
        if (data.logoImage) {
            document.getElementById('logoPreview').innerHTML = `<img src="${data.logoImage}" alt="Logo">`;
        }
        if (data.heroImage) {
            document.getElementById('heroImagePreview').innerHTML = `<img src="${data.heroImage}" alt="Hero">`;
            if (data.heroImage.startsWith('http')) {
                document.getElementById('heroImageUrl').value = data.heroImage;
            }
        }
    }

    // Load data from Firebase
    async function loadFromFirebase() {
        showToast('Chargement des données...', 'info');
        
        if (window.firebaseDB && window.firebaseDB.loadContent) {
            const data = await window.firebaseDB.loadContent();
            if (data) {
                populateForm(data);
                showToast('Données chargées depuis Firebase', 'success');
            } else {
                showToast('Aucune donnée trouvée. Commencez à éditer !', 'info');
            }
        } else {
            // Fallback to localStorage
            const savedData = localStorage.getItem('gustaveAdminData');
            if (savedData) {
                populateForm(JSON.parse(savedData));
                showToast('Données chargées depuis le cache local', 'info');
            }
        }
    }

    // Save data to Firebase
    async function saveToFirebase() {
        const data = collectFormData();
        const saveBtn = document.getElementById('saveBtn');
        
        saveBtn.disabled = true;
        saveBtn.textContent = 'Sauvegarde en cours...';

        // Always save to localStorage as backup
        localStorage.setItem('gustaveAdminData', JSON.stringify(data));

        if (window.firebaseDB && window.firebaseDB.saveContent) {
            const success = await window.firebaseDB.saveContent(data);
            if (success) {
                showToast('✓ Modifications sauvegardées dans Firebase !', 'success');
            } else {
                showToast('Sauvegardé localement (Firebase non configuré)', 'warning');
            }
        } else {
            showToast('Sauvegardé localement (Firebase non disponible)', 'warning');
        }

        saveBtn.disabled = false;
        saveBtn.textContent = 'Sauvegarder les modifications';
    }

    // Reset data
    async function resetData() {
        if (confirm('Êtes-vous sûr de vouloir réinitialiser toutes les modifications ?')) {
            localStorage.removeItem('gustaveAdminData');
            window.tempImages = {};
            
            if (window.firebaseDB && window.firebaseDB.contentRef) {
                try {
                    await window.firebaseDB.contentRef.remove();
                    showToast('Données réinitialisées', 'success');
                } catch (error) {
                    console.error('Error resetting Firebase:', error);
                }
            }
            
            location.reload();
        }
    }

    // Toast notification
    function showToast(message, type = 'success') {
        const existing = document.querySelector('.toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideInToast 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Event listeners
    document.getElementById('saveBtn').addEventListener('click', saveToFirebase);
    document.getElementById('resetBtn').addEventListener('click', resetData);

    // Load data on page load
    loadFromFirebase();

    });

// Show Firebase status in admin footer
setTimeout(() => {
    const statusEl = document.getElementById('adminFirebaseStatus');
    if (statusEl) {
        if (window.firebaseDB && window.firebaseDB.database) {
            statusEl.innerHTML = '<span style="color: #28a745;">● Firebase connecté</span>';
        } else {
            statusEl.innerHTML = '<span style="color: #dc3545;">● Firebase non connecté</span>';
        }
    }
}, 1500);
