/**
 * @description Toggle Input - A button group toggle component
 * Used for selection between multiple options displayed as buttons
 * @author Original: David Fromstein (UnofficialSF) | Improved: Adam Anzuoni
 * @version 2.0.0
 */
import { LightningElement, api, track } from 'lwc';

// Button variant constants
const VARIANTS = {
    SELECTED: 'brand',
    UNSELECTED: 'neutral'
};

export default class ToggleInput extends LightningElement {
    // ============================================
    // Public API Properties
    // ============================================

    @api label = '';
    @api helpText = '';
    @api required = false;
    @api multiselect = false;
    @api errorMessage = '';

    // ============================================
    // Tracked State
    // ============================================

    @track _options = [];
    @track _values = [];
    @track _initialized = false;

    // ============================================
    // Getters and Setters
    // ============================================

    /**
     * @description Gets the options array with current variant states
     */
    @api
    get options() {
        return this._options.map(option => ({
            ...option,
            variant: this._values.includes(option.value) ? VARIANTS.SELECTED : VARIANTS.UNSELECTED
        }));
    }

    /**
     * @description Sets the options array
     * @param {Array} value - Array of option objects with label and value
     */
    set options(value) {
        if (!value || !Array.isArray(value)) {
            this._options = [];
            return;
        }

        this._options = value.map(option => ({
            label: option.label || '',
            value: option.value !== undefined ? option.value : option.label
        }));
    }

    /**
     * @description Gets the selected values array (for multiselect)
     */
    @api
    get values() {
        return [...this._values];
    }

    /**
     * @description Sets selected values (for multiselect mode)
     * @param {Array} value - Array of selected values
     */
    set values(value) {
        if (!value) {
            this._values = [];
            return;
        }

        this._values = Array.isArray(value) ? [...value] : [value];
    }

    /**
     * @description Gets the selected value (single select mode)
     */
    @api
    get value() {
        return this._values.length > 0 ? this._values[0] : null;
    }

    /**
     * @description Sets the selected value (single select mode)
     * @param {*} value - The value to select
     */
    set value(value) {
        if (value === null || value === undefined) {
            this._values = [];
        } else {
            this._values = [value];
        }
    }

    /**
     * @description Checks if the toggle has any selection
     */
    get hasSelection() {
        return this._values.length > 0;
    }

    /**
     * @description Checks if help text should be displayed
     */
    get showHelpText() {
        return !!this.helpText;
    }

    /**
     * @description Checks if error message should be displayed
     */
    get showError() {
        return !!this.errorMessage;
    }

    // ============================================
    // Lifecycle Hooks
    // ============================================

    renderedCallback() {
        if (!this._initialized) {
            this._initialized = true;
            this.updateButtonVariants();
        }
    }

    // ============================================
    // Event Handlers
    // ============================================

    /**
     * @description Handles button click for toggle selection
     * @param {Event} event - Click event
     */
    handleToggleClick(event) {
        const clickedValue = event.target.value;

        if (this.multiselect) {
            // Toggle value in array
            if (this._values.includes(clickedValue)) {
                // Don't allow deselecting if required and it's the last selection
                if (this.required && this._values.length === 1) {
                    return;
                }
                this._values = this._values.filter(v => v !== clickedValue);
            } else {
                this._values = [...this._values, clickedValue];
            }
        } else {
            // Single select - always set to clicked value
            // Unless clicking already selected value and not required
            if (this._values.includes(clickedValue) && !this.required) {
                this._values = [];
            } else {
                this._values = [clickedValue];
            }
        }

        this.updateButtonVariants();
        this.dispatchToggleChange();
    }

    // ============================================
    // Private Methods
    // ============================================

    /**
     * @description Updates button variants based on selection state
     */
    updateButtonVariants() {
        const buttons = this.template.querySelectorAll('lightning-button');

        buttons.forEach(button => {
            const isSelected = this._values.includes(button.value);
            button.variant = isSelected ? VARIANTS.SELECTED : VARIANTS.UNSELECTED;
        });
    }

    /**
     * @description Dispatches custom event with current selection
     */
    dispatchToggleChange() {
        const detail = {
            name: this.label,
            value: this.multiselect ? this._values : this._values[0],
            values: this._values
        };

        this.dispatchEvent(new CustomEvent('togglechange', {
            detail,
            bubbles: true,
            composed: false
        }));
    }

    // ============================================
    // Public Methods
    // ============================================

    /**
     * @description Validates the component and returns validity
     * @returns {boolean} True if valid
     */
    @api
    checkValidity() {
        if (this.required && this._values.length === 0) {
            return false;
        }
        return true;
    }

    /**
     * @description Resets the component to no selection
     */
    @api
    reset() {
        this._values = [];
        this.updateButtonVariants();
    }
}
