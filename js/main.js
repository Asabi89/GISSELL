// GUSTAVE - Main JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Dynamic year in footer
    const yearEl = document.getElementById('currentYear');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // Load dynamic content from Firebase or localStorage
    loadSiteContentFromFirebase();

    // Mobile Menu Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            menuToggle.classList.toggle('active');
        });
    }

    // Close mobile menu when clicking a link
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            menuToggle.classList.remove('active');
        });
    });

    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            navbar.style.padding = '10px 0';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.12)';
        } else {
            navbar.style.padding = '15px 0';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.08)';
        }
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offsetTop = target.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Form submission handling
    const reservationForm = document.getElementById('reservationForm');
    const contactForm = document.getElementById('contactForm');

    if (reservationForm) {
        reservationForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(this);
            const data = Object.fromEntries(formData.entries());
            
            // Here you would typically send to a server
            console.log('Reservation data:', data);
            
            // Show success message
            showNotification('Merci ! Votre demande de réservation a été envoyée. Nous vous contacterons bientôt.', 'success');
            
            // Reset form
            this.reset();
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(this);
            const data = Object.fromEntries(formData.entries());
            
            // Here you would typically send to a server
            console.log('Contact data:', data);
            
            // Show success message
            showNotification('Message envoyé ! Nous vous répondrons dans les plus brefs délais.', 'success');
            
            // Reset form
            this.reset();
        });
    }

    // Notification function
    function showNotification(message, type = 'success') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <p>${message}</p>
            <button class="notification-close">&times;</button>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            bottom: 30px;
            right: 30px;
            background-color: ${type === 'success' ? '#E85A1B' : '#dc3545'};
            color: white;
            padding: 20px 30px;
            border-radius: 8px;
            box-shadow: 0 5px 20px rgba(0, 0, 0, 0.2);
            display: flex;
            align-items: center;
            gap: 15px;
            z-index: 9999;
            animation: slideIn 0.3s ease;
            max-width: 400px;
        `;

        // Add animation keyframes
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideIn {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(notification);

        // Close button functionality
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });

        // Style close button
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.style.cssText = `
            background: none;
            border: none;
            color: white;
            font-size: 24px;
            cursor: pointer;
            padding: 0;
            line-height: 1;
        `;

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.style.animation = 'slideIn 0.3s ease reverse';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }

    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Animate elements on scroll
    document.querySelectorAll('.pillar, .info-card, .manifeste-text').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Load site content from Firebase or localStorage
async function loadSiteContentFromFirebase() {
    let content = null;

    // Try Firebase first
    if (window.firebaseDB && window.firebaseDB.loadContent) {
        content = await window.firebaseDB.loadContent();
    }

    // Fallback to localStorage
    if (!content) {
        const savedContent = localStorage.getItem('gustaveSiteContent');
        if (savedContent) {
            content = JSON.parse(savedContent);
        }
    }

    if (!content) return;

    // Apply content to page
    applySiteContent(content);

    // Listen for real-time updates from Firebase
    if (window.firebaseDB && window.firebaseDB.onContentChange) {
        window.firebaseDB.onContentChange((newContent) => {
            if (newContent) {
                applySiteContent(newContent);
            }
        });
    }
}

// Apply content to the page
function applySiteContent(content) {
    if (!content) return;

    // Helper function to safely update text content
    function updateText(selector, value) {
        const el = document.querySelector(selector);
        if (el && value) el.textContent = value;
    }

    function updateHTML(selector, value) {
        const el = document.querySelector(selector);
        if (el && value) el.innerHTML = value;
    }

    // Update Hero Section
    updateText('.hero-title', content.heroTitle);
    updateText('.hero-tagline strong', content.heroTagline);
    
    const heroBtn = document.querySelector('.hero-content .btn-primary');
    if (heroBtn && content.heroButtonText) {
        heroBtn.textContent = content.heroButtonText;
    }
    if (heroBtn && content.heroButtonLink) {
        heroBtn.href = content.heroButtonLink;
    }

    // Update Hero background image
    if (content.heroImage) {
        const hero = document.querySelector('.hero');
        if (hero) {
            hero.style.backgroundImage = `url('${content.heroImage}')`;
        }
    }

    // Update overlay opacity
    if (content.heroOverlay) {
        const style = document.createElement('style');
        style.textContent = `.hero::before { background: rgba(255, 255, 255, ${content.heroOverlay / 100}) !important; }`;
        document.head.appendChild(style);
    }

    // Update Manifeste
    updateText('#manifeste .section-title', content.manifesteTitle);
    updateText('.manifeste-text .lead', content.manifesteLead);
    
    // Update pillars
    const pillars = document.querySelectorAll('.pillar');
    if (pillars[0]) {
        updateText('.pillar:nth-child(1) h3', content.pillar1Title);
        updateText('.pillar:nth-child(1) p', content.pillar1Text);
    }
    if (pillars[1]) {
        updateText('.pillar:nth-child(2) h3', content.pillar2Title);
        updateText('.pillar:nth-child(2) p', content.pillar2Text);
    }
    if (pillars[2]) {
        updateText('.pillar:nth-child(3) h3', content.pillar3Title);
        updateText('.pillar:nth-child(3) p', content.pillar3Text);
    }

    // Update Event Section
    updateText('#evenement .section-title', content.eventTitle);
    
    const infoCards = document.querySelectorAll('.info-card');
    if (infoCards[0]) {
        const card1 = infoCards[0];
        if (content.card1Title) card1.querySelector('h3').textContent = content.card1Title;
        if (content.card1Text) card1.querySelector('p').textContent = content.card1Text;
        if (content.card1Link) card1.querySelector('.card-link').textContent = content.card1Link;
    }
    if (infoCards[1]) {
        const card2 = infoCards[1];
        if (content.card2Title) card2.querySelector('h3').textContent = content.card2Title;
        if (content.card2Text) card2.querySelector('p').textContent = content.card2Text;
        if (content.card2Link) card2.querySelector('.card-link').textContent = content.card2Link;
    }
    if (infoCards[2]) {
        const card3 = infoCards[2];
        if (content.card3Title) card3.querySelector('h3').textContent = content.card3Title;
        if (content.card3Text) card3.querySelector('p').textContent = content.card3Text;
        if (content.card3Link) card3.querySelector('.card-link').textContent = content.card3Link;
    }

    // Update Contact Section
    updateText('#contact .section-title', content.contactTitle);
    
    const contactDetails = document.querySelector('.contact-details');
    if (contactDetails) {
        if (content.contactEmail) {
            const emailP = contactDetails.querySelector('p:first-child');
            if (emailP) emailP.innerHTML = `<strong>Email :</strong> ${content.contactEmail}`;
        }
        if (content.contactOrganizers) {
            const orgP = contactDetails.querySelector('p:last-child');
            if (orgP) orgP.innerHTML = `<strong>Organisé par :</strong> ${content.contactOrganizers}`;
        }
    }

    // Update Footer
    updateText('.footer-brand p', content.footerTagline);

    // Update Social Links
    const instagramLink = document.getElementById('socialInstagramLink');
    const facebookLink = document.getElementById('socialFacebookLink');
    const linkedinLink = document.getElementById('socialLinkedinLink');
    
    if (instagramLink && content.socialInstagram) {
        instagramLink.href = content.socialInstagram;
    }
    if (facebookLink && content.socialFacebook) {
        facebookLink.href = content.socialFacebook;
    }
    if (linkedinLink && content.socialLinkedin) {
        linkedinLink.href = content.socialLinkedin;
    }

    // Update Gallery images
    const galleryStrips = document.querySelectorAll('.gallery-strip');
    if (galleryStrips[0]) {
        const items1 = galleryStrips[0].querySelectorAll('.gallery-item img');
        if (items1[0] && content.gallery1Img1) items1[0].src = content.gallery1Img1;
        if (items1[1] && content.gallery1Img2) items1[1].src = content.gallery1Img2;
        if (items1[2] && content.gallery1Img3) items1[2].src = content.gallery1Img3;
    }
    if (galleryStrips[1]) {
        const items2 = galleryStrips[1].querySelectorAll('.gallery-item img');
        if (items2[0] && content.gallery2Img1) items2[0].src = content.gallery2Img1;
        if (items2[1] && content.gallery2Img2) items2[1].src = content.gallery2Img2;
        if (items2[2] && content.gallery2Img3) items2[2].src = content.gallery2Img3;
    }

    // Update Reservation Section
    const reservationInfo = document.querySelector('.reservation-info-content');
    if (reservationInfo) {
        updateText('.reservation-info-content h2', content.reservationTitle);
        updateText('.reservation-info-content .info-tagline', content.reservationTagline);
        
        const locationItems = document.querySelectorAll('.location-item');
        if (locationItems[0]) {
            const locDiv = locationItems[0].querySelector('div');
            if (locDiv && content.locationAddress) {
                locDiv.innerHTML = `<h4>Lieu</h4><p>${content.locationAddress}</p><p>${content.locationCity || 'Paris, France'}</p>`;
            }
        }
        if (locationItems[1]) {
            const dateDiv = locationItems[1].querySelector('div');
            if (dateDiv && content.eventDate) {
                dateDiv.innerHTML = `<h4>Date</h4><p>${content.eventDate}</p><p>${content.eventDateSub || 'Inscription requise'}</p>`;
            }
        }
        if (locationItems[2]) {
            const timeDiv = locationItems[2].querySelector('div');
            if (timeDiv && content.eventTimeAccueil) {
                timeDiv.innerHTML = `<h4>Horaires</h4><p>${content.eventTimeAccueil}</p><p>${content.eventTimeStart || ''}</p>`;
            }
        }
    }

    // Update Reservation background image
    if (content.reservationBgImage) {
        const reservationBg = document.querySelector('.reservation-info-bg');
        if (reservationBg) {
            reservationBg.style.backgroundImage = `url('${content.reservationBgImage}')`;
        }
    }

    // Update colors
    if (content.colorPrimary || content.colorDark || content.colorBackground) {
        const root = document.documentElement;
        if (content.colorPrimary) {
            root.style.setProperty('--orange', content.colorPrimary);
            // Calculate hover color (darker)
            const hoverColor = adjustColor(content.colorPrimary, -20);
            root.style.setProperty('--orange-hover', hoverColor);
        }
        if (content.colorDark) {
            root.style.setProperty('--grey-dark', content.colorDark);
        }
        if (content.colorBackground) {
            root.style.setProperty('--white', content.colorBackground);
        }
    }

    // Update logo
    if (content.logoImage) {
        const logos = document.querySelectorAll('.logo img, .footer-logo');
        logos.forEach(logo => {
            if (logo.tagName === 'IMG') {
                logo.src = content.logoImage;
            }
        });
    }
}

// Helper function to adjust color brightness
function adjustColor(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return '#' + (0x1000000 +
        (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
        (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
        (B < 255 ? B < 1 ? 0 : B : 255)
    ).toString(16).slice(1).toUpperCase();
}
