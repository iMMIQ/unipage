/**
 * Critical CSS extraction for above-the-fold content
 */

const CriticalCSS = {
    /**
     * Get critical CSS for the viewport
     * @returns {string} Critical CSS
     */
    getCriticalCSS() {
        // Minimal critical styles for above-the-fold content
        return `
            body {
                margin: 0;
                padding: 0;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }
            .page-wrapper {
                min-height: 100vh;
            }
            .glass-header {
                position: sticky;
                top: 0;
                z-index: 100;
                background: rgba(255, 255, 255, 0.8);
                backdrop-filter: blur(10px);
                padding: 1rem;
            }
            .hero {
                text-align: center;
                padding: 2rem 1rem;
            }
            .hero-title {
                font-size: 2.5rem;
                margin-bottom: 0.5rem;
            }
            .search-wrapper {
                max-width: 500px;
                margin: 0 auto;
            }
            #search-input {
                width: 100%;
                padding: 0.75rem 1rem;
                border: 1px solid #e5e7eb;
                border-radius: 0.5rem;
                font-size: 1rem;
            }
            .skeleton {
                background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                background-size: 200% 100%;
                animation: skeleton-loading 1.5s infinite;
            }
            @keyframes skeleton-loading {
                0% { background-position: 200% 0; }
                100% { background-position: -200% 0; }
            }
        `;
    },

    /**
     * Inject critical CSS inline
     */
    injectCriticalCSS() {
        const style = document.createElement('style');
        style.id = 'critical-css';
        style.textContent = this.getCriticalCSS();
        document.head.insertBefore(style, document.head.firstChild);
    },

    /**
     * Remove critical CSS after full CSS loads
     */
    removeCriticalCSS() {
        const criticalStyle = document.getElementById('critical-css');
        if (criticalStyle) {
            criticalStyle.remove();
        }
    }
};

// Initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        CriticalCSS.injectCriticalCSS();
        window.addEventListener('load', () => {
            CriticalCSS.removeCriticalCSS();
        });
    });
} else {
    CriticalCSS.injectCriticalCSS();
    window.addEventListener('load', () => {
        CriticalCSS.removeCriticalCSS();
    });
}

window.CriticalCSS = CriticalCSS;
