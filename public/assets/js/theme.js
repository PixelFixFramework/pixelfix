/* =====================================================
   PIXELFIX COLOR MODE
   Single source of truth for theme state and controls.
   ===================================================== */

(() => {
    'use strict';

    const STORAGE_KEY = 'pixelfix-theme';
    const MODES = ['light', 'dark', 'auto'];
    const root = document.documentElement;
    const mediaQuery = typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : { matches: false };

    const getLock = () => {
        const value = root.getAttribute('data-pixelfix-theme-lock');
        return MODES.includes(value) ? value : null;
    };

    const getDefaultMode = () => {
        const value = root.getAttribute('data-pixelfix-theme-default');
        return MODES.includes(value) ? value : 'light';
    };

    const readStoredMode = () => {
        const lock = getLock();
        if (lock) return lock;

        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (MODES.includes(stored)) return stored;
        } catch (error) {
            // Storage can be unavailable in private/restricted contexts.
        }

        return getDefaultMode();
    };

    const writeStoredMode = (mode) => {
        if (getLock()) return;

        try {
            localStorage.setItem(STORAGE_KEY, mode);
        } catch (error) {
            // The in-memory theme still works when storage is unavailable.
        }
    };

    const resolveMode = (mode) => {
        if (mode === 'auto') return mediaQuery.matches ? 'dark' : 'light';
        return mode === 'dark' ? 'dark' : 'light';
    };

    const updateControls = (mode) => {
        document.querySelectorAll(
            '[data-pixelfix-theme-value], [data-bs-theme-value]'
        ).forEach((control) => {
            const value = control.getAttribute('data-pixelfix-theme-value')
                || control.getAttribute('data-bs-theme-value');
            const active = value === mode;

            control.classList.toggle('active', active);
            control.setAttribute('aria-pressed', active ? 'true' : 'false');
            if (active) {
                control.setAttribute('aria-current', 'true');
            } else {
                control.removeAttribute('aria-current');
            }

            const check = control.querySelector('.bi-check-lg');
            if (check) check.classList.toggle('d-none', !active);
        });

        document.querySelectorAll('[data-pixelfix-theme-icon]').forEach((icon) => {
            icon.classList.toggle(
                'd-none',
                icon.getAttribute('data-pixelfix-theme-icon') !== mode
            );
        });

        document.querySelectorAll('[data-pixelfix-theme-label]').forEach((label) => {
            label.textContent = mode;
        });
    };

    const applyMode = (mode, options = {}) => {
        const lock = getLock();
        if (lock) mode = lock;
        if (!MODES.includes(mode)) mode = getDefaultMode();

        const resolvedMode = resolveMode(mode);
        root.setAttribute('data-bs-theme', resolvedMode);
        root.setAttribute('data-pixelfix-theme', mode);
        root.style.colorScheme = resolvedMode;
        updateControls(mode);

        if (options.persist !== false) writeStoredMode(mode);
        return resolvedMode;
    };

    const setMode = (mode) => {
        if (getLock() || !MODES.includes(mode)) return;

        const resolvedMode = applyMode(mode);
        document.dispatchEvent(new CustomEvent('pixelfix:theme-changed', {
            detail: { mode, resolvedMode }
        }));
    };

    const bindControls = () => {
        document.querySelectorAll(
            '[data-pixelfix-theme-value], [data-bs-theme-value]'
        ).forEach((control) => {
            if (control.dataset.pixelfixThemeBound === 'true') return;
            control.dataset.pixelfixThemeBound = 'true';

            control.addEventListener('click', (event) => {
                const value = control.getAttribute('data-pixelfix-theme-value')
                    || control.getAttribute('data-bs-theme-value');
                if (!MODES.includes(value) || getLock()) return;
                event.preventDefault();
                setMode(value);
            });
        });
    };

    const handleSystemThemeChange = () => {
        if (readStoredMode() !== 'auto') return;

        const resolvedMode = applyMode('auto', { persist: false });
        document.dispatchEvent(new CustomEvent('pixelfix:theme-changed', {
            detail: { mode: 'auto', resolvedMode }
        }));
    };

    if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', handleSystemThemeChange);
    } else if (typeof mediaQuery.addListener === 'function') {
        mediaQuery.addListener(handleSystemThemeChange);
    }

    window.PixelFixTheme = {
        getMode: readStoredMode,
        getResolvedMode: () => resolveMode(readStoredMode()),
        setMode,
        applyMode,
        bindControls
    };

    // Apply immediately; app-styles.twig also performs a pre-CSS bootstrap
    // to prevent a flash of the wrong palette.
    applyMode(readStoredMode(), { persist: false });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bindControls, { once: true });
    } else {
        bindControls();
    }
})();
