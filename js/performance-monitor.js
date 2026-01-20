/**
 * Browser-native performance monitoring
 */

const PerformanceMonitor = {
    marks: new Map(),

    /**
     * Mark a performance timestamp
     * @param {string} name - Mark name
     */
    mark(name) {
        const markName = `unipage_${name}`;
        performance.mark(markName);
        this.marks.set(name, { start: performance.now(), markName });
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
            const entry = performance.getEntriesByName(measureName)[0];
            console.log(`[Performance] ${name}: ${entry.duration.toFixed(2)}ms`);
            return entry.duration;
        } catch (e) {
            console.warn(`[Performance] Failed to measure ${name}:`, e);
        }
        return 0;
    },

    /**
     * Get Web Vitals
     */
    getWebVitals() {
        const vitals = {};

        // Navigation timing
        const navTiming = performance.getEntriesByType('navigation')[0];
        if (navTiming) {
            vitals.domContentLoaded = navTiming.domContentLoadedEventEnd - navTiming.domContentLoadedEventStart;
            vitals.loadComplete = navTiming.loadEventEnd - navTiming.loadEventStart;
            vitals.domInteractive = navTiming.domInteractive - navTiming.fetchStart;
        }

        // Resource timing
        const resources = performance.getEntriesByType('resource');
        vitals.resourceCount = resources.length;
        vitals.totalResourceTime = resources.reduce((sum, r) => sum + r.duration, 0);

        // Largest Contentful Paint
        const lcpEntries = performance.getEntriesByType('largest-contentful-paint');
        if (lcpEntries.length > 0) {
            vitals.lcp = lcpEntries[lcpEntries.length - 1].startTime;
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
                const observer = new PerformanceObserver((list) => {
                    list.getEntries().forEach((entry) => {
                        console.warn(`[Long Task] ${entry.duration.toFixed(2)}ms - ${entry.name}`);
                    });
                });
                observer.observe({ entryTypes: ['longtask'] });
            } catch (e) {
                // Long task not supported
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
