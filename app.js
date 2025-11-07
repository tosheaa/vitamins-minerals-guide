// Global state
let vitaminsData = [];
let mineralsData = [];
let currentTab = 'vitamins';
let searchQuery = '';

// DOM Elements
const vitaminsGrid = document.getElementById('vitamins-grid');
const mineralsGrid = document.getElementById('minerals-grid');
const searchInput = document.getElementById('searchInput');
const tabButtons = document.querySelectorAll('.tab-button');
const tabContents = document.querySelectorAll('.tab-content');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modal-body');
const closeModal = document.querySelector('.close');
const vitaminCount = document.getElementById('vitamin-count');
const mineralCount = document.getElementById('mineral-count');

// Initialize the app
async function init() {
    showLoading();
    try {
        await loadData();
        setupEventListeners();
        renderVitamins();
        renderMinerals();
        updateCounts();
    } catch (error) {
        showError('Failed to load data. Please refresh the page.');
        console.error('Error:', error);
    }
}

// Load data from JSON file
async function loadData() {
    try {
        const response = await fetch('vitamins_minerals.json');
        if (!response.ok) {
            throw new Error('Failed to fetch data');
        }
        const data = await response.json();
        vitaminsData = data.vitamins;
        mineralsData = data.minerals;
    } catch (error) {
        throw error;
    }
}

// Setup event listeners
function setupEventListeners() {
    // Tab switching
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tab = button.getAttribute('data-tab');
            switchTab(tab);
        });
    });

    // Search functionality
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        if (currentTab === 'vitamins') {
            renderVitamins();
        } else {
            renderMinerals();
        }
    });

    // Modal close
    closeModal.addEventListener('click', () => {
        modal.classList.remove('active');
    });

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            modal.classList.remove('active');
        }
    });
}

// Switch between tabs
function switchTab(tab) {
    currentTab = tab;
    
    // Update button states
    tabButtons.forEach(button => {
        if (button.getAttribute('data-tab') === tab) {
            button.classList.add('active');
        } else {
            button.classList.remove('active');
        }
    });

    // Update content visibility
    tabContents.forEach(content => {
        if (content.id === `${tab}-content`) {
            content.classList.add('active');
        } else {
            content.classList.remove('active');
        }
    });
}

// Filter data based on search query
function filterData(data) {
    if (!searchQuery) return data;

    return data.filter(item => {
        // Search in name
        if (item.name.toLowerCase().includes(searchQuery)) return true;
        
        // Search in benefits
        if (item.benefits.toLowerCase().includes(searchQuery)) return true;
        
        // Search in food items
        if (item.top_foods.some(food => 
            food.food.toLowerCase().includes(searchQuery)
        )) return true;
        
        return false;
    });
}

// Render vitamins
function renderVitamins() {
    const filteredData = filterData(vitaminsData);
    
    if (filteredData.length === 0) {
        vitaminsGrid.innerHTML = createEmptyState();
        return;
    }

    vitaminsGrid.innerHTML = filteredData.map(vitamin => createCard(vitamin, 'vitamin')).join('');
    
    // Add click listeners to cards
    vitaminsGrid.querySelectorAll('.card').forEach((card, index) => {
        card.addEventListener('click', () => {
            showModal(filteredData[index], 'vitamin');
        });
    });
}

// Render minerals
function renderMinerals() {
    const filteredData = filterData(mineralsData);
    
    if (filteredData.length === 0) {
        mineralsGrid.innerHTML = createEmptyState();
        return;
    }

    mineralsGrid.innerHTML = filteredData.map(mineral => createCard(mineral, 'mineral')).join('');
    
    // Add click listeners to cards
    mineralsGrid.querySelectorAll('.card').forEach((card, index) => {
        card.addEventListener('click', () => {
            showModal(filteredData[index], 'mineral');
        });
    });
}

// Create a card for vitamin/mineral
function createCard(item, type) {
    const topFoods = item.top_foods.slice(0, 5);
    
    return `
        <div class="card" data-type="${type}">
            <div class="card-header">
                <div>
                    <h3 class="card-title">${item.name}</h3>
                    <p class="card-category">${item.category}</p>
                </div>
                <div class="rda-badge">${item.rda}</div>
            </div>
            
            <div class="card-benefits">
                <p class="benefits-label">Benefits</p>
                <p class="benefits-text">${item.benefits}</p>
            </div>
            
            <div class="food-preview">
                <p class="food-preview-title">Top Food Sources</p>
                <ul class="food-list">
                    ${topFoods.map(food => `
                        <li class="food-item">
                            <span class="food-name">${food.food}</span>
                            <span class="food-amount">${food.amount}</span>
                        </li>
                    `).join('')}
                </ul>
                ${item.top_foods.length > 5 ? `
                    <button class="view-more">View all ${item.top_foods.length} sources</button>
                ` : ''}
            </div>
        </div>
    `;
}

// Show modal with full details
function showModal(item, type) {
    const modalContent = `
        <div class="modal-header">
            <h2 class="modal-title">${item.name}</h2>
            <div class="modal-meta">
                <div class="meta-item">
                    <span class="meta-label">Category</span>
                    <span class="meta-value">${item.category}</span>
                </div>
                <div class="meta-item">
                    <span class="meta-label">RDA for Adult Females</span>
                    <span class="meta-value">${item.rda}</span>
                </div>
            </div>
        </div>
        
        <div class="modal-benefits">
            <h3 class="modal-section-title">💡 Health Benefits</h3>
            <p>${item.benefits}</p>
        </div>
        
        <div>
            <h3 class="modal-section-title">🥗 Top 30 Food Sources</h3>
            <table class="food-table">
                <thead>
                    <tr>
                        <th class="rank">#</th>
                        <th>Food</th>
                        <th>Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${item.top_foods.map((food, index) => `
                        <tr>
                            <td class="rank">${index + 1}</td>
                            <td class="food-name-col">${food.food}</td>
                            <td class="amount-col">${food.amount}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    modalBody.innerHTML = modalContent;
    modal.classList.add('active');
}

// Create empty state
function createEmptyState() {
    return `
        <div class="empty-state">
            <div class="empty-state-icon">🔍</div>
            <p class="empty-state-text">No results found for "${searchQuery}"</p>
            <p style="margin-top: 10px; color: var(--text-secondary);">Try searching for something else</p>
        </div>
    `;
}

// Show loading state
function showLoading() {
    const loadingHTML = `
        <div class="loading">
            <div class="loading-spinner"></div>
            <p>Loading nutritional data...</p>
        </div>
    `;
    vitaminsGrid.innerHTML = loadingHTML;
    mineralsGrid.innerHTML = loadingHTML;
}

// Show error state
function showError(message) {
    const errorHTML = `
        <div class="empty-state">
            <div class="empty-state-icon">⚠️</div>
            <p class="empty-state-text">${message}</p>
        </div>
    `;
    vitaminsGrid.innerHTML = errorHTML;
    mineralsGrid.innerHTML = errorHTML;
}

// Update counts
function updateCounts() {
    vitaminCount.textContent = vitaminsData.length;
    mineralCount.textContent = mineralsData.length;
}

// Initialize the app when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Utility function for smooth scrolling to top when switching tabs
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Add scroll to top when switching tabs
tabButtons.forEach(button => {
    button.addEventListener('click', scrollToTop);
});


