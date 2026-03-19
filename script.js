document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.glass-nav');
    const mobileToggle = document.getElementById('mobile-toggle');
    const navLinks = document.getElementById('nav-links');
    const authLink = document.getElementById('auth-link');

    // Scroll Effect
    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check

    // Mobile Menu Toggle
    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
            
            // Prevent scrolling when menu is open
            if (navLinks.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });
    }

    // Close mobile menu when clicking a link
    const navItems = document.querySelectorAll('.nav-links a');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            if (mobileToggle) mobileToggle.classList.remove('active');
            if (navLinks) navLinks.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Navbar Auth State (if Storage is available)
    if (typeof Storage !== 'undefined' && authLink) {
        const user = Storage.getCurrentUser();
        if (user) {
            authLink.innerHTML = `<a href="dashboard.html" class="btn btn-primary"><i class="fas fa-user"></i> ${user.name}</a>`;
        }
    }

    // Active Link Highlighting based on current page
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    navItems.forEach(link => {
        const href = link.getAttribute('href');
        // Check for exact match or if it's the default page
        if (href === currentPath || (currentPath === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // Subtle entrance animation
    if (header) {
        header.style.opacity = '0';
        header.style.transform = 'translateY(-10px)';
        setTimeout(() => {
            header.style.transition = 'all 0.5s ease-out';
            header.style.opacity = '1';
            header.style.transform = 'translateY(0)';
        }, 100);
    }
});
