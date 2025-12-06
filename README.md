# Flow Button Bar

A powerful, customizable button bar component for Salesforce Flow screens. Replace the standard Next/Previous buttons with custom navigation options, or create selection-style button groups for user choices.

## Features

- **Navigation Mode**: Custom buttons that trigger Flow navigation (Next, Previous, Finish)
- **Selection Mode**: Toggle-style buttons that return values without navigating
- **Horizontal & Vertical Layouts**: Flexible orientation options
- **Button Customization**: Labels, values, icons, colors (variants), and descriptions
- **Drag & Drop Reordering**: Easy button arrangement in Flow Builder
- **Live Preview**: See your button bar before deploying
- **Responsive Design**: Works on desktop and mobile

## Installation

### Option 1: Deploy via Salesforce CLI

```bash
# Clone the repository
git clone https://github.com/adamanz/flow-button-bar.git
cd flow-button-bar/flow-button-bar

# Authenticate with your org
sf org login web -a MyOrg

# Deploy to your org
sf project deploy start --target-org MyOrg
```

### Option 2: Deploy via Workbench

1. Download this repository as a ZIP
2. Go to [Workbench](https://workbench.developerforce.com)
3. Navigate to Migration → Deploy
4. Upload the ZIP file and deploy

### Option 3: Copy Components Manually

Copy the following folders to your Salesforce project's `force-app/main/default/lwc/` directory:
- `flowButtonBar`
- `flowButtonBarCPE`
- `toggleInput`

## Quick Start

### Adding to a Flow Screen

1. Open your Flow in **Flow Builder**
2. Add or edit a **Screen** element
3. In the component palette, find **Flow Button Bar**
4. Drag it onto your screen
5. Configure your buttons using the property editor

### Basic Example

```
┌────────────────────────────────────────────┐
│         Your Flow Screen Content           │
│                                            │
│                                            │
├────────────────────────────────────────────┤
│              [Cancel]  [Save & Continue]   │
└────────────────────────────────────────────┘
```

## Configuration Options

### Button Properties

| Property | Description | Example |
|----------|-------------|---------|
| **Label** | Text displayed on the button | "Continue" |
| **Value** | Value returned to the flow | "continue" |
| **Variant** | Button color/style | "brand" (blue) |
| **Icon** | Lightning icon name | "utility:check" |
| **Icon Position** | Left or right of label | "left" |
| **Description** | Text shown in vertical layout | "Click to proceed" |

### Button Variants (Colors)

| Variant | Appearance | Use Case |
|---------|------------|----------|
| `neutral` | Gray (default) | Secondary actions |
| `brand` | Blue | Primary/recommended action |
| `brand-outline` | Blue outline | Alternative primary |
| `destructive` | Red | Delete/dangerous actions |
| `destructive-text` | Red text | Soft warning |
| `success` | Green | Positive/confirming actions |

### Button Bar Settings

| Setting | Options | Default | Description |
|---------|---------|---------|-------------|
| **Orientation** | horizontal, vertical | horizontal | Layout direction |
| **Alignment** | left, center, right | right | Button position |
| **Group as Button Group** | Yes, No | No | Connected button styling |
| **Selection Mode** | Yes, No | No | Disables auto-navigation |
| **Show Lines** | None, Above, Below, Both | None | Separator lines |

## Usage Modes

### Navigation Mode (Default)

Clicking a button automatically navigates the Flow:

| Button Label/Value | Action |
|-------------------|--------|
| `Previous` or `Back` | Go to previous screen |
| `Finish` | Complete the flow |
| Any other value | Go to next screen |

**Example Flow Structure:**
```
[Screen 1: Select Option]
        ↓
    Decision
   /    |    \
Edit  Delete  Cancel
  ↓      ↓       ↓
```

After the screen, use a **Decision** element to route based on `selectedValue`:
- If `selectedValue = "edit"` → Edit path
- If `selectedValue = "delete"` → Delete path
- If `selectedValue = "cancel"` → End flow

### Selection Mode

When **Selection Mode** is enabled:
- Clicking highlights the button (no navigation)
- User must use standard Flow buttons to proceed
- `selectedValue` contains the current selection

Use for:
- Multi-step forms
- Option selection before submission
- Toggle-style choices

## Vertical Layout Example

Perfect for complex choices with descriptions:

```
┌─────────────────────────────────────────────────────┐
│ Choose your support plan to continue with setup    │ [ Basic ]
├─────────────────────────────────────────────────────┤
│ Get priority support with 24/7 availability        │ [ Premium ]
├─────────────────────────────────────────────────────┤
│ Full white-glove service with dedicated manager    │ [ Enterprise ]
└─────────────────────────────────────────────────────┘
```

## Using Icons

Add any [Lightning Design System icon](https://www.lightningdesignsystem.com/icons/):

**Common Icons:**
- `utility:check` - Checkmark ✓
- `utility:close` - Close ✗
- `utility:edit` - Edit pencil
- `utility:delete` - Delete trash
- `utility:save` - Save disk
- `utility:refresh` - Refresh
- `action:approval` - Approval stamp
- `action:new_task` - New task

## JSON Configuration (Advanced)

For programmatic configuration or Apex-driven buttons:

```json
[
  {
    "label": "Approve",
    "value": "approve",
    "variant": "success",
    "iconName": "utility:check",
    "iconPosition": "left"
  },
  {
    "label": "Reject",
    "value": "reject",
    "variant": "destructive",
    "iconName": "utility:close",
    "iconPosition": "left"
  },
  {
    "label": "Request Info",
    "value": "request_info",
    "variant": "neutral"
  }
]
```

## Best Practices

### Do's ✅

- Use clear, action-oriented labels: "Save & Continue", "Submit Application"
- Limit to 2-4 buttons per bar
- Use color meaningfully (blue=primary, green=positive, red=warning)
- Test on mobile devices
- Always handle the `selectedValue` output in your flow

### Don'ts ❌

- Avoid generic labels: "Button 1", "Click Here", "OK"
- Don't use more than 10 buttons
- Don't mix navigation and selection purposes
- Don't forget to add decision logic after the screen

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Buttons not appearing | Ensure buttons are configured with labels and values |
| Navigation not working | Check Selection Mode is OFF; verify button values |
| Styles not applying | Variants are disabled in Selection Mode |
| CPE not loading | Refresh Flow Builder; check browser console |

## Component Files

```
force-app/main/default/lwc/
├── flowButtonBar/           # Main button bar component
├── flowButtonBarCPE/        # Configuration editor for Flow Builder
└── toggleInput/             # Supporting toggle component
```

## API Reference

### Input Properties

| Name | Type | Default | Description |
|------|------|---------|-------------|
| `buttons` | String (JSON) | `[]` | Button configuration |
| `alignment` | String | `"right"` | left, center, right |
| `orientation` | String | `"horizontal"` | horizontal, vertical |
| `groupAsToggle` | Boolean | `false` | Connected button group |
| `doNotTransitionOnClick` | Boolean | `false` | Selection mode |
| `lineAbove` | Boolean | `false` | Separator above |
| `lineBelow` | Boolean | `false` | Separator below |

### Output Properties

| Name | Type | Description |
|------|------|-------------|
| `selectedValue` | String | Value of clicked button |

## Credits

- **Original Component**: David Fromstein ([UnofficialSF](https://unofficialsf.com/flow-button-bar-new-and-improved/))
- **Improved Version**: Adam Anzuoni

## License

MIT License - Feel free to use, modify, and distribute.

## Links

- [Original UnofficialSF Documentation](https://unofficialsf.com/flow-button-bar-new-and-improved/)
- [Lightning Design System Icons](https://www.lightningdesignsystem.com/icons/)
- [Salesforce Flow Documentation](https://help.salesforce.com/s/articleView?id=sf.flow.htm)
