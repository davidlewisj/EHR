// Get DOM elements
const addressForm = document.getElementById('addressForm');
const validateBtn = document.getElementById('validateBtn');
const resultsSection = document.getElementById('results');
const resultsContent = document.getElementById('resultsContent');
const loadingOverlay = document.getElementById('loading');
const userIdInput = document.getElementById('userId');

// Load saved User ID from localStorage
window.addEventListener('DOMContentLoaded', () => {
    const savedUserId = localStorage.getItem('uspsUserId');
    if (savedUserId) {
        userIdInput.value = savedUserId;
    }
});

// Save User ID to localStorage when it changes
userIdInput.addEventListener('change', () => {
    if (userIdInput.value.trim()) {
        localStorage.setItem('uspsUserId', userIdInput.value.trim());
    }
});

// Handle form submission
addressForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const userId = userIdInput.value.trim();
    
    if (!userId) {
        showError('Please enter your USPS User ID first');
        userIdInput.focus();
        return;
    }
    
    // Get form data
    const formData = {
        userId: userId,
        address1: document.getElementById('address1').value.trim(),
        address2: document.getElementById('address2').value.trim(),
        city: document.getElementById('city').value.trim(),
        state: document.getElementById('state').value.trim().toUpperCase(),
        zip5: document.getElementById('zip5').value.trim()
    };
    
    // Validate required fields
    if (!formData.address2 || !formData.city || !formData.state || !formData.zip5) {
        showError('Please fill in all required fields');
        return;
    }
    
    // Show loading overlay
    showLoading();
    validateBtn.disabled = true;
    
    try {
        // Make API request
        const response = await fetch('/api/validate-address', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        // Hide loading overlay
        hideLoading();
        validateBtn.disabled = false;
        
        // Display results
        if (data.success) {
            displaySuccessResults(data);
        } else {
            showError(data.error || 'Failed to validate address');
        }
        
    } catch (error) {
        hideLoading();
        validateBtn.disabled = false;
        showError('Network error: Unable to connect to the server');
        console.error('Error:', error);
    }
});

function displaySuccessResults(data) {
    const { original, validated } = data;
    
    // Check if address was modified
    const wasModified = 
        original.address1 !== validated.address1 ||
        original.address2 !== validated.address2 ||
        original.city !== validated.city ||
        original.state !== validated.state ||
        original.zip5 !== validated.zip5;
    
    let html = '<div class="success-message">✓ Address successfully validated!</div>';
    
    if (wasModified) {
        html += `
            <div class="comparison-grid">
                <div class="address-card">
                    <h3>Original Address</h3>
                    ${formatAddress(original)}
                </div>
                <div class="address-card">
                    <h3>Standardized Address</h3>
                    ${formatAddress(validated, true)}
                </div>
            </div>
            <div class="warning-message">
                ⚠️ The address was standardized by USPS. The corrected version is shown on the right.
            </div>
        `;
    } else {
        html += `
            <div class="address-card">
                <h3>Validated Address</h3>
                ${formatAddress(validated, true)}
            </div>
        `;
    }
    
    resultsContent.innerHTML = html;
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function formatAddress(address, includeZip4 = false) {
    let html = '';
    
    if (address.address2) {
        html += `<div class="address-line"><strong>Street:</strong> ${address.address2}</div>`;
    }
    
    if (address.address1) {
        html += `<div class="address-line"><strong>Apt/Suite:</strong> ${address.address1}</div>`;
    }
    
    html += `<div class="address-line"><strong>City:</strong> ${address.city}</div>`;
    html += `<div class="address-line"><strong>State:</strong> ${address.state}</div>`;
    
    if (includeZip4 && address.zip4) {
        html += `<div class="address-line"><strong>ZIP Code:</strong> ${address.zip5}-${address.zip4}</div>`;
    } else {
        html += `<div class="address-line"><strong>ZIP Code:</strong> ${address.zip5}</div>`;
    }
    
    return html;
}

function showError(message) {
    resultsContent.innerHTML = `
        <div class="error-message">
            ✕ ${message}
        </div>
    `;
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showLoading() {
    loadingOverlay.style.display = 'flex';
}

function hideLoading() {
    loadingOverlay.style.display = 'none';
}

// Auto-format ZIP code (numbers only)
document.getElementById('zip5').addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '');
});

// Auto-uppercase state code
document.getElementById('state').addEventListener('input', (e) => {
    e.target.value = e.target.value.toUpperCase();
});
