/**
 * Virtual scrolling for efficient rendering of large lists
 */

export class VirtualScroll {
    constructor(container, options = {}) {
        this.container = container;
        this.items = [];
        this.itemHeight = options.itemHeight || 180;
        this.buffer = options.buffer || 3;
        this.visibleStart = 0;
        this.visibleEnd = 0;
        this.scrollTop = 0;
        this._rafId = null;
        this._boundScrollHandler = () => this.onScroll();

        this.init();
    }

    init() {
        this.container.style.position = 'relative';
        this.container.style.overflow = 'auto';

        this.viewport = document.createElement('div');
        this.viewport.className = 'virtual-scroll-viewport';
        this.viewport.style.position = 'relative';
        this.container.appendChild(this.viewport);

        this.container.addEventListener('scroll', this._boundScrollHandler);
    }

    setItems(items, renderItem) {
        this.items = items;
        this.renderItem = renderItem;
        this.update();
    }

    onScroll() {
        this.scrollTop = this.container.scrollTop;
        if (this._rafId) {
            cancelAnimationFrame(this._rafId);
        }
        this._rafId = requestAnimationFrame(() => this.update());
    }

    update() {
        if (!this.container || !this.viewport) {
            return;
        }

        const containerHeight = this.container.clientHeight;
        const totalHeight = this.items.length * this.itemHeight;

        this.viewport.style.height = `${totalHeight}px`;

        const startIndex = Math.max(0, Math.floor(this.scrollTop / this.itemHeight) - this.buffer);
        const endIndex = Math.min(
            this.items.length,
            Math.ceil((this.scrollTop + containerHeight) / this.itemHeight) + this.buffer
        );

        if (startIndex === this.visibleStart && endIndex === this.visibleEnd) {
            return;
        }

        this.visibleStart = startIndex;
        this.visibleEnd = endIndex;

        this.renderVisible();
    }

    renderVisible() {
        if (!this.renderItem || !this.viewport) {
            return;
        }

        this.viewport.innerHTML = '';

        for (let i = this.visibleStart; i < this.visibleEnd; i++) {
            const item = this.items[i];
            const card = this.renderItem(item, i);

            card.style.position = 'absolute';
            card.style.top = `${i * this.itemHeight}px`;
            card.style.width = '100%';
            card.style.height = `${this.itemHeight}px`;

            this.viewport.appendChild(card);
        }
    }

    destroy() {
        if (this._rafId) {
            cancelAnimationFrame(this._rafId);
        }
        if (this.container && this._boundScrollHandler) {
            this.container.removeEventListener('scroll', this._boundScrollHandler);
        }
        if (this.viewport) {
            this.viewport.remove();
        }
        this.viewport = null;
        this.container = null;
    }
}
