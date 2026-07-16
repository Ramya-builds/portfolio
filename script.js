document.addEventListener('DOMContentLoaded', () => {
    // 1. Preloader Termination
    const preloader = document.getElementById('preloader');
    if (preloader) {
        window.addEventListener('load', () => {
            preloader.style.opacity = '0';
            preloader.style.visibility = 'hidden';
            setTimeout(() => {
                preloader.style.display = 'none';
            }, 500);
        });
        
        // Backup timeout in case load event takes too long (e.g. slow external scripts)
        setTimeout(() => {
            if (preloader.style.display !== 'none') {
                preloader.style.opacity = '0';
                preloader.style.visibility = 'hidden';
                setTimeout(() => {
                    preloader.style.display = 'none';
                }, 500);
            }
        }, 3000);
    }

    // 2. Current Year for Footer
    const yearSpan = document.getElementById('year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // 3. Theme Toggle Setup (Dark/Light Mode)
    const themeToggleBtn = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('theme');

    // Check saved theme preference
    if (currentTheme === 'light') {
        document.body.classList.add('light-theme');
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('light-theme');
            let theme = 'dark';
            if (document.body.classList.contains('light-theme')) {
                theme = 'light';
            }
            localStorage.setItem('theme', theme);
        });
    }

    // 4. Sticky Header (Scroll effect)
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 40) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 5. Mobile Menu Toggle
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');
    const navItems = document.querySelectorAll('.nav-link');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            const expanded = hamburger.getAttribute('aria-expanded') === 'true' || false;
            hamburger.setAttribute('aria-expanded', !expanded);
            navLinks.classList.toggle('active');
            
            const icon = hamburger.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.className = 'fas fa-times';
            } else {
                icon.className = 'fas fa-bars';
            }
        });

        // Close mobile menu when nav link is clicked
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                navLinks.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
                hamburger.querySelector('i').className = 'fas fa-bars';
            });
        });
    }

    // 6. Section Scroll Highlighting & Reveal Animations
    const sections = document.querySelectorAll('section');
    const revealElements = document.querySelectorAll('.reveal');

    // Reveal elements on scroll using IntersectionObserver
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('appear');
                
                // If the element has progress bars, animate them
                if (entry.target.classList.contains('skills-category-card')) {
                    const progressBars = entry.target.querySelectorAll('.progress');
                    progressBars.forEach(bar => {
                        const targetWidth = bar.getAttribute('data-width');
                        bar.style.width = targetWidth;
                    });
                }
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    // Add skills card specific reveal targets for safety
    const skillsCards = document.querySelectorAll('.skills-category-card');
    skillsCards.forEach(card => {
        revealObserver.observe(card);
    });

    // Highlight navbar link corresponding to active section
    window.addEventListener('scroll', () => {
        let current = '';
        const scrollPosition = window.scrollY + 150; // offset for nav bar height
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // 7. Projects Filter Logic
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active filter button state
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const categories = card.getAttribute('data-category').split(' ');
                
                if (filterValue === 'all' || categories.includes(filterValue)) {
                    card.style.display = 'flex';
                    // Trigger tiny delay for CSS animations to register
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.9)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300); // match standard transition timings
                }
            });
        });
    });

    // 8. Screenshot Lightbox Gallery Logic
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    const triggers = document.querySelectorAll('.lightbox-trigger');

    // Create projects data for quick cycling
    const galleryItems = [
        {
            project: 'feasto',
            src: 'assets/project_feasto.png',
            title: 'Feasto | Food Delivery Web Application UI Mockup'
        },
        {
            project: 'taskman',
            src: 'assets/project_taskman.png',
            title: 'TaskMan | Responsive Task Board UI Mockup'
        },
        {
            project: 'salessavvy',
            src: 'assets/project_salessavvy.png',
            title: 'Sales Savvy | E-Commerce Delivery Web Application UI Mockup'
        }
    ];

    let currentGalleryIndex = 0;

    const openLightbox = (index) => {
        currentGalleryIndex = index;
        const item = galleryItems[index];
        lightboxImg.src = item.src;
        lightboxCaption.textContent = item.title;
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // stop page scrolling in background
    };

    const closeLightbox = () => {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = 'auto'; // restore page scroll
    };

    const showPrevItem = () => {
        currentGalleryIndex = (currentGalleryIndex - 1 + galleryItems.length) % galleryItems.length;
        openLightbox(currentGalleryIndex);
    };

    const showNextItem = () => {
        currentGalleryIndex = (currentGalleryIndex + 1) % galleryItems.length;
        openLightbox(currentGalleryIndex);
    };

    triggers.forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const projectType = trigger.getAttribute('data-project');
            const itemIndex = galleryItems.findIndex(item => item.project === projectType);
            if (itemIndex > -1) {
                openLightbox(itemIndex);
            }
        });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', showPrevItem);
    if (nextBtn) nextBtn.addEventListener('click', showNextItem);

    // Lightbox modal outside click close
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    // Keyboard support for Lightbox modal
    document.addEventListener('keydown', (e) => {
        if (!lightbox || !lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') showPrevItem();
        if (e.key === 'ArrowRight') showNextItem();
    });

    // 9. Contact Form Inputs Client-Side Validation
    const contactForm = document.getElementById('contact-form');
    const nameInput = document.getElementById('form-name');
    const emailInput = document.getElementById('form-email');
    const messageInput = document.getElementById('form-message');

    const validateInput = (input, errorSpanId) => {
        const value = input.value.trim();
        const parent = input.closest('.form-group');
        const errorSpan = document.getElementById(errorSpanId);

        if (value === '') {
            parent.classList.add('invalid');
            if (errorSpan) errorSpan.style.display = 'block';
            return false;
        }

        // Email specific validation regex check
        if (input.type === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                parent.classList.add('invalid');
                if (errorSpan) {
                    errorSpan.textContent = 'Enter a valid email address';
                    errorSpan.style.display = 'block';
                }
                return false;
            }
        }

        parent.classList.remove('invalid');
        if (errorSpan) errorSpan.style.display = 'none';
        return true;
    };

    // Remove errors dynamically when user types
    if (nameInput) nameInput.addEventListener('input', () => validateInput(nameInput, 'name-error'));
    if (emailInput) emailInput.addEventListener('input', () => validateInput(emailInput, 'email-error'));
    if (messageInput) messageInput.addEventListener('input', () => validateInput(messageInput, 'message-error'));

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Validate all inputs before submitting
            const isNameValid = validateInput(nameInput, 'name-error');
            const isEmailValid = validateInput(emailInput, 'email-error');
            const isMsgValid = validateInput(messageInput, 'message-error');

            if (isNameValid && isEmailValid && isMsgValid) {
                const btn = document.getElementById('submit-btn');
                const originalContent = btn.innerHTML;

                // Animate loading sending state
                btn.innerHTML = '<span>Sending...</span> <i class="fas fa-spinner fa-spin"></i>';
                btn.disabled = true;

                // Simulate secure asynchronous submission delay
                setTimeout(() => {
                    btn.innerHTML = '<span>Message Sent!</span> <i class="fas fa-check-circle"></i>';
                    btn.style.background = 'linear-gradient(to right, #10b981, #059669)'; // Green feedback accent
                    btn.style.borderColor = 'transparent';
                    
                    contactForm.reset();

                    // Restore submit button to original state after interval
                    setTimeout(() => {
                        btn.innerHTML = originalContent;
                        btn.style.background = '';
                        btn.style.borderColor = '';
                        btn.disabled = false;
                    }, 3000);
                }, 1800);
            }
        });
    }
});
