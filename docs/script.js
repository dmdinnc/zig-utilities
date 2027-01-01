// Function to switch tabs (global scope)
function switchTab(targetTab) {
    const navLinks = document.querySelectorAll('.nav-link');
    const tabContents = document.querySelectorAll('.tab-content');
    
    // Remove active class from all nav links and tab contents
    navLinks.forEach(link => link.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));

    // Add active class to clicked nav link
    // A loaded utility (utility-*) belongs under the Utilities tab
    const navTab = targetTab.startsWith('utility-') ? 'utilities' : targetTab;
    const activeLink = document.querySelector(`[data-tab="${navTab}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }

    // Show the corresponding tab content
    const activeContent = document.getElementById(targetTab);
    if (activeContent) {
        activeContent.classList.add('active');
    }

    // Update URL hash without scrolling
    history.replaceState(null, null, `#${targetTab}`);
}

// Status toast shared by every tool; styled in styles.css (.zg-toast)
let toastTimer = null;

function zigsToast(message, type = 'info') {
    const existing = document.querySelector('.zg-toast');
    if (existing) existing.remove();
    clearTimeout(toastTimer);

    const toast = document.createElement('div');
    toast.className = `zg-toast zg-toast--${type}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('is-visible'));

    toastTimer = setTimeout(() => {
        toast.classList.remove('is-visible');
        setTimeout(() => toast.remove(), 200);
    }, 3000);
}
window.zigsToast = zigsToast;

// Tab switching functionality
document.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('.nav-link');
    const tabContents = document.querySelectorAll('.tab-content');

    // Add click event listeners to navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetTab = this.getAttribute('data-tab');
            switchTab(targetTab);
        });
    });

    // Handle browser back/forward buttons
    window.addEventListener('hashchange', function() {
        const hash = window.location.hash.substring(1);
        if (hash && document.getElementById(hash)) {
            switchTab(hash);
        }
    });

    // Initialize tab based on URL hash or default to home
    function initializeTab() {
        const hash = window.location.hash.substring(1);
        if (hash && document.getElementById(hash)) {
            switchTab(hash);
        } else if (hash && hash.startsWith('utility-')) {
            // Handle utility URLs - extract utility name and load it
            const utilityName = hash.replace('utility-', '');
            loadUtility(utilityName);
        } else {
            switchTab('home');
        }
    }

    // Initialize the correct tab on page load
    initializeTab();

    // Theme switching: Safety (dark) is the default, Drafting paper (light) is the alternative.
    // The theme lives on <html> so the Zigs tokens apply to the whole page.
    const themeToggle = document.getElementById('theme-toggle-checkbox');

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('zigs-theme', theme);

        // Update toggle state
        if (themeToggle) {
            themeToggle.checked = theme === 'light';
        }
    }

    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        applyTheme(currentTheme === 'light' ? 'dark' : 'light');
    }

    // Load saved theme preference
    applyTheme(localStorage.getItem('zigs-theme') || 'dark');

    if (themeToggle) {
        themeToggle.addEventListener('change', function() {
            applyTheme(this.checked ? 'light' : 'dark');
        });
    }


    // Add smooth scrolling for better UX
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href && href !== '#') {
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // Add keyboard navigation support
    document.addEventListener('keydown', function(e) {
        // Alt + number keys to switch tabs
        if (e.altKey && e.key >= '1' && e.key <= '4') {
            e.preventDefault();
            const tabIndex = parseInt(e.key) - 1;
            const tabs = ['home', 'utilities', 'hex-board-editor', 'hex-designer'];
            if (tabs[tabIndex]) {
                switchTab(tabs[tabIndex]);
            }
        }
    });

    // Add loading states for future dynamic content
    window.showLoading = function(containerId) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = '<div class="loading-spinner">Loading...</div>';
        }
    };

    window.hideLoading = function(containerId, content) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = content;
        }
    };

    // Expose utility functions globally for future use
    window.CoreFramework = {
        switchTab: switchTab,
        showLoading: window.showLoading,
        hideLoading: window.hideLoading
    };

    // Add theme toggle shortcut (Ctrl + T)
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 't') {
            e.preventDefault();
            toggleTheme();
        }
    });

    // Load hex board editor when hex-board-editor tab is accessed
    const hexBoardEditorTab = document.querySelector('[data-tab="hex-board-editor"]');
    if (hexBoardEditorTab) {
        hexBoardEditorTab.addEventListener('click', function() {
            setTimeout(() => {
                if (!document.getElementById('hex-board-editor-content').innerHTML.trim()) {
                    loadHexBoardEditor();
                }
            }, 100);
        });
    }

    // Load hex designer when hex-designer tab is accessed
    const hexDesignerTab = document.querySelector('[data-tab="hex-designer"]');
    if (hexDesignerTab) {
        hexDesignerTab.addEventListener('click', function() {
            setTimeout(() => {
                if (!document.getElementById('hex-designer-content').innerHTML.trim()) {
                    loadHexDesigner();
                }
            }, 100);
        });
    }

    // Feature card navigation
    const featureCards = document.querySelectorAll('.feature-card[data-nav-tab]');
    featureCards.forEach(card => {
        card.addEventListener('click', function(e) {
            e.preventDefault();
            const targetTab = this.dataset.navTab;
            const targetNavLink = document.querySelector(`[data-tab="${targetTab}"]`);
            if (targetNavLink) {
                targetNavLink.click();
            }
        });
    });

    // Utility card navigation
    const utilityCards = document.querySelectorAll('.utility-card[data-utility]');
    utilityCards.forEach(card => {
        card.addEventListener('click', function() {
            const utilityName = this.dataset.utility;
            loadUtility(utilityName);
        });
    });

    // Dropdown menu navigation
    const dropdownItems = document.querySelectorAll('.dropdown-item[data-utility]');
    dropdownItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const utilityName = this.dataset.utility;
            loadUtility(utilityName);
        });
    });

    // Check if hex board editor tab is active on page load and load content if needed
    setTimeout(() => {
        const activeTab = document.querySelector('.nav-link.active');
        if (activeTab && activeTab.dataset.tab === 'hex-board-editor') {
            const hexBoardEditorContent = document.getElementById('hex-board-editor-content');
            if (hexBoardEditorContent && !hexBoardEditorContent.innerHTML.trim()) {
                loadHexBoardEditor();
            }
        } else if (activeTab && activeTab.dataset.tab === 'hex-designer') {
            const hexDesignerContent = document.getElementById('hex-designer-content');
            if (hexDesignerContent && !hexDesignerContent.innerHTML.trim()) {
                loadHexDesigner();
            }
        }
    }, 200);

    console.log('Core Website Framework initialized successfully!');
    console.log('Keyboard shortcuts:');
    console.log('- Alt + 1-4: Switch tabs');
    console.log('- Ctrl + T: Toggle theme');
});

// Load utility content and initialize
async function loadUtility(utilityName) {
    console.log(`Loading ${utilityName} utility...`);
    
    // Create a new tab content div for the utility
    const existingUtilityTab = document.getElementById(`utility-${utilityName}`);
    if (existingUtilityTab) {
        // If utility is already loaded, just switch to it
        switchTab(`utility-${utilityName}`);
        return;
    }

    try {
        // Load HTML, CSS, and JS files
        const [htmlResponse, cssResponse, jsResponse] = await Promise.all([
            fetch(`${utilityName}/${utilityName}.html`),
            fetch(`${utilityName}/${utilityName}.css`),
            fetch(`${utilityName}/${utilityName}.js`)
        ]);

        if (!htmlResponse.ok || !cssResponse.ok || !jsResponse.ok) {
            throw new Error('Failed to load utility files');
        }

        const [htmlContent, cssContent, jsContent] = await Promise.all([
            htmlResponse.text(),
            cssResponse.text(),
            jsResponse.text()
        ]);

        // Create and inject CSS
        const styleElement = document.createElement('style');
        styleElement.id = `${utilityName}-styles`;
        styleElement.textContent = cssContent;
        document.head.appendChild(styleElement);

        // Create new tab content
        const tabContent = document.createElement('div');
        tabContent.id = `utility-${utilityName}`;
        tabContent.className = 'tab-content';
        tabContent.innerHTML = htmlContent;
        
        // Insert after utilities tab
        const utilitiesTab = document.getElementById('utilities');
        utilitiesTab.parentNode.insertBefore(tabContent, utilitiesTab.nextSibling);

        // Load and execute JavaScript
        const scriptElement = document.createElement('script');
        scriptElement.textContent = jsContent;
        document.body.appendChild(scriptElement);

        // Switch to the new utility tab
        switchTab(`utility-${utilityName}`);
        
        // Update URL hash to reflect the utility
        history.replaceState(null, null, `#utility-${utilityName}`);

        // Initialize the utility
        setTimeout(() => {
            const initFunctionName = `initialize${utilityName.split('-').map(word => 
                word.charAt(0).toUpperCase() + word.slice(1)).join('')}`;
            
            if (typeof window[initFunctionName] === 'function') {
                window[initFunctionName]();
                console.log(`${utilityName} utility initialized successfully!`);
            } else {
                console.warn(`Initialization function ${initFunctionName} not found`);
            }
        }, 100);

    } catch (error) {
        console.error(`Failed to load ${utilityName} utility:`, error);
        alert(`Failed to load ${utilityName} utility. Please try again.`);
    }
}

// Load hex board editor content and initialize
async function loadHexBoardEditor() {
    console.log('Loading hex board editor...');
    try {
        const response = await fetch('hex-board-editor/hex-board-editor.html');
        console.log('Fetch response:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const htmlContent = await response.text();
        console.log('HTML content loaded, length:', htmlContent.length);
        
        const container = document.getElementById('hex-board-editor-content');
        if (!container) {
            throw new Error('hex-board-editor-content container not found');
        }
        
        container.innerHTML = htmlContent;
        console.log('HTML content inserted');
        
        // Wait a bit for DOM to update, then initialize
        setTimeout(() => {
            console.log('Attempting to initialize hex board editor...');
            if (typeof initializeHexBoardEditor === 'function') {
                console.log('initializeHexBoardEditor function found, calling it...');
                initializeHexBoardEditor();
            } else {
                console.error('initializeHexBoardEditor function not found');
                console.log('Available functions:', Object.keys(window).filter(key => key.includes('hex') || key.includes('Hex')));
            }
        }, 100);
    } catch (error) {
        console.error('Failed to load hex board editor:', error);
        document.getElementById('hex-board-editor-content').innerHTML = `<p>Failed to load hex board editor: ${error.message}</p>`;
    }
}

// Load hex designer content and initialize
async function loadHexDesigner() {
    console.log('Loading hex designer...');
    try {
        const response = await fetch('hex-designer/hex-designer.html');
        console.log('Fetch response:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const htmlContent = await response.text();
        console.log('HTML content loaded, length:', htmlContent.length);
        
        const container = document.getElementById('hex-designer-content');
        if (!container) {
            throw new Error('hex-designer-content container not found');
        }
        
        container.innerHTML = htmlContent;
        console.log('HTML content inserted');
        
        // Wait a bit for DOM to update, then initialize
        setTimeout(() => {
            console.log('Attempting to initialize hex designer...');
            if (typeof initializeHexDesigner === 'function') {
                console.log('initializeHexDesigner function found, calling it...');
                initializeHexDesigner();
            } else {
                console.error('initializeHexDesigner function not found');
                console.log('Available functions:', Object.keys(window).filter(key => key.includes('hex') || key.includes('Hex')));
            }
        }, 100);
    } catch (error) {
        console.error('Failed to load hex designer:', error);
        document.getElementById('hex-designer-content').innerHTML = `<p>Failed to load hex designer: ${error.message}</p>`;
    }
}
