/**
 * Configuration schema validation
 */

/**
 * Validate plugin object structure
 * @param {Object} plugin - Plugin to validate
 * @returns {{valid: boolean, errors: string[]}}
 */
function validatePlugin(plugin) {
    const errors = [];

    if (!plugin.id || typeof plugin.id !== 'string') {
        errors.push('Plugin must have a valid id string');
    }

    if (!plugin.name || typeof plugin.name !== 'string') {
        errors.push('Plugin must have a valid name string');
    }

    if (!plugin.url || typeof plugin.url !== 'string') {
        errors.push('Plugin must have a valid url string');
    }

    try {
        new URL(plugin.url);
    } catch {
        errors.push(`Plugin URL "${plugin.url}" is not a valid URL`);
    }

    if (!plugin.categoryId || typeof plugin.categoryId !== 'string') {
        errors.push('Plugin must have a valid categoryId string');
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Validate category object structure
 * @param {Object} category - Category to validate
 * @returns {{valid: boolean, errors: string[]}}
 */
function validateCategory(category) {
    const errors = [];

    if (!category.id || typeof category.id !== 'string') {
        errors.push('Category must have a valid id string');
    }

    if (!category.name || typeof category.name !== 'string') {
        errors.push('Category must have a valid name string');
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Validate plugins configuration
 * @param {Object} data - Configuration data with plugins array
 * @returns {{valid: boolean, errors: string[]}}
 */
function validatePluginsConfig(data) {
    const errors = [];

    if (!data.plugins || !Array.isArray(data.plugins)) {
        errors.push('Configuration must have a plugins array');
        return { valid: false, errors };
    }

    data.plugins.forEach((plugin, index) => {
        const result = validatePlugin(plugin);
        if (!result.valid) {
            errors.push(`Plugin at index ${index}: ${result.errors.join(', ')}`);
        }
    });

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Validate categories configuration
 * @param {Object} data - Configuration data with categories array
 * @returns {{valid: boolean, errors: string[]}}
 */
function validateCategoriesConfig(data) {
    const errors = [];

    if (!data.categories || !Array.isArray(data.categories)) {
        errors.push('Configuration must have a categories array');
        return { valid: false, errors };
    }

    data.categories.forEach((category, index) => {
        const result = validateCategory(category);
        if (!result.valid) {
            errors.push(`Category at index ${index}: ${result.errors.join(', ')}`);
        }
    });

    return {
        valid: errors.length === 0,
        errors
    };
}

export {
    validatePlugin,
    validateCategory,
    validatePluginsConfig,
    validateCategoriesConfig
};
