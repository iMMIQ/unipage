/**
 * Browser-native performance monitoring
 */

const PerformanceMonitor = {
    marks: new Map(),
    _longTaskObserver: null,

    /**
     * Mark a performance timestamp
     * @param {string} name - Mark name
     */
    mark(name) {
        try {
            const markName = `unipage_${name}`;
            performance.mark(markName);
            this.marks.set(name, { start: performance.now(), markName });
        } catch (e) {
            console.warn(`[Performance] Could not mark ${name}:`, e);
        }
    },

    /**
     * Measure time between marks
     * @param {string} name - Measurement name
     * @param {string} startMark - Start mark name
     * @param {string} endMark - End mark name
     */
    measure(name, startMark, endMark) {
        const measureName = `unipage_${name}`;
        try {
            performance.measure(measureName, startMark, endMark);
            const entries = performance.getEntriesByName(measureName);
            if (entries.length > 0) {
                const entry = entries[entries.length - 1];
                console.log(`[Performance] ${name}: ${entry.duration.toFixed(2)}ms`);
                return entry.duration;
            }
            return null;
        } catch (e) {
            console.warn(`[Performance] Failed to measure ${name}:`, e);
            return null;
        }
    },

    /**
     * Get Web Vitals
     */
    getWebVitals() {
        const vitals = {};

        // Navigation timing
        if (performance.getEntriesByType) {
            const navTimings = performance.getEntriesByType('navigation');
            const navTiming = navTimings && navTimings[0];
            if (navTiming) {
                vitals.domContentLoaded = navTiming.domContentLoadedEventEnd - navTiming.domContentLoadedEventStart;
                vitals.loadComplete = navTiming.loadEventEnd - navTiming.loadEventStart;
                vitals.domInteractive = navTiming.domInteractive - navTiming.fetchStart;
            }

            // Resource timing
            const resources = performance.getEntriesByType('resource');
            if (resources) {
                vitals.resourceCount = resources.length;
                vitals.totalResourceTime = resources.reduce((sum, r) => sum + r.duration, 0);
            }

            // Largest Contentful Paint
            try {
                const lcpEntries = performance.getEntriesByType('largest-contentful-paint');
                if (lcpEntries && lcpEntries.length > 0) {
                    vitals.lcp = lcpEntries[lcpEntries.length - 1].startTime;
                }
            } catch (e) {
                // LCP not supported in this browser
            }
        }

        console.log('[Web Vitals]', vitals);
        return vitals;
    },

    /**
     * Monitor long tasks
     */
    monitorLongTasks() {
        if ('PerformanceObserver' in window) {
            try {
                this._longTaskObserver = new PerformanceObserver((list) => {
                    list.getEntries().forEach((entry) => {
                        console.warn(`[Long Task] ${entry.duration.toFixed(2)}ms - ${entry.name}`);
                    });
                });
                this._longTaskObserver.observe({ entryTypes: ['longtask'] });
            } catch (e) {
                console.warn('[Performance] Long task monitoring not supported:', e);
            }
        }
    },

    /**
     * Measure search performance
     * @param {Function} searchFn - Search function to measure
     */
    measureSearch(searchFn) {
        return function(...args) {
            PerformanceMonitor.mark('search_start');
            const result = searchFn.apply(this, args);
            PerformanceMonitor.mark('search_end');
            PerformanceMonitor.measure('search', 'unipage_search_start', 'unipage_search_end');
            return result;
        };
    },

    /**
     * Initialize monitoring
     */
    init() {
        // Wait for page load
        if (document.readyState === 'loading') {
            window.addEventListener('load', () => {
                setTimeout(() => this.getWebVitals(), 0);
            });
        } else {
            this.getWebVitals();
        }

        this.monitorLongTasks();
    }
};

// Initialize immediately
PerformanceMonitor.init();

// Export for use in app.js
window.PerformanceMonitor = PerformanceMonitor;
