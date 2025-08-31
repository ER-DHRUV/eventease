// 🔹 DOM Elements
const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const locationSelect = document.getElementById('location');
const priceRange = document.getElementById('priceRange');
const currentPriceDisplay = document.querySelector('.current-price');
const eventCards = document.querySelectorAll('.event-card');
const clearFiltersBtn = document.getElementById('clearFilters');
const sectionTitle = document.querySelector('.section-title');

// 🔹 Sidebar Elements
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');
const closeSidebar = document.getElementById('closeSidebar');
const mainContent = document.getElementById('mainContent');

// ===================================================
// PRICE DISPLAY
// ===================================================
function updatePriceDisplay() {
    const value = parseInt(priceRange.value);
    if (value >= 5000) {
        currentPriceDisplay.textContent = '₹5,000+';
    } else {
        currentPriceDisplay.textContent = `Up to ₹${value.toLocaleString()}`;
    }
}

// ===================================================
// FILTERING LOGIC
// ===================================================
function filterEvents() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedCategory = categorySelect.value.toLowerCase();
    const selectedLocation = locationSelect.value.toLowerCase();
    const maxPrice = parseInt(priceRange.value);

    let visibleCount = 0;

    eventCards.forEach(card => {
        const title = card.querySelector('.event-title').textContent.toLowerCase();
        const cardPrice = parseInt(card.dataset.price);
        const cardLocation = card.dataset.location.toLowerCase();
        const cardContent = card.textContent.toLowerCase();

        let matches = true;

        // 🔹 Search filter
        if (searchTerm && !title.includes(searchTerm)) matches = false;

        // 🔹 Price filter
        if (cardPrice > maxPrice) matches = false;

        // 🔹 Location filter
        if (selectedLocation && !cardLocation.includes(selectedLocation)) matches = false;

        // 🔹 Category filter
        if (selectedCategory) {
            switch (selectedCategory) {
                case 'music':
                    matches = cardContent.includes('music') || cardContent.includes('🎵');
                    break;
                case 'sports':
                    matches = cardContent.includes('match') || cardContent.includes('marathon') || cardContent.includes('⚽') || cardContent.includes('🏃');
                    break;
                case 'conference':
                    matches = cardContent.includes('conference') || cardContent.includes('💼');
                    break;
                case 'workshop':
                    matches = cardContent.includes('workshop') || cardContent.includes('🎨');
                    break;
                case 'entertainment':
                    matches = cardContent.includes('theater') || cardContent.includes('performance') || cardContent.includes('🎭');
                    break;
                default:
                    matches = true;
            }
        }

        // 🔹 Show/hide with animation
        if (matches) {
            card.style.display = 'block';
            visibleCount++;
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 50);
        } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(-10px)';
            setTimeout(() => {
                card.style.display = 'none';
            }, 200);
        }
    });

    sectionTitle.textContent = `Upcoming Events (${visibleCount} found)`;
}

// ===================================================
// CLEAR FILTERS
// ===================================================
function clearAllFilters() {
    categorySelect.value = '';
    locationSelect.value = '';
    searchInput.value = '';
    priceRange.value = 5000;
    updatePriceDisplay();

    eventCards.forEach(card => {
        card.style.display = 'block';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
    });

    sectionTitle.textContent = `Upcoming Events (${eventCards.length} found)`;
}

// ===================================================
// SIDEBAR FUNCTIONS
// ===================================================
function openSidebar() {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('active');
    if (window.innerWidth > 768) {
        mainContent.classList.add('shifted');
    }
}

function closeSidebarFunc() {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('active');
    mainContent.classList.remove('shifted');
}

// ===================================================
// EVENT LISTENERS
// ===================================================

// Live filters
searchInput.addEventListener('input', filterEvents);
categorySelect.addEventListener('change', filterEvents);
locationSelect.addEventListener('change', filterEvents);
priceRange.addEventListener('input', () => {
    updatePriceDisplay();
    filterEvents();
});



// Clear filters
clearFiltersBtn.addEventListener('click', function() {
    clearAllFilters();
    this.innerHTML = '✓ Cleared!';
    this.style.background = '#e5e7eb';
    this.style.color = '#374151';
    setTimeout(() => {
        this.innerHTML = 'Clear All';
        this.style.background = '#f8f9fa';
        this.style.color = '#6b7280';
    }, 1000);
});

// Sidebar
menuToggle.addEventListener('click', openSidebar);
closeSidebar.addEventListener('click', closeSidebarFunc);
sidebarOverlay.addEventListener('click', closeSidebarFunc);

// Resize
window.addEventListener('resize', function() {
    if (window.innerWidth <= 768) {
        mainContent.classList.remove('shifted');
    } else if (sidebar.classList.contains('open')) {
        mainContent.classList.add('shifted');
    }
});

// Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && sidebar.classList.contains('open')) {
        closeSidebarFunc();
    }
});

// ===================================================
// INIT
// ===================================================
updatePriceDisplay();
eventCards.forEach(card => {
    card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    card.addEventListener('click', () => {
        const title = card.querySelector('.event-title').textContent;
        alert(`You clicked on: ${title}\n\nThis would normally navigate to the event details page.`);
    });
});
document.querySelector('.profile-icon').addEventListener('click', () => {
    // alert('Profile menu would open here');
    logoutOverlay.style.display = 'flex';

});


// Logout modal toggle
const logoutOverlay = document.getElementById('logoutOverlay');

// Close modal when clicking outside the modal box
logoutOverlay.addEventListener('click', (e) => {
    if (e.target === logoutOverlay) {
        logoutOverlay.style.display = 'none';
    }
});



const navLinksContainer = document.getElementById('navLinks'); // <ul>

// Toggle nav menu
const navMenu = document.getElementById('nav-menu');
navMenu.addEventListener('click', function () {
    navLinksContainer.classList.toggle('show'); // ✅ toggle on the <ul>

    if (navLinksContainer.classList.contains('show')) {
        menuToggle.style.display = 'none'; // Hide filter button
    } else {
        menuToggle.style.display = 'block'; // Show filter button
    }
});

