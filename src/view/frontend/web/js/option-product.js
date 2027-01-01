/**
 * Selects the product of a custom option: a simple product with a checkbox, and a variant of a configurable product
 * with its swatches or drop-downs. The ID of the product is the value of the option, "0" if none is selected.
 *
 * @author      Andreas Knollmann
 * @copyright   Copyright (c) 2014-2026 Softwareentwicklung Andreas Knollmann
 * @license     http://www.opensource.org/licenses/mit-license.php MIT
 */
(function () {
    'use strict';

    /**
     * The data of the configurable product of an option.
     *
     * @typedef {Object} ProductConfig
     * @property {Object} attributes
     * @property {Object} optionAttributeMappings
     * @property {Object} optionAttributePreselects
     */

    const COLOR = 1,
        IMAGE = 2;

    /**
     * Tells Hyvä whether the price of a product applies.
     *
     * @param {String} customOptionId
     * @param {Boolean} active
     */
    function sendActive(customOptionId, active) {
        window.dispatchEvent(new CustomEvent('update-custom-option-active', {detail: {customOptionId, active}}));
    }

    /**
     * Writes the selected product into the field of the option, and tells Hyvä whether the price of the option applies.
     *
     * @param {HTMLInputElement} checkbox
     * @param {HTMLInputElement} field
     */
    function updateField(checkbox, field) {
        const value = checkbox.checked ? checkbox.value : '0',
            [optionId] = checkbox.dataset.optionId.split('_');

        sendActive(checkbox.dataset.optionId, false);

        // the prices of Hyvä have the ID of the option and the one of its value, which is the product
        if (checkbox.checked) {
            checkbox.dataset.optionId = optionId + '_' + value;
            sendActive(checkbox.dataset.optionId, true);
        }

        if (field.value !== value) {
            field.value = value;
            field.dispatchEvent(new Event('change', {bubbles: true}));
        }
    }

    /**
     * Adds the look of a swatch to a button.
     *
     * @param {HTMLButtonElement} button
     * @param {Object} swatch
     * @param {String} label
     */
    function addSwatch(button, swatch, label) {
        const type = Number(swatch.type);

        button.title = label;

        if (type === COLOR) {
            button.classList.add('option-product-visual');
            button.style.backgroundColor = swatch.value;
            button.setAttribute('aria-label', label);
        } else if (type === IMAGE) {
            button.classList.add('option-product-visual');
            button.style.backgroundImage = 'url("' + encodeURI(swatch.value) + '")';
            button.setAttribute('aria-label', label);
        } else {
            button.textContent = swatch.value || label;
        }
    }

    /**
     * Returns the data of the configurable product of an option.
     *
     * @param {HTMLElement} container
     *
     * @return {ProductConfig}
     */
    function getConfig(container) {
        return JSON.parse(container.dataset.optionProduct);
    }

    /**
     * The attributes of the configurable product of an option.
     *
     * @param {HTMLElement} container
     * @param {HTMLInputElement} checkbox
     */
    function addAttributes(container, checkbox) {
        const config = getConfig(container),
            swatches = JSON.parse(container.dataset.swatches),
            attributes = Object.values(config.attributes || {}).sort((a, b) => a.position - b.position),
            controls = {};
        let selected = {};

        /**
         * Returns the IDs of the variants with the selected values.
         *
         * @param {Object} values the IDs of the values by attribute ID
         *
         * @return {String[]}
         */
        function getProductIds(values) {
            return attributes.filter(({id}) => values[id]).map(
                ({id, options}) => options.find((option) => option.id === values[id]).products.map(String)
            ).reduce((ids, products) => ids ? ids.filter((id) => products.includes(id)) : products, null) || [];
        }

        /**
         * Checks whether a value is available together with the selected values of the other attributes.
         *
         * @param {String} attributeId
         * @param {String} valueId
         *
         * @return {Boolean}
         */
        function isAvailable(attributeId, valueId) {
            return getProductIds(Object.assign({}, selected, {[attributeId]: valueId})).length > 0;
        }

        /**
         * Shows the selection, and writes the variant into the field of the option.
         */
        function update() {
            const isComplete = attributes.length > 0 && attributes.every((attribute) => selected[attribute.id]),
                [productId] = isComplete ? getProductIds(selected) : [];

            attributes.forEach(function ({id}) {
                const control = controls[id];

                if (control.select) {
                    control.select.value = selected[id] || '';
                }

                control.values.forEach(function (element, valueId) {
                    element.disabled = !isAvailable(id, valueId);

                    if (!control.select) {
                        element.setAttribute('aria-pressed', String(selected[id] === valueId));
                    }
                });
            });

            if (checkbox.checked !== Boolean(productId) || checkbox.checked && checkbox.value !== productId) {
                checkbox.value = productId || '';
                checkbox.checked = Boolean(productId);
                checkbox.dispatchEvent(new Event('change', {bubbles: true}));
            }
        }

        /**
         * Selects a value, and deselects the other attributes if it is not available together with them.
         *
         * @param {String} attributeId
         * @param {String} valueId
         */
        function select(attributeId, valueId) {
            const attribute = attributes.find(({id}) => String(id) === String(attributeId)),
                option = attribute ? attribute.options.find(({id}) => String(id) === String(valueId)) : null;

            if (option && option.products.length) {
                selected = isAvailable(attribute.id, option.id) ? selected : {};
                selected[attribute.id] = option.id;
            }
        }

        /**
         * Creates the control of an attribute.
         *
         * @param {Object} attribute
         */
        function addAttribute(attribute) {
            const row = document.createElement('div'),
                title = document.createElement('span'),
                isSwatch = Boolean(swatches[attribute.id]),
                values = document.createElement(isSwatch ? 'div' : 'select'),
                control = {select: isSwatch ? null : values, values: new Map()};

            controls[attribute.id] = control;
            row.className = 'option-product-attribute';
            title.className = 'option-product-attribute-title';
            title.textContent = attribute.label;
            values.className = isSwatch ? 'option-product-values' : 'form-select';
            values.setAttribute('aria-label', attribute.label);

            if (isSwatch) {
                values.setAttribute('role', 'group');
            } else {
                values.append(document.createElement('option'));
                values.addEventListener('change', function () {
                    selected[attribute.id] = values.value;
                    update();
                });
            }

            attribute.options.forEach(function (option) {
                const element = document.createElement(isSwatch ? 'button' : 'option');

                if (isSwatch) {
                    element.type = 'button';
                    element.className = 'option-product-swatch';
                    addSwatch(element, swatches[attribute.id][option.id] || {}, option.label);
                    element.addEventListener('click', function () {
                        selected[attribute.id] = selected[attribute.id] === option.id ? '' : option.id;
                        update();
                    });
                } else {
                    element.value = option.id;
                    element.textContent = option.label;
                }

                control.values.set(option.id, element);
                values.append(element);
            });
            row.append(title, values);
            container.append(row);
        }

        attributes.forEach(addAttribute);

        // 0 preselects the first value of the attribute
        Object.entries(config.optionAttributePreselects || {}).forEach(function ([attributeId, valueId]) {
            const attribute = attributes.find(({id}) => String(id) === attributeId);

            select(attributeId, Number(valueId) || !attribute ? valueId : attribute.options[0].id);
        });
        update();

        // another module can remove the value, for example if the option does not fit the selected product
        checkbox.addEventListener('change', function () {
            if (!checkbox.checked && attributes.length && attributes.every(({id}) => selected[id])) {
                selected = {};
                update();
            }
        });

        // a value of the main product can select values of this product
        window.addEventListener('configurable-selection-changed', function ({detail}) {
            const mapping = ((config.optionAttributeMappings || {})[detail.optionId] || {})[detail.value] || {};

            for (const [attributeId, valueIds] of Object.entries(mapping)) {
                valueIds.forEach((valueId) => select(attributeId, valueId));
            }

            if (Object.keys(mapping).length) {
                update();
            }
        });
    }

    document.querySelectorAll('[data-option-product-field]').forEach(function (checkbox) {
        const field = document.getElementById(checkbox.dataset.optionProductField),
            container = checkbox.parentElement.querySelector('[data-option-product]');

        checkbox.addEventListener('change', () => updateField(checkbox, field));

        if (container) {
            addAttributes(container, checkbox);
        }
    });
}());
