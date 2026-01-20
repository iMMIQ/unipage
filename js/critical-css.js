/**
 * Critical CSS cleanup - removes inline critical CSS after full load
 */

const CriticalCSS = {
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

// Remove critical CSS after full page load
window.addEventListener('load', () => {
    CriticalCSS.removeCriticalCSS();
});

window.CriticalCSS = CriticalCSS;
