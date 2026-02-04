// API Subscription Cost Calculator

// Tier Configuration
const TIERS = {
    1: { calls: 48, cost: 49, name: 'Tier 1' },
    2: { calls: 500, cost: 249, name: 'Tier 2' },
    3: { calls: 1500, cost: 499, name: 'Tier 3' }
};

const DEVICE_COST = 30;

// Frequency presets (in minutes)
const FREQUENCY_PRESETS = [
    { minutes: 1, label: '1 minute' },
    { minutes: 5, label: '5 minutes' },
    { minutes: 15, label: '15 minutes' },
    { minutes: 30, label: '30 minutes' },
    { minutes: 60, label: '1 hour' },
    { minutes: 240, label: '4 hours' },
    { minutes: 1440, label: '1 day' }
];

// State
let state = {
    frequency: 15, // minutes
    dailyCalls: 96, // calls per device per day
    selectedTier: null,
    deviceCount: 1
};

// DOM Elements
const frequencySlider = document.getElementById('frequencySlider');
const frequencyLabel = document.getElementById('frequencyLabel');
const dailyCallsPerDevice = document.getElementById('dailyCallsPerDevice');
const tierCards = document.querySelectorAll('.tier-card.selectable');
const deviceCountInput = document.getElementById('deviceCount');
const tierCostDisplay = document.getElementById('tierCost');
const deviceCostDisplay = document.getElementById('deviceCost');
const totalCostDisplay = document.getElementById('totalCost');
const costPerDeviceDisplay = document.getElementById('costPerDevice');

// Initialize calculator
function init() {
    frequencySlider.addEventListener('input', handleFrequencyChange);
    deviceCountInput.addEventListener('input', handleDeviceCountChange);
    
    tierCards.forEach(card => {
        card.addEventListener('click', handleTierSelection);
    });

    // Set initial values
    updateFrequencyDisplay();
    recommendTier();
    selectTier(2); // Auto-select Tier 2 initially
    updateCostDisplay();
}

// Handle frequency slider change
function handleFrequencyChange(e) {
    const index = parseInt(e.target.value);
    state.frequency = FREQUENCY_PRESETS[index].minutes;
    state.dailyCalls = calculateDailyCalls(state.frequency);
    updateFrequencyDisplay();
    recommendTier();
    updateCostDisplay();
}

// Handle device count change
function handleDeviceCountChange(e) {
    state.deviceCount = Math.max(1, parseInt(e.target.value) || 1);
    updateCostDisplay();
}

// Handle tier selection
function handleTierSelection(e) {
    const card = e.currentTarget;
    const tier = parseInt(card.dataset.tier);
    selectTier(tier);
    updateCostDisplay();
}

// Select a tier
function selectTier(tier) {
    state.selectedTier = tier;
    
    // Update UI
    tierCards.forEach(card => {
        const cardTier = parseInt(card.dataset.tier);
        if (cardTier === tier) {
            card.classList.add('selected');
        } else {
            card.classList.remove('selected');
        }
    });
}

// Calculate daily calls based on frequency
function calculateDailyCalls(frequencyMinutes) {
    if (frequencyMinutes === 0) return 0;
    return Math.round(1440 / frequencyMinutes);
}

// Update frequency display
function updateFrequencyDisplay() {
    const preset = FREQUENCY_PRESETS[parseInt(frequencySlider.value)];
    frequencyLabel.textContent = 'Every ' + preset.label;
    dailyCallsPerDevice.textContent = state.dailyCalls;
}

// Recommend tier based on daily calls
function recommendTier() {
    let recommendedTier = 1;
    
    if (state.dailyCalls <= 48) {
        recommendedTier = 1;
    } else if (state.dailyCalls <= 500) {
        recommendedTier = 2;
    } else {
        recommendedTier = 3;
    }

    // Update tier fit indicators
    updateTierFitIndicators(recommendedTier);
    
    return recommendedTier;
}

// Update tier fit indicators
function updateTierFitIndicators(recommendedTier) {
    tierCards.forEach(card => {
        const tier = parseInt(card.dataset.tier);
        const fitElement = document.getElementById(`fit-${tier}`);
        const badgeElement = document.getElementById(`badge-${tier}`);
        
        if (tier === recommendedTier) {
            fitElement.textContent = '✓ Recommended';
            fitElement.className = 'fit-text fit-recommended';
            badgeElement.textContent = '✓';
            badgeElement.className = 'tier-badge recommended';
        } else if (tier < recommendedTier) {
            fitElement.textContent = '✗ Insufficient';
            fitElement.className = 'fit-text fit-insufficient';
            badgeElement.textContent = '✗';
            badgeElement.className = 'tier-badge insufficient';
        } else {
            fitElement.textContent = '↑ Overkill';
            fitElement.className = 'fit-text fit-overkill';
            badgeElement.textContent = '↑';
            badgeElement.className = 'tier-badge overkill';
        }
    });
}

// Update cost display
function updateCostDisplay() {
    const tier = state.selectedTier;
    const tierConfig = TIERS[tier];
    const tierCost = tierConfig.cost;
    const deviceCost = DEVICE_COST * state.deviceCount;
    const totalCost = tierCost + deviceCost;
    const costPerDevice = totalCost / state.deviceCount;

    // Update pricing breakdown
    document.getElementById('tierName').textContent = tierConfig.name;
    document.getElementById('tierCost').textContent = '€' + tierCost;
    document.getElementById('deviceCountDisplay').textContent = state.deviceCount;
    document.getElementById('deviceCost').textContent = '€' + deviceCost;
    document.getElementById('totalCost').textContent = '€' + totalCost;
    document.getElementById('costPerDevice').textContent = totalCost.toFixed(2);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);
