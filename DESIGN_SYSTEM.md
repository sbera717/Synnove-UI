# Design System Documentation

## Design Tokens

### Colors

```css
/* Primary Brand Colors */
--primary: #2D6CFF;
--primary-light: #F1F6FF;
--primary-dark: #1e40af;

/* Neutral Palette */
--neutral-dark: #0F1724;
--neutral-muted: #334155;
--neutral-low: #9CA3AF;
--neutral-border: #E5E7EB;
--neutral-bg: #F9FAFB;

/* Status Colors */
--success: #16A34A;
--white: #FFFFFF;
```

### Typography Scale

```css
/* Headings */
--h1-size: 36px;        /* Desktop hero headlines */
--h1-line-height: 1.2;
--h1-weight: 700;
--h1-letter-spacing: -0.02em;

--h2-size: 28px;        /* Section headings */
--h2-line-height: 1.2;
--h2-weight: 700;
--h2-letter-spacing: -0.01em;

--h3-size: 20px;        /* Card titles, subsections */
--h3-line-height: 1.2;
--h3-weight: 600;

/* Body Text */
--body-size: 16px;      /* Primary body text */
--body-line-height: 1.6;
--body-weight: 400;

--small-size: 14px;     /* Secondary text, excerpts */
--small-line-height: 1.5;
--small-weight: 400;

--caption-size: 13px;   /* Meta information, labels */
--caption-line-height: 1.4;
--caption-weight: 400;
```

### Spacing Scale

```css
--spacing-xs: 4px;
--spacing-sm: 8px;
--spacing-md: 12px;
--spacing-lg: 16px;
--spacing-xl: 24px;
--spacing-2xl: 32px;
--spacing-3xl: 40px;
--spacing-4xl: 48px;
```

### Border Radius

```css
--radius-hero: 16px;    /* Hero cards */
--radius-card: 12px;    /* Regular cards */
--radius-chip: 10px;    /* Tags, chips */
--radius-button: 8px;   /* Buttons */
```

### Shadows

```css
--shadow-card: 0 6px 20px rgba(20, 30, 40, 0.06);
--shadow-card-hover: 0 8px 24px rgba(20, 30, 40, 0.08);
```

### Breakpoints

```css
--breakpoint-mobile: 375px;
--breakpoint-tablet: 768px;
--breakpoint-desktop: 1440px;
```

## Component Specifications

### Card.hero

**Usage**: Featured/top news article

**CSS Classes**:
```css
.card-hero {
  max-width: 100%;
  padding: 40px 48px;        /* Responsive: 24px 32px on mobile */
  border-radius: 16px;
  border: 1px solid var(--neutral-border);
  box-shadow: var(--shadow-card);
  background: var(--white);
  transition: all 0.2s ease-in-out;
}

.card-hero:hover {
  box-shadow: var(--shadow-card-hover);
  transform: translateY(-2px);
}
```

**HTML Structure**:
```html
<article class="card-hero">
  <div class="card-hero__tags">
    <!-- Tags/Chips -->
  </div>
  <h1 class="card-hero__title">Headline</h1>
  <p class="card-hero__summary">Summary text...</p>
  <div class="card-hero__callout">
    <!-- Why it matters section -->
  </div>
  <a class="card-hero__cta">Read More →</a>
</article>
```

**Typography**:
- Title: 36px (desktop) / 28px (mobile), weight 700, line-height 1.2
- Summary: 16px, line-height 1.6, clamp to 2 lines
- CTA: 15px, weight 600, primary color

### Card.compact (List Card)

**Usage**: Secondary news articles in grid

**CSS Classes**:
```css
.card-compact {
  max-width: 720px;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid var(--neutral-border);
  box-shadow: var(--shadow-card);
  background: var(--white);
  height: 100%;
  display: flex;
  flex-direction: column;
  transition: all 0.2s ease-in-out;
}

.card-compact:hover {
  box-shadow: var(--shadow-card-hover);
  transform: translateY(-2px);
}
```

**HTML Structure**:
```html
<article class="card-compact">
  <div class="card-compact__tags">
    <!-- Tags (max 2) -->
  </div>
  <h3 class="card-compact__title">Title</h3>
  <p class="card-compact__summary">One-line excerpt...</p>
  <a class="card-compact__cta">Read More →</a>
</article>
```

**Typography**:
- Title: 20px, weight 600, clamp to 2 lines
- Summary: 14px, clamp to 2 lines
- CTA: 14px, weight 600

### Card.sidebar

**Usage**: Trending topics, top stories sidebar

**CSS Classes**:
```css
.card-sidebar {
  max-width: 320px;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid var(--neutral-border);
  box-shadow: var(--shadow-card);
  background: var(--white);
}
```

**Typography**:
- Heading: 16px, weight 700
- Body: 14px
- Caption: 12px

### Chip.primary

**Usage**: Tags, categories

**CSS Classes**:
```css
.chip-primary {
  background: var(--primary-light);
  color: var(--primary);
  padding: 6px 12px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
  height: 24px;
  display: inline-flex;
  align-items: center;
}
```

### Button.primary

**CSS Classes**:
```css
.btn-primary {
  background: var(--primary);
  color: var(--white);
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 600;
  min-height: 40px;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary:hover {
  background: var(--primary-dark);
}

.btn-primary:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}
```

### Button.link

**CSS Classes**:
```css
.btn-link {
  color: var(--primary);
  font-size: 15px;
  font-weight: 600;
  padding: 0;
  background: transparent;
  border: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.btn-link:hover {
  text-decoration: underline;
}

.btn-link:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}
```

## Grid System

### Desktop (≥1024px)
- Container max-width: 1200px
- Main content: 8 columns (66.67%)
- Sidebar: 4 columns (33.33%)
- Gap: 24px

### Tablet (768px - 1023px)
- Main content: 8 columns
- Sidebar: 4 columns (stacks below on smaller tablets)
- Gap: 16px

### Mobile (<768px)
- Single column layout
- All content stacks vertically
- Gap: 16px
- Padding: 16px

## Responsive Typography

```css
/* Hero Title */
@media (min-width: 768px) {
  .card-hero__title { font-size: 36px; }
}
@media (max-width: 767px) {
  .card-hero__title { font-size: 28px; }
}

/* Card Title */
.card-compact__title {
  font-size: 20px;
  line-height: 1.2;
}
```

## Accessibility

### Focus States
- All interactive elements have 2px outline on focus
- Outline color: primary blue
- Outline offset: 2px

### Touch Targets
- Minimum size: 40px × 40px
- Buttons, icons, links meet this requirement

### Color Contrast
- Body text: 4.5:1 minimum
- Buttons: 3:1 minimum on background
- All text meets WCAG AA standards

## Component Examples

### Hero Card CSS (Complete)

```css
.card-hero {
  max-width: 100%;
  padding: 48px;
  border-radius: 16px;
  border: 1px solid #E5E7EB;
  box-shadow: 0 6px 20px rgba(20, 30, 40, 0.06);
  background: #FFFFFF;
  position: relative;
  transition: all 0.2s ease-in-out;
}

.card-hero:hover {
  box-shadow: 0 8px 24px rgba(20, 30, 40, 0.08);
  transform: translateY(-2px);
}

.card-hero__tags {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.card-hero__title {
  font-size: 36px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: #0F1724;
  margin-bottom: 16px;
  padding-right: 64px;
}

.card-hero__summary {
  font-size: 16px;
  line-height: 1.6;
  color: #334155;
  margin-bottom: 24px;
  padding-right: 64px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-hero__callout {
  padding: 16px;
  background: #F9FAFB;
  border-radius: 8px;
  border-left: 3px solid #2D6CFF;
  margin-bottom: 24px;
  padding-right: 64px;
}

.card-hero__cta {
  color: #2D6CFF;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.card-hero__cta:hover {
  text-decoration: underline;
}

@media (max-width: 767px) {
  .card-hero {
    padding: 24px;
  }
  
  .card-hero__title {
    font-size: 28px;
    padding-right: 0;
  }
  
  .card-hero__summary,
  .card-hero__callout {
    padding-right: 0;
  }
}
```

### Compact Card CSS (Complete)

```css
.card-compact {
  max-width: 720px;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid #E5E7EB;
  box-shadow: 0 6px 20px rgba(20, 30, 40, 0.06);
  background: #FFFFFF;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
  transition: all 0.2s ease-in-out;
}

.card-compact:hover {
  box-shadow: 0 8px 24px rgba(20, 30, 40, 0.08);
  transform: translateY(-2px);
}

.card-compact__tags {
  display: flex;
  gap: 6px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.card-compact__title {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.2;
  color: #0F1724;
  margin-bottom: 12px;
  padding-right: 48px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-compact__summary {
  font-size: 14px;
  line-height: 1.5;
  color: #334155;
  margin-bottom: 16px;
  flex-grow: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-compact__cta {
  color: #2D6CFF;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  align-self: flex-start;
}

.card-compact__cta:hover {
  text-decoration: underline;
}
```

## React + Tailwind Implementation

### Card Components

```tsx
// HeroCard.tsx
export const HeroCard = ({ title, summary, tags, whyItMatters, onReadMore }) => (
  <article className="max-w-full p-12 md:p-8 rounded-2xl border border-gray-200 shadow-card hover:shadow-card-hover transition-all hover:-translate-y-0.5">
    <div className="flex gap-2 mb-4 flex-wrap">
      {tags.map(tag => (
        <Chip key={tag} label={tag} className="bg-primary-light text-primary px-3 py-1.5 rounded-lg text-xs font-semibold" />
      ))}
    </div>
    <h1 className="text-4xl md:text-3xl font-bold leading-tight mb-4 pr-16 md:pr-0 tracking-tight">{title}</h1>
    <p className="text-base leading-relaxed mb-6 pr-16 md:pr-0 line-clamp-2">{summary}</p>
    {whyItMatters && (
      <div className="bg-gray-50 p-4 rounded-lg border-l-4 border-primary mb-6 pr-16 md:pr-0">
        <span className="text-sm font-bold block mb-1">Why it matters:</span>
        <p className="text-sm text-gray-600">{whyItMatters}</p>
      </div>
    )}
    <button onClick={onReadMore} className="text-primary font-semibold text-base hover:underline focus:outline-2 focus:outline-primary focus:outline-offset-2">
      Read More →
    </button>
  </article>
);

// CompactCard.tsx
export const CompactCard = ({ title, summary, tags, onReadMore }) => (
  <article className="max-w-[720px] p-5 rounded-xl border border-gray-200 shadow-card hover:shadow-card-hover transition-all hover:-translate-y-0.5 h-full flex flex-col relative">
    <div className="flex gap-1.5 mb-3 flex-wrap">
      {tags.slice(0, 2).map(tag => (
        <Chip key={tag} label={tag} className="bg-primary-light text-primary px-2.5 py-1 rounded-lg text-xs font-semibold" />
      ))}
    </div>
    <h3 className="text-xl font-semibold leading-tight mb-3 pr-12 line-clamp-2">{title}</h3>
    <p className="text-sm leading-normal mb-4 flex-grow line-clamp-2">{summary}</p>
    <button onClick={onReadMore} className="text-primary font-semibold text-sm hover:underline self-start focus:outline-2 focus:outline-primary focus:outline-offset-2">
      Read More →
    </button>
  </article>
);
```

## Spacing & Alignment Guide

### Page Level
- Container padding: 16px (mobile), 24px (tablet), 32px (desktop)
- Section spacing: 24px vertical
- Card spacing: 16px (mobile), 24px (desktop)

### Card Level
- Hero card padding: 48px (desktop), 24px (mobile)
- Compact card padding: 20px
- Sidebar card padding: 20px

### Content Alignment
- All cards align to 12-column grid
- Left column (8 cols) and right sidebar (4 cols) align perfectly
- Cards share consistent left/right padding within columns

## Summary

This design system provides:
- ✅ Consistent spacing using token-based scale
- ✅ Premium card designs (hero, compact, sidebar)
- ✅ Responsive typography scale
- ✅ 8/4 grid layout for desktop
- ✅ Accessible focus states and touch targets
- ✅ Developer-ready CSS and React examples

All components follow the design tokens and maintain visual consistency across the application.

