/**
 * Sam's Dental Care - Main JavaScript Application
 * Handles Real-time Operating Hours, Booking, Calculators, Lightbox, Theme, Reviews
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. Real-Time Operating Hours & Status Indicator
       ========================================================================== */
    function updateClinicStatus() {
        const statusBadge = document.getElementById('liveStatusBadge');
        const statusText = document.getElementById('statusText');
        const weeklyHoursList = document.getElementById('weeklyHoursList');

        const now = new Date();
        const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday ... 6 = Saturday
        const currentHours = now.getHours();
        const currentMinutes = now.getMinutes();
        const currentTimeInMinutes = currentHours * 60 + currentMinutes;

        // Morning Session: 9:00 AM (540 mins) to 2:00 PM (840 mins)
        const morningStart = 9 * 60; // 540
        const morningEnd = 14 * 60;  // 840

        // Evening Session: 4:00 PM (960 mins) to 9:00 PM (1260 mins)
        const eveningStart = 16 * 60; // 960
        const eveningEnd = 21 * 60;   // 1260

        let isOpen = false;
        let statusMessage = "";

        if (currentDay >= 1 && currentDay <= 6) {
            // Monday - Saturday
            if (currentTimeInMinutes >= morningStart && currentTimeInMinutes < morningEnd) {
                isOpen = true;
                const minsLeft = morningEnd - currentTimeInMinutes;
                const hoursLeft = Math.floor(minsLeft / 60);
                const remainderMins = minsLeft % 60;
                statusMessage = `Open Now (Morning Session) · Closes in ${hoursLeft > 0 ? hoursLeft + 'h ' : ''}${remainderMins}m`;
            } else if (currentTimeInMinutes >= eveningStart && currentTimeInMinutes < eveningEnd) {
                isOpen = true;
                const minsLeft = eveningEnd - currentTimeInMinutes;
                const hoursLeft = Math.floor(minsLeft / 60);
                const remainderMins = minsLeft % 60;
                statusMessage = `Open Now (Evening Session) · Closes in ${hoursLeft > 0 ? hoursLeft + 'h ' : ''}${remainderMins}m`;
            } else if (currentTimeInMinutes >= morningEnd && currentTimeInMinutes < eveningStart) {
                isOpen = false;
                statusMessage = `Closed Now (Break Time) · Reopens today at 4:00 PM`;
            } else {
                isOpen = false;
                statusMessage = `Closed Now · Opens tomorrow at 9:00 AM`;
            }
        } else if (currentDay === 0) {
            // Sunday (Morning only)
            if (currentTimeInMinutes >= morningStart && currentTimeInMinutes < morningEnd) {
                isOpen = true;
                const minsLeft = morningEnd - currentTimeInMinutes;
                statusMessage = `Open Now (Sunday Special) · Closes at 2:00 PM`;
            } else {
                isOpen = false;
                statusMessage = `Closed Now · Opens Monday at 9:00 AM`;
            }
        }

        if (statusBadge && statusText) {
            if (isOpen) {
                statusBadge.className = 'status-pill open';
                statusText.innerHTML = `🟢 ${statusMessage}`;
            } else {
                statusBadge.className = 'status-pill closed';
                statusText.innerHTML = `🔴 ${statusMessage}`;
            }
        }

        // Highlight today's row in contact table
        if (weeklyHoursList) {
            const rows = weeklyHoursList.querySelectorAll('li');
            rows.forEach(row => {
                const dayAttr = parseInt(row.getAttribute('data-day'));
                if (dayAttr === currentDay) {
                    row.classList.add('today-highlight');
                    const timeSpan = row.querySelector('.day-time');
                    if (timeSpan) {
                        timeSpan.innerHTML += ' <span style="color:var(--primary); font-weight:bold;">(Today)</span>';
                    }
                }
            });
        }
    }

    updateClinicStatus();
    setInterval(updateClinicStatus, 60000); // Check every minute


    /* ==========================================================================
       2. Dark / Light Theme Switcher
       ========================================================================== */
    const themeToggleBtn = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('sams_dental_theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.body.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            document.body.setAttribute('data-theme', newTheme);
            localStorage.setItem('sams_dental_theme', newTheme);
            updateThemeIcon(newTheme);
        });
    }

    function updateThemeIcon(theme) {
        if (!themeToggleBtn) return;
        const icon = themeToggleBtn.querySelector('i');
        if (theme === 'dark') {
            icon.className = 'fa-solid fa-sun';
            themeToggleBtn.title = 'Switch to Light Mode';
        } else {
            icon.className = 'fa-solid fa-moon';
            themeToggleBtn.title = 'Switch to Dark Mode';
        }
    }


    /* ==========================================================================
       3. Mobile Navigation Drawer
       ========================================================================== */
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const closeDrawerBtn = document.getElementById('closeDrawerBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const drawerLinks = document.querySelectorAll('.drawer-link');

    if (mobileMenuBtn && mobileDrawer) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileDrawer.classList.add('open');
        });
    }

    if (closeDrawerBtn && mobileDrawer) {
        closeDrawerBtn.addEventListener('click', () => {
            mobileDrawer.classList.remove('open');
        });
    }

    drawerLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (mobileDrawer) mobileDrawer.classList.remove('open');
        });
    });


    /* ==========================================================================
       4. Interactive Treatment Cost & Duration Calculator
       ========================================================================== */
    const treatmentData = {
        rct: {
            title: "Root Canal Treatment (RCT)",
            duration: "30 - 45 Mins per session",
            visits: "1 to 2 Clinical Visits",
            anesthesia: "Local Anesthesia (Painless)",
            prep: "Avoid hot drinks 2 hours prior if experiencing severe nerve sensitivity. Eat a light meal before your appointment.",
            aftercare: "Do not chew hard food on the treated side until the permanent crown is placed. Pain relievers provided as needed."
        },
        reshaping: {
            title: "Tooth Reshaping & Contouring",
            duration: "20 - 30 Mins single sitting",
            visits: "1 Sitting Only",
            anesthesia: "No Anesthesia Required",
            prep: "No special dietary restrictions required beforehand. Ensure teeth are well brushed.",
            aftercare: "Mild sensitivity to cold drinks may occur for 24 hours. Fluoride gel application recommended."
        },
        gums: {
            title: "Bleeding Gums Therapy & Deep Scaling",
            duration: "45 Mins session",
            visits: "1 to 2 Sessions",
            anesthesia: "Topical Numbing Gel",
            prep: "Maintain regular flossing leading up to appointment. Inform doctor if taking blood thinners.",
            aftercare: "Use soft-bristled toothbrush and prescribed antiseptic mouthwash twice daily for 7 days."
        },
        surgery: {
            title: "Impacted Wisdom Tooth Extraction",
            duration: "40 - 60 Mins",
            visits: "1 Surgical Sitting + 1 Follow-up",
            anesthesia: "Local Anesthesia",
            prep: "Eat a wholesome meal 1 hour prior. Arrange transportation home if feeling anxious.",
            aftercare: "Bite on gauze pad for 45 mins post-op. Consume cold ice cream / soft diet. Avoid drinking through straws for 48 hours."
        },
        crown: {
            title: "Fixed Porcelain / Zirconia Crown",
            duration: "30 Mins (Impression & Fitting)",
            visits: "2 Visits (Impression & Final Cementation)",
            anesthesia: "Mild Local Anesthesia",
            prep: "Color matching will be conducted under natural clinical light.",
            aftercare: "Avoid sticky candy or extremely hard nuts for 24 hours after final crown cementation."
        },
        cleaning: {
            title: "Routine Dental Cleaning & Examination",
            duration: "25 - 30 Mins",
            visits: "1 Sitting (Every 6 Months)",
            anesthesia: "None Needed",
            prep: "Brush thoroughly before arrival.",
            aftercare: "Enjoy smooth, fresh teeth! Avoid smoking or heavy coffee stains for 4 hours."
        }
    };

    const treatmentSelect = document.getElementById('treatmentSelect');
    const estimatorDisplay = document.getElementById('estimatorDisplay');

    function renderEstimator(key) {
        if (!estimatorDisplay || !treatmentData[key]) return;
        const data = treatmentData[key];
        estimatorDisplay.innerHTML = `
            <div class="est-header">
                <h3 class="est-title">${data.title}</h3>
                <span class="est-duration-badge"><i class="fa-solid fa-clock"></i> ${data.duration}</span>
            </div>
            <div class="est-details-grid">
                <div class="est-item">
                    <span>Clinical Sittings</span>
                    <strong>${data.visits}</strong>
                </div>
                <div class="est-item">
                    <span>Comfort Level</span>
                    <strong>${data.anesthesia}</strong>
                </div>
                <div class="est-item">
                    <span>Doctor</span>
                    <strong>Dr. Samuel Santha Kumar V</strong>
                </div>
            </div>
            <div class="est-prep">
                <h5><i class="fa-solid fa-notes-medical text-primary"></i> Pre-Treatment Preparation:</h5>
                <p style="margin-bottom: 0.6rem;">${data.prep}</p>
                <h5><i class="fa-solid fa-shield-heart text-success"></i> Post-Treatment Care:</h5>
                <p>${data.aftercare}</p>
            </div>
        `;
    }

    if (treatmentSelect) {
        treatmentSelect.addEventListener('change', (e) => {
            renderEstimator(e.target.value);
        });
        renderEstimator('rct'); // Initial load
    }


    /* ==========================================================================
       5. Service Filter Tabs
       ========================================================================== */
    const serviceFilterBtns = document.querySelectorAll('#serviceFilterTabs .filter-btn');
    const serviceCards = document.querySelectorAll('.service-card');

    serviceFilterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            serviceFilterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            serviceCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filterValue === 'all' || category === filterValue) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });


    /* ==========================================================================
       6. Automated Side-by-Side Tour Slider & Lightbox
       ========================================================================== */
    const tourSliderTrack = document.getElementById('tourSliderTrack');
    const tourSlides = document.querySelectorAll('.tour-slide-item');
    const sliderPrevBtn = document.getElementById('sliderPrevBtn');
    const sliderNextBtn = document.getElementById('sliderNextBtn');
    const sliderDotsContainer = document.getElementById('sliderDots');

    const lightboxModal = document.getElementById('lightboxModal');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');

    let currentSlideIndex = 0;
    let autoSlideInterval = null;

    function getVisibleSlidesCount() {
        if (window.innerWidth <= 640) return 1;
        if (window.innerWidth <= 1024) return 2;
        return 3;
    }

    function maxSlideIndex() {
        const visible = getVisibleSlidesCount();
        return Math.max(0, tourSlides.length - visible);
    }

    function createSliderDots() {
        if (!sliderDotsContainer) return;
        sliderDotsContainer.innerHTML = '';
        const totalDots = maxSlideIndex() + 1;
        for (let i = 0; i < totalDots; i++) {
            const dot = document.createElement('span');
            dot.className = `slider-dot ${i === currentSlideIndex ? 'active' : ''}`;
            dot.addEventListener('click', () => goToSlide(i));
            sliderDotsContainer.appendChild(dot);
        }
    }

    function updateSliderPosition() {
        if (!tourSliderTrack || tourSlides.length === 0) return;
        const visible = getVisibleSlidesCount();
        const slideWidthPercent = 100 / visible;
        
        tourSliderTrack.style.transform = `translateX(calc(-${currentSlideIndex * slideWidthPercent}%))`;

        // Update dots
        if (sliderDotsContainer) {
            const dots = sliderDotsContainer.querySelectorAll('.slider-dot');
            dots.forEach((dot, idx) => {
                if (idx === currentSlideIndex) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });
        }
    }

    function goToSlide(index) {
        const max = maxSlideIndex();
        if (index > max) {
            currentSlideIndex = 0;
        } else if (index < 0) {
            currentSlideIndex = max;
        } else {
            currentSlideIndex = index;
        }
        updateSliderPosition();
    }

    function startAutoSlide() {
        stopAutoSlide();
        autoSlideInterval = setInterval(() => {
            goToSlide(currentSlideIndex + 1);
        }, 3200); // Auto slide every 3.2 seconds
    }

    function stopAutoSlide() {
        if (autoSlideInterval) clearInterval(autoSlideInterval);
    }

    if (sliderNextBtn) {
        sliderNextBtn.addEventListener('click', () => {
            stopAutoSlide();
            goToSlide(currentSlideIndex + 1);
            startAutoSlide();
        });
    }

    if (sliderPrevBtn) {
        sliderPrevBtn.addEventListener('click', () => {
            stopAutoSlide();
            goToSlide(currentSlideIndex - 1);
            startAutoSlide();
        });
    }

    // Lightbox trigger on slide click
    tourSlides.forEach(slide => {
        slide.addEventListener('click', () => {
            const img = slide.querySelector('img');
            if (img && lightboxModal && lightboxImage) {
                lightboxImage.src = img.src;
                lightboxCaption.textContent = img.alt || "Sam's Dental Care Clinic Tour";
                lightboxModal.classList.add('open');
            }
        });
    });

    if (lightboxClose) {
        lightboxClose.addEventListener('click', () => {
            if (lightboxModal) lightboxModal.classList.remove('open');
        });
    }

    if (lightboxModal) {
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) {
                lightboxModal.classList.remove('open');
            }
        });
    }

    window.addEventListener('resize', () => {
        createSliderDots();
        updateSliderPosition();
    });

    if (tourSlides.length > 0) {
        createSliderDots();
        updateSliderPosition();
        startAutoSlide();
    }


    /* ==========================================================================
       7. Appointment Booking Modal & WhatsApp Dispatcher
       ========================================================================== */
    const bookingModal = document.getElementById('bookingModal');
    const openBookingBtns = document.querySelectorAll('.open-booking-btn');
    const closeBookingModal = document.getElementById('closeBookingModal');
    const appointmentForm = document.getElementById('appointmentForm');
    const selectService = document.getElementById('selectService');
    const preferredDate = document.getElementById('preferredDate');

    // Set min date to today for appointment picker
    if (preferredDate) {
        const todayStr = new Date().toISOString().split('T')[0];
        preferredDate.min = todayStr;
        preferredDate.value = todayStr;
    }

    openBookingBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const preService = btn.getAttribute('data-service');
            if (preService && selectService) {
                selectService.value = preService;
            }
            if (bookingModal) bookingModal.classList.add('open');
        });
    });

    if (closeBookingModal) {
        closeBookingModal.addEventListener('click', () => {
            if (bookingModal) bookingModal.classList.remove('open');
        });
    }

    if (bookingModal) {
        bookingModal.addEventListener('click', (e) => {
            if (e.target === bookingModal) {
                bookingModal.classList.remove('open');
            }
        });
    }

    if (appointmentForm) {
        appointmentForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('patientName').value.trim();
            const phone = document.getElementById('patientPhone').value.trim();
            const service = document.getElementById('selectService').value;
            const shift = document.getElementById('preferredShift').value;
            const date = document.getElementById('preferredDate').value;
            const notes = document.getElementById('symptomNotes').value.trim();

            if (!name || !phone || !date) {
                alert('Please fill in all required fields.');
                return;
            }

            // Construct WhatsApp message payload
            let message = `Hello Sam's Dental Care!\n\nI would like to book a dental appointment:\n`;
            message += `👤 *Patient Name:* ${name}\n`;
            message += `📞 *Phone:* ${phone}\n`;
            message += `🦷 *Service Needed:* ${service}\n`;
            message += `📅 *Preferred Date:* ${date}\n`;
            message += `⏰ *Shift:* ${shift}\n`;
            if (notes) {
                message += `📝 *Notes/Symptoms:* ${notes}\n`;
            }
            message += `\nPlease confirm my slot booking. Thank you!`;

            const encodedMessage = encodeURIComponent(message);
            const whatsappUrl = `https://wa.me/919600552202?text=${encodedMessage}`;

            // Close modal & open WhatsApp
            if (bookingModal) bookingModal.classList.remove('open');
            appointmentForm.reset();
            window.open(whatsappUrl, '_blank');
        });
    }


    /* ==========================================================================
       8. Write Review Modal & Live Simulator
       ========================================================================== */
    const reviewModal = document.getElementById('reviewModal');
    const openReviewModalBtn = document.getElementById('openReviewModalBtn');
    const closeReviewModal = document.getElementById('closeReviewModal');
    const reviewForm = document.getElementById('reviewForm');
    const starRatingSelect = document.getElementById('starRatingSelect');
    const reviewsGrid = document.getElementById('reviewsGrid');
    let selectedRating = 5;

    if (openReviewModalBtn) {
        openReviewModalBtn.addEventListener('click', () => {
            if (reviewModal) reviewModal.classList.add('open');
        });
    }

    if (closeReviewModal) {
        closeReviewModal.addEventListener('click', () => {
            if (reviewModal) reviewModal.classList.remove('open');
        });
    }

    if (starRatingSelect) {
        const stars = starRatingSelect.querySelectorAll('.fa-star');
        stars.forEach(star => {
            star.addEventListener('click', () => {
                selectedRating = parseInt(star.getAttribute('data-rating'));
                stars.forEach((s, idx) => {
                    if (idx < selectedRating) {
                        s.classList.add('active');
                    } else {
                        s.classList.remove('active');
                    }
                });
            });
        });
    }

    if (reviewForm) {
        reviewForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const author = document.getElementById('reviewAuthor').value.trim();
            const text = document.getElementById('reviewText').value.trim();

            if (!author || !text) return;

            // Generate initials avatar
            const initials = author.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) || 'P';

            // Generate Stars HTML
            let starsHtml = '';
            for (let i = 0; i < 5; i++) {
                if (i < selectedRating) {
                    starsHtml += '<i class="fa-solid fa-star"></i>';
                } else {
                    starsHtml += '<i class="fa-regular fa-star"></i>';
                }
            }

            const newCard = document.createElement('div');
            newCard.className = 'review-card';
            newCard.style.animation = 'fadeInUp 0.5s ease forward';
            newCard.innerHTML = `
                <div class="review-card-header">
                    <div class="reviewer-avatar bg-teal">${initials}</div>
                    <div>
                        <h4 class="reviewer-name">${author}</h4>
                        <span class="review-date"><i class="fa-regular fa-calendar"></i> Just Now</span>
                    </div>
                    <span class="verified-badge-sm"><i class="fa-solid fa-circle-check"></i> Verified</span>
                </div>
                <div class="review-stars">
                    ${starsHtml}
                </div>
                <p class="review-text">"${text}"</p>
            `;

            if (reviewsGrid) {
                reviewsGrid.prepend(newCard);
            }

            if (reviewModal) reviewModal.classList.remove('open');
            reviewForm.reset();
            alert('Thank you! Your patient review has been posted successfully.');
        });
    }


    /* ==========================================================================
       9. FAQ Accordion Toggle
       ========================================================================== */
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question');
        if (questionBtn) {
            questionBtn.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                faqItems.forEach(fi => fi.classList.remove('active'));
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        }
    });


    /* ==========================================================================
       10. Hero Video Background Controller
       ========================================================================== */
    const heroVideo = document.getElementById('heroVideo');
    const videoControlBtn = document.getElementById('videoControlBtn');
    const soundIcon = document.getElementById('soundIcon');
    const videoStatusTxt = document.getElementById('videoStatusTxt');

    if (heroVideo && videoControlBtn) {
        heroVideo.play().catch(err => {
            console.log('Autoplay deferred by browser:', err);
        });

        videoControlBtn.addEventListener('click', () => {
            if (heroVideo.muted) {
                heroVideo.muted = false;
                soundIcon.className = 'fa-solid fa-volume-high text-cyan';
                videoStatusTxt.textContent = 'Audio On';
            } else {
                heroVideo.muted = true;
                soundIcon.className = 'fa-solid fa-volume-xmark';
                videoStatusTxt.textContent = 'Muted Video';
            }
        });
    }

});
