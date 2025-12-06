/**
 * @description Flow Button Bar - A configurable button bar component for Salesforce Flows
 * @author Original: David Fromstein (UnofficialSF) | Improved: Adam Anzuoni
 * @version 2.0.0
 *
 * This component provides customizable navigation and selection buttons for Flow screens.
 * Supports horizontal/vertical layouts, multiple button variants, icons, and two modes:
 * - Navigation Mode: Buttons trigger Flow navigation (Next, Previous, Finish)
 * - Selection Mode: Buttons act as toggles, returning selected values without navigation
 */
import { LightningElement, api, track } from 'lwc';
import { FlowNavigationNextEvent, FlowNavigationBackEvent, FlowNavigationFinishEvent } from 'lightning/flowSupport';
import { FlowAttributeChangeEvent } from 'lightning/flowSupport';

// Constants for button configuration
const ALIGNMENT_CLASSES = {
    left: 'slds-float_left',
    center: 'slds-align_absolute-center',
    right: 'slds-float_right'
};

const DEFAULT_ALIGNMENT = 'right';
const DEFAULT_ORIENTATION = 'horizontal';
const MAX_BUTTONS = 10;

// Navigation action keywords
const NAV_ACTIONS = {
    NEXT: 'next',
    PREVIOUS: 'previous',
    BACK: 'back',
    FINISH: 'finish'
};

// Button variant options
const VARIANTS = {
    BASE: { label: 'Base', value: 'base' },
    NEUTRAL: { label: 'Neutral', value: 'neutral' },
    BRAND: { label: 'Brand (Blue)', value: 'brand' },
    BRAND_OUTLINE: { label: 'Brand Outline', value: 'brand-outline' },
    DESTRUCTIVE: { label: 'Destructive (Red)', value: 'destructive' },
    DESTRUCTIVE_TEXT: { label: 'Destructive Text', value: 'destructive-text' },
    SUCCESS: { label: 'Success (Green)', value: 'success' }
};

export default class FlowButtonBar extends LightningElement {
    // ============================================
    // Public API Properties
    // ============================================

    @api alignment = DEFAULT_ALIGNMENT;
    @api orientation = DEFAULT_ORIENTATION;
    @api groupAsToggle = false;
    @api lineAbove = false;
    @api lineBelow = false;
    @api doNotTransitionOnClick = false;
    @api previewMode = false;
    @api availableActions = [];

    // ============================================
    // Tracked Properties
    // ============================================

    @track _buttons = [];
    @track _selectedValue = '';

    // ============================================
    // Getters and Setters
    // ============================================

    /**
     * @description Gets the configured buttons array
     */
    @api
    get buttons() {
        return this._buttons;
    }

    /**
     * @description Sets buttons from either JSON string or array
     * @param {string|Array} value - Button configuration
     */
    set buttons(value) {
        if (!value) {
            this._buttons = [];
            return;
        }

        try {
            // Handle JSON string input from Flow
            if (typeof value === 'string') {
                this._buttons = this.parseButtonsJson(value);
            } else if (Array.isArray(value)) {
                this._buttons = this.normalizeButtons(value);
            } else {
                console.warn('FlowButtonBar: Invalid buttons format', value);
                this._buttons = [];
            }
        } catch (error) {
            console.error('FlowButtonBar: Error parsing buttons', error);
            this._buttons = [];
        }
    }

    /**
     * @description Gets the currently selected button value
     */
    @api
    get selectedValue() {
        return this._selectedValue;
    }

    /**
     * @description Sets the selected value and updates button states
     * @param {string} value - The value to select
     */
    set selectedValue(value) {
        this._selectedValue = value || '';
        this.updateButtonSelection();
    }

    /**
     * @description Returns true if orientation is vertical
     */
    get isVertical() {
        return this.orientation?.toLowerCase() === 'vertical';
    }

    /**
     * @description Returns true if orientation is horizontal
     */
    get isHorizontal() {
        return !this.isVertical;
    }

    /**
     * @description Gets the CSS class for button alignment
     */
    get alignmentClass() {
        const alignKey = this.alignment?.toLowerCase() || DEFAULT_ALIGNMENT;
        return ALIGNMENT_CLASSES[alignKey] || ALIGNMENT_CLASSES[DEFAULT_ALIGNMENT];
    }

    /**
     * @description Gets class for non-toggle button container
     */
    get notToggleClass() {
        return this.groupAsToggle ? '' : 'notToggle';
    }

    /**
     * @description Checks if buttons array has items
     */
    get hasButtons() {
        return this._buttons && this._buttons.length > 0;
    }

    // ============================================
    // Private Methods
    // ============================================

    /**
     * @description Parses JSON string into buttons array
     * @param {string} jsonString - JSON representation of buttons
     * @returns {Array} Normalized buttons array
     */
    parseButtonsJson(jsonString) {
        const parsed = JSON.parse(jsonString);
        const buttonsArray = Array.isArray(parsed) ? parsed : [parsed];
        return this.normalizeButtons(buttonsArray);
    }

    /**
     * @description Normalizes button objects to ensure consistent structure
     * @param {Array} buttons - Raw buttons array
     * @returns {Array} Normalized buttons array
     */
    normalizeButtons(buttons) {
        return buttons.slice(0, MAX_BUTTONS).map((button, index) => ({
            label: button.label || `Button ${index + 1}`,
            value: button.value || button.label || `button_${index + 1}`,
            variant: this.normalizeVariant(button.variant),
            iconName: button.iconName || '',
            iconPosition: button.iconPosition || 'left',
            descriptionText: button.descriptionText || '',
            isSelected: false
        }));
    }

    /**
     * @description Normalizes variant to object format
     * @param {string|Object} variant - Variant value or object
     * @returns {Object} Normalized variant object
     */
    normalizeVariant(variant) {
        if (!variant) {
            return VARIANTS.NEUTRAL;
        }

        if (typeof variant === 'object' && variant.value) {
            return variant;
        }

        // Find matching variant or default to neutral
        const variantValue = String(variant).toLowerCase();
        const found = Object.values(VARIANTS).find(v =>
            v.value.toLowerCase() === variantValue ||
            v.label.toLowerCase() === variantValue
        );

        return found || VARIANTS.NEUTRAL;
    }

    /**
     * @description Updates button selection states based on selectedValue
     */
    updateButtonSelection() {
        if (!this.doNotTransitionOnClick) return;

        this._buttons = this._buttons.map(button => ({
            ...button,
            isSelected: button.value === this._selectedValue,
            variant: button.value === this._selectedValue
                ? VARIANTS.BRAND
                : VARIANTS.NEUTRAL
        }));
    }

    /**
     * @description Checks if action is available in the flow
     * @param {string} action - Action name to check
     * @returns {boolean} True if action is available
     */
    isActionAvailable(action) {
        return this.availableActions?.includes(action);
    }

    /**
     * @description Dispatches flow attribute change event
     * @param {string} attributeName - Name of the attribute
     * @param {*} value - New value
     */
    dispatchAttributeChange(attributeName, value) {
        const event = new FlowAttributeChangeEvent(attributeName, value);
        this.dispatchEvent(event);
    }

    // ============================================
    // Event Handlers
    // ============================================

    /**
     * @description Handles button click events
     * @param {Event} event - Click event from button
     */
    handleButtonClick(event) {
        const clickedValue = event.target.dataset.value;
        const clickedLabel = event.target.label;

        // Update selected value
        this._selectedValue = clickedValue;
        this.dispatchAttributeChange('selectedValue', clickedValue);

        // In selection mode, just update selection without navigation
        if (this.doNotTransitionOnClick || this.previewMode) {
            this.updateButtonSelection();

            // Dispatch custom event for parent components
            this.dispatchEvent(new CustomEvent('buttonselect', {
                detail: {
                    value: clickedValue,
                    label: clickedLabel
                }
            }));
            return;
        }

        // Handle navigation based on button value/label
        this.handleNavigation(clickedValue, clickedLabel);
    }

    /**
     * @description Handles flow navigation based on clicked button
     * @param {string} value - Button value
     * @param {string} label - Button label
     */
    handleNavigation(value, label) {
        const normalizedValue = (value || '').toLowerCase();
        const normalizedLabel = (label || '').toLowerCase();

        // Check for Previous/Back navigation
        if (normalizedValue === NAV_ACTIONS.PREVIOUS ||
            normalizedValue === NAV_ACTIONS.BACK ||
            normalizedLabel === NAV_ACTIONS.PREVIOUS ||
            normalizedLabel === NAV_ACTIONS.BACK) {

            if (this.isActionAvailable('BACK')) {
                this.dispatchEvent(new FlowNavigationBackEvent());
            }
            return;
        }

        // Check for Finish navigation
        if (normalizedValue === NAV_ACTIONS.FINISH ||
            normalizedLabel === NAV_ACTIONS.FINISH) {

            if (this.isActionAvailable('FINISH')) {
                this.dispatchEvent(new FlowNavigationFinishEvent());
            } else if (this.isActionAvailable('NEXT')) {
                // Fall back to Next if Finish not available
                this.dispatchEvent(new FlowNavigationNextEvent());
            }
            return;
        }

        // Default: Navigate Next
        if (this.isActionAvailable('NEXT')) {
            this.dispatchEvent(new FlowNavigationNextEvent());
        } else if (this.isActionAvailable('FINISH')) {
            this.dispatchEvent(new FlowNavigationFinishEvent());
        }
    }
}
