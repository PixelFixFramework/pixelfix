(function () {

    'use strict';

    /* =====================================================
       FULLSCREEN
       ===================================================== */

    const updateFullscreenControls = function () {

        const isFullscreen = Boolean(
            document.fullscreenElement
        );

        document
            .querySelectorAll(
                '[data-pixelfix-icon="maximize"]'
            )
            .forEach(function (icon) {

                icon.classList.toggle(
                    'd-none',
                    isFullscreen
                );

            });

        document
            .querySelectorAll(
                '[data-pixelfix-icon="minimize"]'
            )
            .forEach(function (icon) {

                icon.classList.toggle(
                    'd-none',
                    !isFullscreen
                );

            });

        document
            .querySelectorAll(
                '[data-pixelfix-toggle="fullscreen"]'
            )
            .forEach(function (toggle) {

                const enterLabel =
                    toggle.getAttribute(
                        'data-pixelfix-enter-label'
                    ) || 'Enter fullscreen';

                const exitLabel =
                    toggle.getAttribute(
                        'data-pixelfix-exit-label'
                    ) || 'Exit fullscreen';

                const enterTitle =
                    toggle.getAttribute(
                        'data-pixelfix-enter-title'
                    ) || enterLabel;

                const exitTitle =
                    toggle.getAttribute(
                        'data-pixelfix-exit-title'
                    ) || exitLabel;

                toggle.setAttribute(
                    'aria-label',
                    isFullscreen ? exitLabel : enterLabel
                );

                toggle.setAttribute(
                    'title',
                    isFullscreen ? exitTitle : enterTitle
                );

                if (toggle.hasAttribute('aria-pressed')) {

                    toggle.setAttribute(
                        'aria-pressed',
                        isFullscreen ? 'true' : 'false'
                    );

                }

            });

    };

    const initializeFullscreen = function () {

        document.addEventListener(
            'click',
            function (event) {

                const toggle =
                    event.target.closest(
                        '[data-pixelfix-toggle="fullscreen"]'
                    );

                if (!toggle) {

                    return;

                }

                event.preventDefault();

                if (!document.fullscreenElement) {

                    if (
                        document.documentElement
                            .requestFullscreen
                    ) {

                        document.documentElement
                            .requestFullscreen()
                            .catch(function () {});

                    }

                } else if (
                    document.exitFullscreen
                ) {

                    document.exitFullscreen()
                        .catch(function () {});

                }

            }
        );

        document.addEventListener(
            'fullscreenchange',
            updateFullscreenControls
        );

        updateFullscreenControls();

    };

    /* =====================================================
       INITIALIZE
       ===================================================== */

    document.addEventListener(
        'DOMContentLoaded',
        function () {

            initializeColorMode();

            initializeFullscreen();

        }
    );

})();