# People Folder Structure

Store your training images here for the face recognition system.

## Recommended Organization:

```
people/
├── john/
│   ├── john_1.jpg
│   ├── john_2.jpg
│   └── john_3.jpg
├── mary/
│   ├── mary_front.jpg
│   ├── mary_side.jpg
│   └── mary_smile.jpg
└── alex/
    ├── alex_normal.jpg
    └── alex_glasses.jpg
```

## Image Guidelines:

### **File Formats Supported:**

- `.jpg` / `.jpeg` (recommended)
- `.png`
- `.bmp`

### **Image Quality Tips:**

- **Resolution**: At least 300x300 pixels
- **Face size**: Face should be at least 100x100 pixels
- **Lighting**: Good, even lighting on face
- **Clarity**: Sharp, not blurry images

### **Best Practices:**

1. **Multiple angles**: Front view, slight left/right turn
2. **Different expressions**: Neutral, smiling
3. **Various conditions**: With/without glasses if applicable
4. **Good lighting**: Avoid shadows on face
5. **Clear background**: Less cluttered backgrounds work better

### **File Naming:**

- Use descriptive names: `person_condition.jpg`
- Examples: `john_front.jpg`, `mary_smiling.jpg`, `alex_glasses.jpg`

## Usage:

When using `train_faces.py`, select option 2 and provide the full path to your image file.

Example: `c:\Users\KIIT\Desktop\Bio_Metric\people\john\john_1.jpg`
