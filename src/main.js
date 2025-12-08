import './style.css'
import { JourneyMap } from './components/JourneyMap.js';
import { ProjectIDE } from './components/ProjectIDE.js';

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Journey Map
    const journeyMap = new JourneyMap('journey-map-container');
    const projectIDE = new ProjectIDE('project-ide-container');

    // --- Intersection Observer for Fade-in Animations ---
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add animation classes specifically when in view
                entry.target.classList.add('animate-slide-up', 'opacity-100');
                entry.target.classList.remove('opacity-0');

                // Stop observing once animated
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const sections = document.querySelectorAll('.animate-on-scroll');
    sections.forEach(section => {
        observer.observe(section);
    });

    // --- Keyboard Navigation for Scroll Snap ---
    // CSS Scroll Snap handles the heavy lifting, but we can enhance it
    // mapping keys to scroll
    const mainContainer = document.getElementById('main-container');
    const sectionIds = ['home', 'about', 'journey', 'projects', 'contact'];
    let currentSectionIndex = 0;

    // Simple throttler to prevent rapid firing
    let isScrolling = false;

    window.addEventListener('keydown', (e) => {
        // Only hijack vertical arrows
        if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();

            if (isScrolling) return;
            isScrolling = true;
            setTimeout(() => isScrolling = false, 600); // 600ms cooldown matching scroll duration

            const direction = e.key === 'ArrowDown' ? 1 : -1;
            const nextIndex = Math.min(Math.max(currentSectionIndex + direction, 0), sectionIds.length - 1);

            if (nextIndex !== currentSectionIndex) {
                currentSectionIndex = nextIndex;
                const targetId = sectionIds[currentSectionIndex];
                const targetElement = document.getElementById(targetId);

                if (targetElement) {
                    targetElement.scrollIntoView({ behavior: 'smooth' });
                }
            }
        }
    });

    // Update navigations state based on scroll position
    const navLinks = document.querySelectorAll('.nav-link');

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;

                // Update current index for keyboard nav syncing
                currentSectionIndex = sectionIds.indexOf(id);

                // Update Header Nav Links
                navLinks.forEach(link => {
                    // Reset to default state
                    link.classList.remove('text-atom-blue');
                    link.classList.add('text-atom-fg/80');

                    if (link.getAttribute('href') === `#${id}`) {
                        // Set active state
                        link.classList.add('text-atom-blue');
                        link.classList.remove('text-atom-fg/80');
                    }
                });
            }
        });
    }, { threshold: 0.5 }); // Trigger when 50% visible

    document.querySelectorAll('section').forEach(section => {
        navObserver.observe(section);
    });

});
