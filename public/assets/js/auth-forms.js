/* PixelFix shared form validation and authentication enhancements.
 * Client-side validation is progressive enhancement; server-side validation
 * through Form Requests remains authoritative.
 */
(function () {
    'use strict';

    // Auth templates and the application layout may both include this legacy
    // asset. Initialise its event handlers only once per page.
    if (window.__pixelFixFormsInitialized === true) return;
    window.__pixelFixFormsInitialized = true;

    const optInSelector = 'form[data-pixelfix-validation]';
    const fieldSelector = 'input, textarea, select';
    let feedbackSequence = 0;

    function feedbackFor(field) {
        if (!field) return null;

        const configuredId = field.dataset.feedbackId;
        const feedbackId = configuredId || (field.id ? field.id + '-feedback' : null);

        if (feedbackId) {
            const byId = document.getElementById(feedbackId);
            if (byId) return byId;
        }

        const group = field.closest('.input-group, .form-floating, .form-check, .mb-3, .form-group');
        if (group) {
            const feedback = group.querySelector('.invalid-feedback');
            if (feedback) return feedback;
        }

        if (!field.dataset.validationFeedbackId) {
            field.dataset.validationFeedbackId = field.id
                ? field.id + '-feedback'
                : 'pixelfix-feedback-' + (++feedbackSequence);
        }

        let feedback = document.getElementById(field.dataset.validationFeedbackId);
        if (!feedback) {
            feedback = document.createElement('div');
            feedback.id = field.dataset.validationFeedbackId;
            feedback.className = 'invalid-feedback';
            field.insertAdjacentElement('afterend', feedback);
        }

        const describedBy = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
        if (!describedBy.includes(feedback.id)) {
            describedBy.push(feedback.id);
            field.setAttribute('aria-describedby', describedBy.join(' '));
        }

        return feedback;
    }

    function messageFor(field) {
        const validity = field.validity || {};

        if (validity.valueMissing) return field.dataset.requiredMessage || field.dataset.validationMessage || 'This field is required.';
        if (validity.typeMismatch) return field.dataset.typeMismatchMessage || field.dataset.validationMessage || field.validationMessage;
        if (validity.patternMismatch) return field.dataset.patternMessage || field.dataset.validationMessage || field.validationMessage;
        if (validity.tooShort) return field.dataset.minlengthMessage || field.dataset.validationMessage || field.validationMessage;
        if (validity.tooLong) return field.dataset.maxlengthMessage || field.dataset.validationMessage || field.validationMessage;
        if (validity.rangeUnderflow) return field.dataset.minMessage || field.dataset.validationMessage || field.validationMessage;
        if (validity.rangeOverflow) return field.dataset.maxMessage || field.dataset.validationMessage || field.validationMessage;
        if (validity.stepMismatch) return field.dataset.stepMessage || field.dataset.validationMessage || field.validationMessage;
        if (validity.badInput) return field.dataset.badInputMessage || field.dataset.validationMessage || field.validationMessage;
        if (validity.customError) return field.validationMessage;

        return field.dataset.validationMessage || field.validationMessage || 'Please check this field.';
    }

    function hasMeaningfulValue(field) {
        if (!field) return false;
        if (field.type === 'checkbox' || field.type === 'radio') return field.checked;
        if (field instanceof HTMLSelectElement && field.multiple) return field.selectedOptions.length > 0;
        return String(field.value ?? '').trim() !== '';
    }

    function hasClientConstraints(field) {
        if (!field) return false;

        return field.required
            || field.hasAttribute('min')
            || field.hasAttribute('max')
            || field.hasAttribute('step')
            || field.hasAttribute('minlength')
            || field.hasAttribute('maxlength')
            || field.hasAttribute('pattern')
            || field.hasAttribute('data-match-field')
            || ['email', 'url'].includes((field.type || '').toLowerCase());
    }

    function clearFeedback(field) {
        if (!field) return;

        field.classList.remove('is-invalid', 'is-valid');
        field.removeAttribute('aria-invalid');
        delete field.dataset.serverError;

        const feedback = feedbackFor(field);
        if (feedback) {
            feedback.textContent = '';
            feedback.classList.remove('d-block');
        }
    }

    function setFeedback(field, valid, message) {
        if (!field) return;

        field.classList.toggle('is-invalid', !valid);
        field.classList.toggle('is-valid', !!valid);

        if (valid) field.removeAttribute('aria-invalid');
        else field.setAttribute('aria-invalid', 'true');

        const feedback = feedbackFor(field);
        if (!feedback) return;

        if (!valid && message) {
            feedback.textContent = message;
            feedback.classList.add('d-block');
        } else {
            feedback.textContent = '';
            feedback.classList.remove('d-block');
        }
    }

    function matchFields(form) {
        return Array.from(form.elements).filter(function (field) {
            return field && field.matches && field.matches('[data-match-field]');
        });
    }

    function fieldByName(form, name) {
        return Array.from(form.elements).find(function (candidate) {
            return candidate && candidate.name === name;
        }) || null;
    }

    function validateMatchField(field, reveal) {
        if (!field || !field.dataset.matchField || !field.form) return true;

        const target = fieldByName(field.form, field.dataset.matchField);
        if (!target) return true;

        // Empty values are handled by required validation. A blank confirmation
        // must never be reported as a mismatch or as a password-length failure.
        if (!hasMeaningfulValue(field) || !hasMeaningfulValue(target)) {
            field.setCustomValidity('');

            if (reveal && !hasMeaningfulValue(field) && field.required) {
                setFeedback(field, false, field.dataset.requiredMessage || 'This field is required.');
            } else if (reveal && field.dataset.touched === '1') {
                clearFeedback(field);
            }

            return true;
        }

        const matches = field.value === target.value;
        const message = field.dataset.matchMessage || 'The values do not match.';
        field.setCustomValidity(matches ? '' : message);

        if (reveal) {
            if (matches) {
                if (field.dataset.noValidState === 'true') clearFeedback(field);
                else setFeedback(field, true, '');
            } else {
                setFeedback(field, false, message);
            }
        }

        return matches;
    }

    function refreshDependentMatches(form, changedField, reveal) {
        matchFields(form).forEach(function (field) {
            if (field.dataset.matchField === changedField.name) {
                const shouldReveal = reveal
                    || field.dataset.touched === '1'
                    || field.dataset.serverError === 'true';
                validateMatchField(field, shouldReveal);
            }
        });
    }

    function validateField(field, reveal) {
        if (!field || !field.willValidate) return true;

        let matchReady = true;

        if (field.dataset.matchField) {
            validateMatchField(field, false);
            const target = fieldByName(field.form, field.dataset.matchField);
            matchReady = !!target && hasMeaningfulValue(field) && hasMeaningfulValue(target);
        }

        const valid = field.validity.valid;

        if (reveal) {
            if (!valid) {
                setFeedback(field, false, messageFor(field));
            } else if (
                hasMeaningfulValue(field)
                && matchReady
                && hasClientConstraints(field)
                && field.dataset.noValidState !== 'true'
            ) {
                setFeedback(field, true, '');
            } else {
                clearFeedback(field);
            }
        }

        return valid;
    }

    function notifyInvalidForm() {
        if (typeof window.showMessage === 'function') {
            window.showMessage('error', 'Please correct the highlighted fields.', window.uiDriver || 'toastr');
        }
    }

    function validateForm(form) {
        if (!(form instanceof HTMLFormElement)) return true;

        form.dataset.validationAttempted = '1';
        form.classList.add('was-validated');

        const fields = Array.from(form.elements).filter(function (field) {
            return field
                && field.matches
                && field.matches(fieldSelector)
                && field.willValidate;
        });

        matchFields(form).forEach(function (field) {
            validateMatchField(field, true);
        });

        let firstInvalid = null;
        fields.forEach(function (field) {
            if (!validateField(field, true) && !firstInvalid) firstInvalid = field;
        });

        if (!firstInvalid) return true;

        firstInvalid.focus();
        notifyInvalidForm();
        return false;
    }

    function shouldInitializeForm(form) {
        if (!(form instanceof HTMLFormElement)) return false;
        if (form.matches(optInSelector)) return true;

        return Array.from(form.elements).some(function (field) {
            if (!field || !field.matches || !field.matches(fieldSelector) || !field.willValidate) return false;

            return field.required
                || field.hasAttribute('min')
                || field.hasAttribute('max')
                || field.hasAttribute('step')
                || field.hasAttribute('minlength')
                || field.hasAttribute('maxlength')
                || field.hasAttribute('pattern')
                || field.dataset.serverError === 'true'
                || field.getAttribute('aria-invalid') === 'true';
        });
    }

    function initializeForm(form) {
        if (form.dataset.pixelfixValidationReady === '1') return;

        form.dataset.pixelfixValidationReady = '1';
        form.setAttribute('novalidate', '');

        form.addEventListener('submit', function (event) {
            if (!validateForm(form)) {
                event.preventDefault();
                event.stopPropagation();
            }
        });
    }

    function initializeWithin(scope) {
        const root = scope || document;

        if (root instanceof HTMLFormElement && shouldInitializeForm(root)) {
            initializeForm(root);
        }

        if (root.querySelectorAll) {
            root.querySelectorAll('form').forEach(function (form) {
                if (shouldInitializeForm(form)) initializeForm(form);
            });
        }
    }

    function handleFieldEdit(event) {
        const field = event.target;
        if (!field || !field.matches || !field.matches(fieldSelector) || !field.form) return;

        const form = field.form;
        if (form.dataset.pixelfixValidationReady !== '1') return;

        const hadServerOrClientError = field.dataset.serverError === 'true'
            || field.classList.contains('is-invalid')
            || field.getAttribute('aria-invalid') === 'true';

        field.dataset.touched = '1';
        clearFeedback(field);

        const reveal = form.dataset.validationAttempted === '1'
            || hadServerOrClientError
            || field.dataset.touched === '1';

        validateField(field, reveal);
        refreshDependentMatches(form, field, reveal);
    }

    initializeWithin(document);

    document.addEventListener('input', handleFieldEdit);
    document.addEventListener('change', handleFieldEdit);

    // Password visibility remains part of the existing authentication asset.
    document.addEventListener('click', function (event) {
        const button = event.target.closest('[data-pw-toggle]');
        if (!button) return;

        const input = document.getElementById(button.getAttribute('aria-controls'));
        if (!input) return;

        const showing = input.type === 'password';
        input.type = showing ? 'text' : 'password';
        button.setAttribute('aria-pressed', String(showing));
        button.setAttribute('aria-label', showing ? 'Hide password' : 'Show password');
    });

    window.validatePixelFixForm = validateForm;
})();
