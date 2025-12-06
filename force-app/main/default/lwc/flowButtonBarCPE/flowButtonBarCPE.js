/**
 * @description Flow Button Bar - Custom Property Editor
 * Provides a user-friendly configuration interface for the Flow Button Bar component
 * @author Original: David Fromstein (UnofficialSF) | Improved: Adam Anzuoni
 * @version 2.0.0
 */
import { LightningElement, api, track } from 'lwc';

// Configuration Constants
const MAX_BUTTONS = 10;

const ORIENTATION_OPTIONS = [
    { label: 'Horizontal', value: 'horizontal' },
    { label: 'Vertical', value: 'vertical' }
];

const ALIGNMENT_OPTIONS = [
    { label: 'Left', value: 'left' },
    { label: 'Center', value: 'center' },
    { label: 'Right', value: 'right' }
];

const SHOW_LINES_OPTIONS = [
    { label: 'None', value: 'none' },
    { label: 'Above', value: 'above' },
    { label: 'Below', value: 'below' },
    { label: 'Both', value: 'both' }
];

const YES_NO_OPTIONS = [
    { label: 'No', value: false },
    { label: 'Yes', value: true }
];

const VARIANT_OPTIONS = [
    { label: 'Neutral', value: 'neutral' },
    { label: 'Brand (Blue)', value: 'brand' },
    { label: 'Brand Outline', value: 'brand-outline' },
    { label: 'Destructive (Red)', value: 'destructive' },
    { label: 'Destructive Text', value: 'destructive-text' },
    { label: 'Success (Green)', value: 'success' }
];

const ICON_POSITION_OPTIONS = [
    { label: 'Left', value: 'left' },
    { label: 'Right', value: 'right' }
];

const DEFAULT_BUTTON = {
    label: 'New Button',
    value: 'new_button',
    variant: { label: 'Neutral', value: 'neutral' },
    iconName: '',
    iconPosition: 'left',
    descriptionText: ''
};

export default class FlowButtonBarCPE extends LightningElement {
    // ============================================
    // Public API Properties (Flow Builder inputs)
    // ============================================

    @api builderContext;
    @api automaticOutputVariables;

    // ============================================
    // Tracked State
    // ============================================

    @track buttons = [];
    @track inputValues = {
        orientation: { label: 'Orientation', value: 'horizontal' },
        alignment: { label: 'Alignment', value: 'right' },
        showLines: { label: 'Show Lines', value: 'none' },
        groupAsToggle: { label: 'Group as Button Group', value: false },
        doNotTransitionOnClick: { label: 'Selection Mode', value: false }
    };

    @track showModal = false;
    @track showPreviewModal = false;
    @track selectedButton = null;
    @track selectedButtonIndex = -1;
    @track modalIsNewButton = false;
    @track displayVariants = false;
    @track openAccordionSections = ['buttons', 'settings'];

    // Drag and drop state
    @track draggedIndex = null;

    // ============================================
    // Getters
    // ============================================

    get orientationOptions() {
        return ORIENTATION_OPTIONS;
    }

    get alignmentOptions() {
        return ALIGNMENT_OPTIONS;
    }

    get showLinesOptions() {
        return SHOW_LINES_OPTIONS;
    }

    get clickActionOptions() {
        return YES_NO_OPTIONS;
    }

    get variantOptions() {
        return VARIANT_OPTIONS;
    }

    get positionOptions() {
        return ICON_POSITION_OPTIONS;
    }

    get isVertical() {
        return this.inputValues.orientation.value === 'vertical';
    }

    get isHorizontal() {
        return !this.isVertical;
    }

    get newButtonDisabled() {
        return this.buttons.length >= MAX_BUTTONS;
    }

    get modalTitle() {
        return this.modalIsNewButton ? 'Add Button' : 'Edit Button';
    }

    get isEditingExistingButton() {
        return !this.modalIsNewButton;
    }

    // ============================================
    // Lifecycle Hooks
    // ============================================

    connectedCallback() {
        this.initializeDefaults();
    }

    // ============================================
    // Input Property Handlers (from Flow Builder)
    // ============================================

    @api
    get inputVariables() {
        return this._inputVariables;
    }

    set inputVariables(value) {
        this._inputVariables = value;
        this.initializeFromInputVariables(value);
    }

    // ============================================
    // Private Methods
    // ============================================

    initializeDefaults() {
        // Set default values if not already set
        if (!this.buttons || this.buttons.length === 0) {
            this.buttons = [];
        }
    }

    initializeFromInputVariables(variables) {
        if (!variables) return;

        variables.forEach(variable => {
            const { name, value } = variable;

            switch (name) {
                case 'buttons':
                    this.parseButtonsInput(value);
                    break;
                case 'orientation':
                    this.inputValues.orientation.value = value || 'horizontal';
                    break;
                case 'alignment':
                    this.inputValues.alignment.value = value || 'right';
                    break;
                case 'showLines':
                    this.inputValues.showLines.value = value || 'none';
                    break;
                case 'groupAsToggle':
                    this.inputValues.groupAsToggle.value = value === true || value === 'true';
                    break;
                case 'doNotTransitionOnClick':
                    this.inputValues.doNotTransitionOnClick.value = value === true || value === 'true';
                    break;
            }
        });
    }

    parseButtonsInput(value) {
        if (!value) {
            this.buttons = [];
            return;
        }

        try {
            const parsed = typeof value === 'string' ? JSON.parse(value) : value;
            this.buttons = Array.isArray(parsed) ? parsed.map(this.normalizeButton) : [];
        } catch (error) {
            console.error('Error parsing buttons:', error);
            this.buttons = [];
        }
    }

    normalizeButton(button, index) {
        return {
            label: button.label || `Button ${index + 1}`,
            value: button.value || button.label || `button_${index + 1}`,
            variant: typeof button.variant === 'object' ? button.variant : {
                label: VARIANT_OPTIONS.find(v => v.value === button.variant)?.label || 'Neutral',
                value: button.variant || 'neutral'
            },
            iconName: button.iconName || '',
            iconPosition: button.iconPosition || 'left',
            descriptionText: button.descriptionText || ''
        };
    }

    dispatchFlowValueChange(name, value) {
        const detail = {
            name,
            newValue: value,
            newValueDataType: typeof value === 'boolean' ? 'Boolean' : 'String'
        };

        this.dispatchEvent(new CustomEvent('configuration_editor_input_value_changed', {
            bubbles: true,
            cancelable: false,
            composed: true,
            detail
        }));
    }

    updateButtonsOutput() {
        const buttonsJson = JSON.stringify(this.buttons);
        this.dispatchFlowValueChange('buttons', buttonsJson);
    }

    generateUniqueValue(label) {
        const baseValue = label.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
        let value = baseValue;
        let counter = 1;

        while (this.buttons.some(b => b.value === value)) {
            value = `${baseValue}_${counter}`;
            counter++;
        }

        return value;
    }

    // ============================================
    // Event Handlers - Settings
    // ============================================

    handleToggleChange(event) {
        const { name, value } = event.detail;
        this.inputValues[name].value = value;
        this.dispatchFlowValueChange(name, value);
    }

    handleComboboxChange(event) {
        const { name, value } = event.target;
        this.inputValues[name].value = value;

        // Handle showLines mapping to lineAbove/lineBelow
        if (name === 'showLines') {
            this.dispatchFlowValueChange('lineAbove', value === 'above' || value === 'both');
            this.dispatchFlowValueChange('lineBelow', value === 'below' || value === 'both');
        }

        this.dispatchFlowValueChange(name, value);
    }

    // ============================================
    // Event Handlers - Button List
    // ============================================

    handleNewButtonClick() {
        if (this.newButtonDisabled) return;

        this.selectedButton = { ...DEFAULT_BUTTON };
        this.selectedButton.value = this.generateUniqueValue(this.selectedButton.label);
        this.selectedButtonIndex = -1;
        this.modalIsNewButton = true;
        this.showModal = true;
    }

    handleButtonOpenClick(event) {
        const index = parseInt(event.currentTarget.dataset.index, 10);
        this.selectedButton = { ...this.buttons[index] };
        this.selectedButtonIndex = index;
        this.modalIsNewButton = false;
        this.showModal = true;
    }

    handleButtonDeleteClick(event) {
        const index = parseInt(event.currentTarget.dataset.index, 10);
        this.buttons = this.buttons.filter((_, i) => i !== index);
        this.updateButtonsOutput();

        if (this.showModal) {
            this.showModal = false;
        }
    }

    // ============================================
    // Event Handlers - Modal
    // ============================================

    handleModalLabelChange(event) {
        this.selectedButton.label = event.target.value;
    }

    handleModalLabelBlur() {
        // Auto-generate value from label if value matches old auto-generated pattern
        if (this.modalIsNewButton || this.selectedButton.value.startsWith('button_') ||
            this.selectedButton.value.startsWith('new_button')) {
            this.selectedButton.value = this.generateUniqueValue(this.selectedButton.label);
        }
    }

    handleModalValueChange(event) {
        this.selectedButton.value = event.target.value;
    }

    handleModalDescriptionChange(event) {
        this.selectedButton.descriptionText = event.target.value;
    }

    handleStyleFocus() {
        this.displayVariants = true;
    }

    handleStyleBlur() {
        // Delay to allow click on dropdown
        setTimeout(() => {
            this.displayVariants = false;
        }, 200);
    }

    handleStyleSelect(event) {
        const variantValue = event.target.variant;
        const variantOption = VARIANT_OPTIONS.find(v => v.value === variantValue);

        this.selectedButton.variant = {
            label: variantOption?.label || 'Neutral',
            value: variantValue || 'neutral'
        };

        this.displayVariants = false;
    }

    handleSelectIcon(event) {
        this.selectedButton.iconName = event.detail.iconName || '';
    }

    handleIconPositionChange(event) {
        this.selectedButton.iconPosition = event.detail.value;
    }

    handleModalSaveClick() {
        // Validate required fields
        if (!this.selectedButton.label || !this.selectedButton.value) {
            // Show error - would need to add error handling UI
            return;
        }

        if (this.modalIsNewButton) {
            this.buttons = [...this.buttons, { ...this.selectedButton }];
        } else {
            this.buttons = this.buttons.map((button, index) =>
                index === this.selectedButtonIndex ? { ...this.selectedButton } : button
            );
        }

        this.updateButtonsOutput();
        this.showModal = false;
    }

    handleModalCancelClick() {
        this.showModal = false;
        this.selectedButton = null;
    }

    // ============================================
    // Event Handlers - Preview
    // ============================================

    handleShowPreviewClick() {
        this.showPreviewModal = true;
    }

    handlePreviewModalClose() {
        this.showPreviewModal = false;
    }

    // ============================================
    // Event Handlers - Drag and Drop
    // ============================================

    handleDragStart(event) {
        this.draggedIndex = parseInt(event.currentTarget.dataset.index, 10);
        event.dataTransfer.effectAllowed = 'move';
    }

    handleRowContainerDragOver(event) {
        event.preventDefault();
        event.currentTarget.classList.add('drag-over');
    }

    handleDropzoneDragOver(event) {
        event.preventDefault();
        event.currentTarget.classList.add('drop-active');
    }

    handleDragLeave(event) {
        event.currentTarget.classList.remove('drag-over', 'drop-active');
    }

    handleContainerDrop(event) {
        event.preventDefault();

        const dropzones = this.template.querySelectorAll('.dropzone, .buttonContainer');
        dropzones.forEach(zone => zone.classList.remove('drag-over', 'drop-active'));

        const dropIndex = parseInt(event.target.closest('.dropzone')?.dataset.index, 10);

        if (isNaN(dropIndex) || this.draggedIndex === null) return;

        // Reorder buttons
        const newButtons = [...this.buttons];
        const [draggedButton] = newButtons.splice(this.draggedIndex, 1);

        const insertIndex = dropIndex > this.draggedIndex ? dropIndex - 1 : dropIndex;
        newButtons.splice(insertIndex, 0, draggedButton);

        this.buttons = newButtons;
        this.draggedIndex = null;
        this.updateButtonsOutput();
    }
}
