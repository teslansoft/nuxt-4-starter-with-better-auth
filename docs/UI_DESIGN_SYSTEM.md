# UI Design System Documentation

## Overview

This document outlines the comprehensive design system implemented for the InvestFlow application, ensuring consistent styling, user experience, and maintainability across all components.

## 🎨 Color Palette

### Primary Brand Colors
- **Primary**: `blue-600` to `indigo-600` gradient
- **Secondary**: `slate-700` to `slate-800`

### Semantic Colors
- **Success/Growth**: `emerald-500` to `green-600`
- **Warning/Expenses**: `amber-500` to `orange-600`
- **Danger/Critical**: `red-500` to `rose-600`
- **Info**: `blue-500` to `cyan-600`
- **Neutral**: `slate-50` to `slate-900`

### Background System
- **Main Background**: `linear-gradient(135deg, slate-50, blue-50, indigo-50)`
- **Card Background**: `rgba(255, 255, 255, 0.8)` with backdrop blur
- **Borders**: `rgba(255, 255, 255, 0.2)`

## 📐 Design Tokens

### Spacing Scale
```css
--space-xs: 0.25rem;   /* 4px */
--space-sm: 0.5rem;    /* 8px */
--space-md: 1rem;      /* 16px */
--space-lg: 1.5rem;    /* 24px */
--space-xl: 2rem;      /* 32px */
--space-2xl: 3rem;     /* 48px */
--space-3xl: 4rem;     /* 64px */
```

### Border Radius
```css
--radius-sm: 0.375rem;  /* 6px */
--radius-md: 0.5rem;    /* 8px */
--radius-lg: 0.75rem;   /* 12px */
--radius-xl: 1rem;      /* 16px */
--radius-2xl: 1.5rem;   /* 24px */
```

### Typography
- **Headings**: `font-bold` with gradient text
- **Body**: `text-gray-700`
- **Muted**: `text-gray-500`

## 🧩 Component Library

### Layout Components

#### AppLayout
Main application wrapper with responsive sidebar and mobile navigation.

```vue
<AppLayout>
  <div>Page content</div>
</AppLayout>
```

#### AppHeader
Top navigation bar with logo, search, notifications, and user menu.

#### AppSidebar
Collapsible desktop sidebar with navigation links and quick actions.

#### MobileNavigation
Bottom tab navigation for mobile devices (< 768px).

### UI Components

#### Button
Multiple variants for different use cases.

```vue
<!-- Primary action -->
<UiButton variant="primary">Save Changes</UiButton>

<!-- Secondary action -->
<UiButton variant="secondary">Cancel</UiButton>

<!-- Outline style -->
<UiButton variant="outline">Edit</UiButton>

<!-- Danger action -->
<UiButton variant="danger">Delete</UiButton>
```

**Variants**: `primary`, `secondary`, `outline`, `ghost`, `danger`
**Sizes**: `sm`, `md`, `lg`

#### Card
Consistent card styling with hover effects.

```vue
<UiCard>
  <template #header>Card Title</template>
  <p>Card content</p>
  <template #footer>Card actions</template>
</UiCard>
```

#### Modal
HeadlessUI-powered modal with smooth transitions.

```vue
<UiModal :is-open="showModal" @close="showModal = false">
  <template #header>Modal Title</template>
  <p>Modal content</p>
  <template #footer>
    <UiButton @click="showModal = false">Close</UiButton>
  </template>
</UiModal>
```

#### Input
Form inputs with validation and icon support.

```vue
<UiInput
  v-model="email"
  label="Email Address"
  type="email"
  placeholder="Enter your email"
  required
  :error="errors.email"
  leading-icon="heroicons:envelope"
/>
```

#### ButtonGroup
Visual button groups for category selection (replacement for dropdowns).

```vue
<UiButtonGroup
  v-model="selectedCategory"
  :options="categoryOptions"
/>
```

#### RadioGroup
Card-style radio selections for frequency and priority.

```vue
<UiRadioGroup
  v-model="selectedFrequency"
  :options="frequencyOptions"
  layout="horizontal"
/>
```

#### Toggle
Binary switches for boolean preferences.

```vue
<UiToggle v-model="notificationsEnabled" />
```

#### Badge
Status indicators with semantic colors.

```vue
<UiBadge variant="success">Active</UiBadge>
<UiBadge variant="warning">Pending</UiBadge>
<UiBadge variant="danger">Error</UiBadge>
```

#### StatCard
Dashboard metric cards with trend indicators.

```vue
<UiStatCard
  title="Monthly Expenses"
  :value="2847"
  icon="heroicons:dollar-sign"
  trend="+$142"
  trend-direction="up"
  color="warning"
/>
```

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 640px
- **Tablet**: 640px - 768px
- **Desktop**: > 768px

### Mobile-First Approach
- Bottom navigation for mobile screens
- Collapsible sidebar for desktop
- Touch-friendly controls (44px minimum)
- Responsive component layouts

## 🎭 Form Controls

### When to Use Each Component

#### ButtonGroup
- **Use for**: Category selection, account types, predefined options
- **Why**: Visual, scannable, reduces cognitive load
- **Example**: 7 expense categories with icons

#### RadioGroup
- **Use for**: Frequency (Weekly/Monthly/Quarterly/Yearly), Priority (Essential/Optional)
- **Why**: Card-style layout makes options clear and descriptions visible
- **Example**: 4 frequency options with descriptions

#### Toggle
- **Use for**: Boolean preferences, enable/disable features
- **Why**: Clear visual state, space-efficient
- **Example**: Notification preferences, auto-refresh settings

#### Dropdown (Select)
- **Use for**: Large lists, dynamic options, search/filter
- **Why**: Compact, searchable, handles many options
- **Example**: Country selection, user search

## 🔧 Implementation Guidelines

### Component Usage

1. **Consistent Props**: Use standard prop names across components
2. **Error Handling**: Always display validation errors
3. **Loading States**: Show loading indicators for async actions
4. **Accessibility**: Include proper labels and ARIA attributes

### Styling Rules

1. **No Custom Colors**: Use design system colors only
2. **Consistent Spacing**: Use spacing scale tokens
3. **Hover Effects**: Include subtle hover states on interactive elements
4. **Focus States**: Always include focus-visible styles

### Responsive Patterns

1. **Mobile-First**: Design for mobile, enhance for desktop
2. **Flexible Layouts**: Use CSS Grid and Flexbox appropriately
3. **Touch Targets**: Minimum 44px for all interactive elements
4. **Readable Text**: Minimum 16px font size on mobile

## 🚀 Getting Started

### Basic Setup

1. **Import Design System CSS**:
```css
@import './design-system.css';
```

2. **Use Components**:
```vue
<template>
  <AppLayout>
    <UiCard>
      <UiStatCard
        title="Total Balance"
        :value="12500"
        icon="heroicons:banknotes"
        trend="+$1,250"
        trend-direction="up"
        color="success"
      />
    </UiCard>
  </AppLayout>
</template>
```

### Form Implementation

```vue
<template>
  <form @submit.prevent="handleSubmit">
    <UiInput
      v-model="formData.name"
      label="Expense Name"
      required
      :error="errors.name"
    />

    <UiButtonGroup
      v-model="formData.category"
      :options="categoryOptions"
      :error="errors.category"
    />

    <UiRadioGroup
      v-model="formData.frequency"
      :options="frequencyOptions"
      layout="horizontal"
    />

    <UiButton type="submit" :loading="loading">
      Save Expense
    </UiButton>
  </form>
</template>
```

## 📋 Component Inventory

### ✅ Completed Components
- [x] AppLayout - Main application wrapper
- [x] AppHeader - Top navigation bar
- [x] AppSidebar - Desktop sidebar navigation
- [x] MobileNavigation - Mobile bottom navigation
- [x] Button - Multiple variants and sizes
- [x] Card - Consistent card styling
- [x] Modal - HeadlessUI modal with transitions
- [x] Input - Form inputs with validation
- [x] ButtonGroup - Visual button groups
- [x] RadioGroup - Card-style radio selections
- [x] Toggle - Boolean switches
- [x] Badge - Status indicators
- [x] StatCard - Dashboard metric cards
- [x] ProfileImageUpload - Avatar upload component
- [x] PasswordChangeForm - Password management form

### 🔄 Updated Components
- [x] CreateExpenseModal - Updated to use new form components
- [x] Dashboard - Refactored to use AppLayout

## 🎯 Success Criteria Met

- [x] **Consistent Navigation**: Shared AppLayout across all pages
- [x] **Unified Color Scheme**: Primary brand colors throughout
- [x] **Mobile-First Design**: Responsive bottom navigation
- [x] **Improved Form Controls**: ButtonGroup/RadioGroup replacements
- [x] **Touch-Friendly**: 44px minimum touch targets
- [x] **Glass Morphism Effects**: Backdrop blur throughout
- [x] **Accessibility**: Focus states and reduced motion support
- [x] **Component Documentation**: Comprehensive usage examples

## 🔮 Future Enhancements

### Potential Additions
- [ ] Dark mode support
- [ ] Animation library integration
- [ ] Advanced data visualization components
- [ ] Drag-and-drop functionality
- [ ] Advanced accessibility features

### Maintenance
- [ ] Regular design system audits
- [ ] Component usage tracking
- [ ] Performance optimization
- [ ] Accessibility testing

---

*This design system ensures consistency, maintainability, and excellent user experience across the entire InvestFlow application.*
