# Z-Index Hierarchy Documentation

## Overview
This document outlines the z-index stacking order for all fixed/positioned elements in the application to ensure proper layering and prevent overlapping issues.

## Z-Index Stacking Order

### Current Hierarchy (from lowest to highest)

| Z-Index | Element | Purpose | Notes |
|---------|---------|---------|-------|
| 50 | `.status-bar` | Footer status bar | Lowest layer |
| 999 | `.breadcrumb-bar` | Navigation breadcrumb | Below sidebar |
| 1000 | `.sidebar` | Main navigation sidebar | Above breadcrumb |
| 1000 | `.topbar` | Header/top navigation | Same as sidebar |
| 1000 | `.yellow-accent-bar` | Yellow accent line | Same as sidebar |
| 1000 | `.sidebar-bottom-divider` | Yellow divider at sidebar bottom | Same as sidebar |
| 1001 | `.sidebar-ledger-section` | Ledger selection bracket | Highest layer |

## Problem Solved

### Before Fix
- Sidebar z-index: 99
- Breadcrumb z-index: 999
- **Issue**: Breadcrumb appeared above sidebar, blocking navigation items

### After Fix
- Sidebar z-index: 1000
- Breadcrumb z-index: 999
- **Solution**: Sidebar now appears above breadcrumb, fully visible and interactive

## Visual Representation

```
Layer 7 (Top):    .sidebar-ledger-section (z-index: 1001)
                  ↓
Layer 6:          .sidebar (z-index: 1000)
                  .topbar (z-index: 1000)
                  .yellow-accent-bar (z-index: 1000)
                  .sidebar-bottom-divider (z-index: 1000)
                  ↓
Layer 5:          .breadcrumb-bar (z-index: 999)
                  ↓
Layer 4:          Main content area
                  ↓
Layer 1 (Bottom): .status-bar (z-index: 50)
```

## Mobile Behavior

### On Mobile (≤768px)
- Sidebar overlays content with z-index: 1000
- Breadcrumb stays at z-index: 999
- Sidebar appears above breadcrumb when opened
- No visual conflicts

### On Desktop (>768px)
- Sidebar is fixed on left with z-index: 1000
- Breadcrumb is positioned to the right with z-index: 999
- Both elements visible without overlap
- Clean layout

## CSS Rules Applied

### Sidebar
```css
.sidebar {
  z-index: 1000;
  position: fixed;
  left: 0;
  top: 72px;
}
```

### Breadcrumb Bar
```css
.breadcrumb-bar {
  z-index: 999;
  position: fixed;
  top: 78px;
  left: 260px;
}
```

### Sidebar Ledger Section
```css
.sidebar-ledger-section {
  z-index: 1001;
  position: fixed;
  left: 260px;
  top: 250px;
}
```

### Sidebar Bottom Divider
```css
.sidebar-bottom-divider {
  z-index: 1000;
  position: fixed;
  bottom: 58px;
  left: 0;
}
```

## Testing Checklist

### Mobile Testing (≤768px)
- [ ] Click hamburger menu to open sidebar
- [ ] Sidebar appears above breadcrumb
- [ ] Breadcrumb is not visible behind sidebar
- [ ] Navigation items are fully clickable
- [ ] No visual overlap or distortion
- [ ] Sidebar closes smoothly when nav item clicked

### Desktop Testing (>768px)
- [ ] Sidebar is visible on left side
- [ ] Breadcrumb is visible on right side
- [ ] No overlap between elements
- [ ] Both elements are fully interactive
- [ ] Layout is clean and organized

### Responsive Testing
- [ ] Resize from mobile to desktop → no z-index issues
- [ ] Resize from desktop to mobile → sidebar layers correctly
- [ ] Smooth transitions between breakpoints

## Browser Compatibility
- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile browsers: ✅ Full support

## Related Files

**File**: `frontend/src/styles/Layout.css`

**Sidebar z-index**: Line ~24
```css
.sidebar {
  z-index: 1000;
}
```

**Breadcrumb z-index**: Line ~312
```css
.breadcrumb-bar {
  z-index: 999;
}
```

**Sidebar Ledger z-index**: Line ~101
```css
.sidebar-ledger-section {
  z-index: 1001;
}
```

**Sidebar Bottom Divider z-index**: Line ~127
```css
.sidebar-bottom-divider {
  z-index: 1000;
}
```

## Future Considerations

1. **Modal Overlays**: If modals are added, they should have z-index: 1100+
2. **Tooltips**: Should have z-index: 1050+
3. **Dropdowns**: Should have z-index: 1025+
4. **Notifications**: Should have z-index: 1075+

## Troubleshooting

### Sidebar appears behind breadcrumb
- Check `.sidebar` z-index is 1000
- Check `.breadcrumb-bar` z-index is 999
- Clear browser cache and reload

### Breadcrumb appears behind sidebar
- This is correct behavior on mobile
- Breadcrumb should be behind sidebar overlay

### Elements overlapping unexpectedly
- Check all position values (fixed, absolute, relative)
- Verify z-index values in CSS
- Check for conflicting CSS rules
- Use browser DevTools to inspect z-index

## Notes

- Z-index only works on positioned elements (position: fixed, absolute, relative)
- Higher z-index values appear on top
- Z-index is relative to parent stacking context
- All main elements use `position: fixed` for consistent layering
