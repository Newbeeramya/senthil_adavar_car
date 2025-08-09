// Sri Senthil Andavar Motors - Main JavaScript File

// DOM Elements
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('nav-menu');
const languageSelector = document.getElementById('language-selector');
const bookingModal = document.getElementById('booking-modal');
const closeModal = document.querySelector('.close');
const bookServiceBtn = document.getElementById('book-service-btn');
const bookAppointmentNav = document.getElementById('book-appointment-nav');
const viewServicesBtn = document.getElementById('view-services-btn');
const contactForm = document.getElementById('contact-form');
const bookingForm = document.getElementById('booking-form');

// Language translations
const translations = {
    en: {
        'Professional Car Service Center': 'Professional Car Service Center',
        'Comprehensive automotive maintenance and repair services in Trichy': 'Comprehensive automotive maintenance and repair services in Trichy',
        'Book Service': 'Book Service',
        'View Services': 'View Services',
        'Our Services': 'Our Services',
        'Professional automotive services with quality guarantee': 'Professional automotive services with quality guarantee',
        'Service Packages': 'Service Packages',
        'Additional Facilities': 'Additional Facilities',
        'Contact Us': 'Contact Us',
        'Send us a message': 'Send us a message',
        'Book Your Service': 'Book Your Service',
        'Your Name': 'Your Name',
        'Phone Number': 'Phone Number',
        'Email Address': 'Email Address',
        'Send Message': 'Send Message',
        'Book Now': 'Book Now',
        'Get Quote': 'Get Quote',
        'Home': 'Home',
        'Services': 'Services',
        'Pricing': 'Pricing',
        'About': 'About',
        'Contact': 'Contact',
        'Quick Links': 'Quick Links',
        'Contact Info': 'Contact Info',
        'All rights reserved.': 'All rights reserved.'
    },
    ta: {
        'Professional Car Service Center': 'தொழில்முறை கார் சேவை மையம்',
        'Comprehensive automotive maintenance and repair services in Trichy': 'திருச்சியில் விரிவான வாகன பராமரிப்பு மற்றும் பழுதுபார்ப்பு சேவைகள்',
        'Book Service': 'சேவையை முன்பதிவு செய்யுங்கள்',
        'View Services': 'சேவைகளைப் பார்க்கவும்',
        'Our Services': 'எங்கள் சேவைகள்',
        'Professional automotive services with quality guarantee': 'தரம் உத்தரவாதத்துடன் தொழில்முறை வாகன சேவைகள்',
        'Service Packages': 'சேவை தொகுப்புகள்',
        'Additional Facilities': 'கூடுதல் வசதிகள்',
        'Contact Us': 'எங்களை தொடர்பு கொள்ளுங்கள்',
        'Send us a message': 'எங்களுக்கு ஒரு செய்தி அனுப்பவும்',
        'Book Your Service': 'உங்கள் சேவையை முன்பதிவு செய்யுங்கள்',
        'Your Name': 'உங்கள் பெயர்',
        'Phone Number': 'தொலைபேசி எண்',
        'Email Address': 'மின்னஞ்சல் முகவரி',
        'Send Message': 'செய்தி அனுப்பவும்',
        'Book Now': 'இப்போது முன்பதிவு செய்யுங்கள்',
        'Get Quote': 'மேற்கோள் பெறுங்கள்',
        'Home': 'முகப்பு',
        'Services': 'சேவைகள்',
        'Pricing': 'விலை நிர்ணயம்',
        'About': 'பற்றி',
        'Contact': 'தொடர்பு',
        'Quick Links': 'விரைவு இணைப்புகள்',
        'Contact Info': 'தொடர்பு தகவல்',
        'All rights reserved.': 'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.'
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeLanguageSelector();
    initializeModal();
    initializeForms();
    initializeScrollEffects();
    initializeSmoothScrolling();
    initializeAnimations();
});

// Navigation functionality
function initializeNavigation() {
    // Hamburger menu toggle
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking on a link
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // Navbar scroll effect
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// Language selector functionality
function initializeLanguageSelector() {
    if (languageSelector) {
        languageSelector.addEventListener('change', function() {
            const selectedLanguage = this.value;
            changeLanguage(selectedLanguage);
            localStorage.setItem('selectedLanguage', selectedLanguage);
        });

        // Load saved language preference
        const savedLanguage = localStorage.getItem('selectedLanguage');
        if (savedLanguage) {
            languageSelector.value = savedLanguage;
            changeLanguage(savedLanguage);
        }
    }
}

// Change language function
function changeLanguage(language) {
    const elements = document.querySelectorAll('[data-en], [data-ta]');
    
    elements.forEach(element => {
        const text = element.getAttribute(`data-${language}`);
        if (text) {
            element.textContent = text;
        }
    });

    // Update placeholders
    const placeholderElements = document.querySelectorAll('[data-placeholder-en], [data-placeholder-ta]');
    placeholderElements.forEach(element => {
        const placeholder = element.getAttribute(`data-placeholder-${language}`);
        if (placeholder) {
            element.placeholder = placeholder;
        }
    });
}

// Modal functionality
function initializeModal() {
    if (bookingModal && closeModal) {
        // Open modal buttons
        const openModalButtons = [bookServiceBtn, bookAppointmentNav];
        openModalButtons.forEach(button => {
            if (button) {
                button.addEventListener('click', function(e) {
                    e.preventDefault();
                    bookingModal.style.display = 'block';
                    document.body.style.overflow = 'hidden';
                });
            }
        });

        // Close modal
        closeModal.addEventListener('click', function() {
            bookingModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        });

        // Close modal when clicking outside
        window.addEventListener('click', function(e) {
            if (e.target === bookingModal) {
                bookingModal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        });

        // Close modal with Escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && bookingModal.style.display === 'block') {
                bookingModal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        });
    }

    // View Services button scroll
    if (viewServicesBtn) {
        viewServicesBtn.addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('services').scrollIntoView({
                behavior: 'smooth'
            });
        });
    }
}

// Form handling
function initializeForms() {
    // Contact form
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleContactForm(this);
        });
    }

    // Booking form
    if (bookingForm) {
        bookingForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleBookingForm(this);
        });
    }

    // Set minimum date for booking
    const preferredDateInput = document.getElementById('preferred-date');
    if (preferredDateInput) {
        const today = new Date().toISOString().split('T')[0];
        preferredDateInput.min = today;
    }
}

// Handle contact form submission
function handleContactForm(form) {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.innerHTML = '<span class="loading"></span> Sending...';
    submitBtn.disabled = true;
    
    // Simulate form submission (replace with actual API call)
    setTimeout(() => {
        showNotification('Message sent successfully! We will contact you soon.', 'success');
        form.reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }, 2000);
}

// Handle booking form submission
function handleBookingForm(form) {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.innerHTML = '<span class="loading"></span> Booking...';
    submitBtn.disabled = true;
    
    // Simulate booking submission (replace with actual API call)
    setTimeout(() => {
        showNotification('Appointment booked successfully! We will confirm your booking shortly.', 'success');
        form.reset();
        bookingModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }, 2000);
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#007bff'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 5px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 3000;
        max-width: 400px;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.remove();
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// Scroll effects
function initializeScrollEffects() {
    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    const animateElements = document.querySelectorAll('.service-card, .pricing-card, .facility-item, .contact-item');
    animateElements.forEach(el => {
        observer.observe(el);
    });
}

// Smooth scrolling for navigation links
function initializeSmoothScrolling() {
    const navLinks = document.querySelectorAll('a[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const offsetTop = targetElement.offsetTop - 80; // Account for fixed navbar
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Initialize animations
function initializeAnimations() {
    // Add CSS for animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        .service-card,
        .pricing-card,
        .facility-item,
        .contact-item {
            opacity: 0;
            transform: translateY(30px);
            transition: all 0.6s ease;
        }
        
        .service-card.animate-in,
        .pricing-card.animate-in,
        .facility-item.animate-in,
        .contact-item.animate-in {
            opacity: 1;
            transform: translateY(0);
        }
        
        .notification-content {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 1rem;
        }
        
        .notification-close {
            background: none;
            border: none;
            color: white;
            font-size: 1.2rem;
            cursor: pointer;
            padding: 0;
            line-height: 1;
        }
        
        .notification-close:hover {
            opacity: 0.8;
        }
    `;
    document.head.appendChild(style);
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Performance optimization
function initializePerformanceOptimizations() {
    // Lazy loading for images (if any are added later)
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        const lazyImages = document.querySelectorAll('img[data-src]');
        lazyImages.forEach(img => imageObserver.observe(img));
    }
}

// Error handling
window.addEventListener('error', function(e) {
    console.error('JavaScript error:', e.error);
    // Could send error reports to analytics service
});

// Service Worker registration (for PWA features)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('ServiceWorker registration successful');
            })
            .catch(function(err) {
                console.log('ServiceWorker registration failed');
            });
    });
}

// Export functions for testing or external use
window.SriSenthilMotors = {
    changeLanguage,
    showNotification,
    handleContactForm,
    handleBookingForm
};
