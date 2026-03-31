# Tool Stack Dashboard - Component Breakdown & Implementation Guide

A detailed component-by-component guide for implementing the Tool Stack Dashboard UI.

---

## Table of Contents

1. [Layout Components](#layout-components)
2. [Card Components](#card-components)
3. [Navigation Components](#navigation-components)
4. [Modal Components](#modal-components)
5. [Form Components](#form-components)
6. [Utility Components](#utility-components)

---

## Layout Components

### Header Component

**Purpose:** Top navigation bar with branding, search, and user menu

**Location:** Fixed at top of viewport

**Responsive Behavior:**
- Desktop (1025px+): Full width logo, centered search, right-aligned actions
- Tablet/Mobile: Hamburger menu, compact logo, search below
- Mobile (< 481px): Icon-only logo, full-width search bar below header

**Component Structure:**

```jsx
<Header>
  <HeaderLeft>
    <Logo />
    <Title>Tool Stack Dashboard</Title>
  </HeaderLeft>

  <HeaderCenter>
    <SearchBox />
  </HeaderCenter>

  <HeaderRight>
    <ThemeToggle />
    <ProfileMenu />
  </HeaderRight>
</Header>
```

**Specs:**
- Height: 64px
- Background: `var(--color-bg-primary)`
- Border-bottom: 1px `var(--color-border-primary)`
- Z-index: 100
- Sticky positioning: true

**Sub-components:**

#### Logo
- Font size: 20px
- Weight: 600
- Padding: 24px left
- Color: `var(--color-text-primary)`
- Responsive: Show icon only on mobile

#### SearchBox
- Width: 300px (desktop), 100% (mobile)
- Height: 40px
- Padding: 12px 16px
- Background: `var(--color-bg-tertiary)`
- Border: 1px `var(--color-border-primary)`
- Border-radius: 8px
- Focus state: 2px border with category color

#### ThemeToggle
- Icon size: 20px
- Click action: Toggle dark/light mode
- Animation: 200ms rotate + fade
- Accessibility: `aria-label="Toggle theme"`

#### ProfileMenu
- Avatar: 32px circular
- Click action: Show dropdown menu
- Menu items: Profile, Preferences, Docs, Settings, Sign Out

---

### Sidebar Component

**Purpose:** Navigation and filtering

**Location:** Left side of main content

**Responsive Behavior:**
- Desktop (769px+): Full expanded (280px)
- Tablet (481px-768px): Icon-only collapsed (60px), expand on hover
- Mobile (< 481px): Full-width overlay, hamburger toggle

**Component Structure:**

```jsx
<Sidebar expanded={isSidebarExpanded}>
  <SidebarSection title="Categories">
    <NavItem icon="grid" label="All" count={50} isActive />
    <NavItem icon="robot" label="Agents" count={15} category="agents" />
    <NavItem icon="lightbulb" label="Skills" count={22} category="skills" />
    <NavItem icon="server" label="MCPs" count={13} category="mcps" />
  </SidebarSection>

  <Divider />

  <SidebarSection title="Sort By">
    <SortOption label="Most Recent" />
    <SortOption label="Alphabetical (A-Z)" />
    <SortOption label="Most Popular" />
    <SortOption label="Last Updated" />
  </SidebarSection>

  <Divider />

  <SidebarSection title="Filters" expandable>
    <FilterGroup label="Status">
      <Checkbox label="Active" checked />
      <Checkbox label="Inactive" />
    </FilterGroup>

    <FilterGroup label="Difficulty">
      <Checkbox label="Beginner" />
      <Checkbox label="Intermediate" />
      <Checkbox label="Advanced" />
    </FilterGroup>
  </SidebarSection>
</Sidebar>
```

**Specs:**
- Desktop width: 280px
- Collapsed width: 60px
- Mobile: 100vw overlay
- Padding: 24px
- Background: `var(--color-bg-primary)`
- Border-right: 1px `var(--color-border-primary)`
- Scrollable: true
- Z-index (mobile overlay): 90

**Sub-components:**

#### NavItem
- States: idle, hover, active
- Height: 40px
- Padding: 12px
- Border-radius: 8px
- Active background: `var(--color-category-{type})`
- Active text: white
- Transition: 200ms ease-out

#### SortOption
- Radio button style
- Height: 36px
- Padding: 8px 12px
- Can only select one

#### Checkbox
- Size: 16x16px
- Border-radius: 4px
- Checked state: Show category color
- Animation: 150ms scale + fade

---

### Main Content Area

**Purpose:** Grid of component cards

**Location:** Center/right of sidebar

**Responsive Grid Layout:**

```
Mobile (< 481px):     1 column
Tablet (481-768px):   2 columns
Laptop (769-1024px):  3 columns
Desktop (1025-1440px): 4 columns
Large (1441px+):      5 columns
```

**Component Structure:**

```jsx
<MainContent>
  <FilterChipBar>
    <FilterChip category="agents" onRemove={removeFilter} />
    <FilterChip status="active" onRemove={removeFilter} />
    <Button variant="ghost" size="sm">Clear All</Button>
  </FilterChipBar>

  <CardGrid>
    {components.map(component => (
      <ComponentCard key={component.id} component={component} />
    ))}
  </CardGrid>

  <Pagination
    currentPage={page}
    totalPages={totalPages}
    onPageChange={setPage}
  />
</MainContent>
```

**Specs:**
- Padding: `var(--spacing-lg)` desktop, `var(--spacing-md)` tablet, `var(--spacing-sm)` mobile
- Gap between cards: `var(--spacing-gutter-{breakpoint})`
- Max-width: 1400px
- Centered on page

---

## Card Components

### Component Card

**Purpose:** Display individual component (Agent, Skill, or MCP)

**Size:**
- Width: Responsive (follows grid column)
- Height: 280px (fixed)
- Min-width: 240px

**Visual Structure:**

```
┌──────────────────────────┐
│ [ICON] [BADGE]           │  ← Header (16px padding)
├──────────────────────────┤
│                          │
│ Component Name           │  ← Title (18px, 600 weight)
│ Brief description that   │  ← Description (14px)
│ wraps to multiple lines  │
│                          │
├──────────────────────────┤
│ [Tag] [Tag] [Tag]        │  ← Metadata section (12px)
│ Updated: 2 hours ago     │
└──────────────────────────┘
```

**Component Structure:**

```jsx
<Card
  category={component.category}
  onClick={() => openDetailModal(component)}
>
  <CardHeader>
    <CategoryIcon size={24} color={categoryColor} />
    <CategoryBadge label={component.category} />
  </CardHeader>

  <CardBody>
    <CardTitle>{component.name}</CardTitle>
    <CardDescription>{component.description}</CardDescription>
  </CardBody>

  <CardFooter>
    <TagGroup>
      {component.tags.slice(0, 3).map(tag => (
        <Tag key={tag}>{tag}</Tag>
      ))}
    </TagGroup>
    <CardMeta>{formatDate(component.updatedAt)}</CardMeta>
  </CardFooter>
</Card>
```

**Specs:**
- Border-radius: 12px
- Background: `var(--color-bg-secondary)`
- Border: 1px `var(--color-border-primary)`
- Shadow: `var(--shadow-md)`
- Padding: `var(--spacing-md)` (all sides)
- Gap between sections: 12px
- Cursor: pointer

**States:**

#### Idle State
- Border-color: `var(--color-border-primary)`
- Shadow: `var(--shadow-md)`
- Transform: none
- Opacity: 1

#### Hover State
- Border-color: `var(--color-category-{type})`  (50% opacity)
- Shadow: Category-specific hover shadow
- Transform: `translateY(-4px)`
- Opacity: 1
- Transition: `var(--transition-standard)`

#### Active/Focus State
- Border: 2px `var(--color-category-{type})`
- Outline: 4px `var(--color-category-{type})` (20% opacity)
- Shadow: Category-specific focus shadow
- Transform: `translateY(-4px)`

#### Loading State
- Background: animated shimmer
- Content: skeleton placeholders
- Opacity: 0.6
- Cursor: not-allowed

**Sub-components:**

#### CategoryIcon
- Size: 24x24px
- Color: Category-specific
- SVG format preferred

#### CategoryBadge
- Label: "Agent" | "Skill" | "MCP"
- Background: Category color (20% opacity)
- Text: Category color
- Border: 1px category color (40% opacity)
- Padding: 4px 8px
- Border-radius: 4px
- Font-size: 11px
- Font-weight: 500

#### CardTitle
- Font-size: 18px
- Font-weight: 600
- Color: `var(--color-text-primary)`
- Truncate: 1 line (ellipsis)

#### CardDescription
- Font-size: 14px
- Font-weight: 400
- Color: `var(--color-text-secondary)`
- Truncate: 2-3 lines
- Line-clamp: 3

#### Tag
- Background: `var(--color-bg-tertiary)`
- Text: `var(--color-text-secondary)`
- Border: 1px `var(--color-border-secondary)`
- Padding: 4px 8px
- Border-radius: 4px
- Font-size: 11px
- Cursor: pointer (clickable to filter)

#### CardMeta
- Font-size: 11px
- Color: `var(--color-text-tertiary)`
- Text: "Updated: {time ago}"
- Margin-top: 8px

---

## Navigation Components

### Filter Chip Bar

**Purpose:** Display active filters and allow removal

**Location:** Above card grid, sticky on scroll

**Visual:**

```
[X] Category: Agents    [X] Status: Active    [Clear All]
```

**Component Structure:**

```jsx
<FilterChipBar sticky>
  {activeFilters.map(filter => (
    <FilterChip
      key={filter.id}
      label={filter.label}
      onRemove={() => removeFilter(filter.id)}
      color={filter.categoryColor}
    />
  ))}

  {activeFilters.length > 0 && (
    <Button variant="ghost" size="sm" onClick={clearAllFilters}>
      Clear All
    </Button>
  )}
</FilterChipBar>
```

**Specs:**
- Height: 40px
- Padding: 12px left, 12px right
- Gap: 8px
- Background: transparent
- Position: sticky
- Top: 64px (below header)
- Z-index: 50
- Margin-bottom: 16px

**Animation on application:**
- Duration: 200ms
- Fade out previous chips
- Reflow grid
- Fade in new chips

### Pagination Component

**Purpose:** Navigate through multiple pages of results

**Location:** Below card grid

**Visual:**

```
← Previous    Page 1 of 5    [Load More]    Next →
```

**Component Structure:**

```jsx
<Pagination
  currentPage={page}
  totalPages={totalPages}
  pageSize={20}
  totalItems={totalItems}
  onPageChange={handlePageChange}
  variant="standard" // or "loadMore"
>
  <PaginationButton direction="prev" onClick={prevPage} />
  <PaginationInfo>Page {currentPage} of {totalPages}</PaginationInfo>
  <PaginationButton direction="next" onClick={nextPage} />
</Pagination>
```

**Specs:**
- Height: 40px
- Margin-top: 32px
- Text-align: center
- Button padding: 8px 16px
- Border-radius: 8px
- Disabled state: opacity 0.5, cursor not-allowed

**Variants:**
- Standard pagination (page numbers)
- Load More button (infinite scroll)

---

## Modal Components

### Detail Modal

**Purpose:** Show expanded component information

**Trigger:** Click on component card

**Location:** Centered overlay

**Dimensions:**
- Width: 600px (desktop), 90vw (mobile, max 600px)
- Max-height: 80vh
- Border-radius: 12px
- Background: `var(--color-bg-secondary)`

**Component Structure:**

```jsx
<Modal open={isOpen} onClose={closeModal}>
  <ModalHeader>
    <ModalTitle>{component.name}</ModalTitle>
    <CloseButton onClick={closeModal} />
  </ModalHeader>

  <ModalContent>
    <ComponentIcon size={32} category={component.category} />
    <ComponentName>{component.name}</ComponentName>
    <ComponentBadge category={component.category} />

    <Divider />

    <ModalSection title="Overview">
      <ComponentDescription>{component.overview}</ComponentDescription>
    </ModalSection>

    <ModalSection title="Metadata">
      <MetadataGrid>
        <MetadataItem label="Status" value={component.status} />
        <MetadataItem label="Created" value={formatDate(component.created)} />
        <MetadataItem label="Author" value={component.author} />
        <MetadataItem label="Version" value={component.version} />
      </MetadataGrid>
    </ModalSection>

    <ModalSection title="Tags">
      <TagGroup>{component.tags.map(tag => <Tag>{tag}</Tag>)}</TagGroup>
    </ModalSection>

    <ModalSection title="Dependencies">
      <DependencyList>
        {component.dependencies.map(dep => (
          <DependencyLink key={dep.id} href={dep.link}>
            {dep.name}
          </DependencyLink>
        ))}
      </DependencyList>
    </ModalSection>

    <ModalSection title="Documentation">
      <LinkGroup>
        <DocumentationLink href={component.docsUrl}>
          View Full Docs
        </DocumentationLink>
        <DocumentationLink href={component.githubUrl}>
          GitHub Repository
        </DocumentationLink>
        <DocumentationLink href={component.apiUrl}>
          API Reference
        </DocumentationLink>
      </LinkGroup>
    </ModalSection>
  </ModalContent>

  <ModalFooter>
    <Button variant="secondary" onClick={viewDetails}>
      View Details
    </Button>
    <Button variant="primary" onClick={addToStack}>
      Add to Stack
    </Button>
  </ModalFooter>
</Modal>
```

**Specs:**
- Padding: 24px
- Gap between sections: 16px
- Backdrop: `rgba(0, 0, 0, 0.5)` with blur
- Animation: 300ms fade + slide-up
- Scroll: Content scrollable, header/footer fixed
- Z-index: 1001

**Sub-components:**

#### ModalHeader
- Height: 56px
- Padding: 24px
- Border-bottom: 1px `var(--color-border-secondary)`
- Position: sticky

#### ModalContent
- Flex: 1
- Overflow-y: auto
- Padding: 24px

#### ModalFooter
- Height: 56px
- Padding: 24px
- Border-top: 1px `var(--color-border-secondary)`
- Position: sticky
- Bottom: 0
- Display: flex
- Gap: 12px
- Justify-content: flex-end

---

## Form Components

### Search Input

**Purpose:** Search components by name, description, tags

**Location:** Sidebar (desktop) or below header (mobile)

**Component Structure:**

```jsx
<SearchInput
  placeholder="Search agents, skills, MCPs..."
  value={searchQuery}
  onChange={handleSearchChange}
  onClear={handleClear}
  debounce={300}
>
  {searchResults.length > 0 && (
    <SearchDropdown>
      {searchResults.slice(0, 5).map(result => (
        <SearchResult
          key={result.id}
          result={result}
          onClick={() => selectResult(result)}
        />
      ))}
    </SearchDropdown>
  )}
</SearchInput>
```

**Specs:**
- Height: 40px
- Padding: 12px 16px
- Background: `var(--color-bg-tertiary)`
- Border: 1px `var(--color-border-primary)`
- Border-radius: 8px
- Focus: 2px border category color + shadow
- Placeholder: `var(--color-text-tertiary)`
- Font-size: 14px
- Debounce: 300ms

**States:**
- Idle: Standard styling
- Focus: 2px border with category color, shadow
- Empty: Show placeholder
- Has value: Show clear button (X icon)
- Loading: Show spinner icon
- Results visible: Show dropdown

### Filter Checkbox

**Purpose:** Toggle filter options

**Component Structure:**

```jsx
<Checkbox
  id={id}
  label={label}
  checked={isChecked}
  onChange={handleChange}
  count={itemCount}
>
  <CheckboxInput type="checkbox" />
  <CheckboxLabel>{label}</CheckboxLabel>
  <CheckboxCount>{count}</CheckboxCount>
</Checkbox>
```

**Specs:**
- Size: 16x16px (checkbox)
- Label: 14px, `var(--color-text-secondary)`
- Count: 12px, `var(--color-text-tertiary)`
- Padding: 8px 12px (container)
- Border-radius: 4px (checkbox)
- Checked: Category color
- Animation: 150ms scale + fade

### Sort Radio Group

**Purpose:** Select sorting order

**Component Structure:**

```jsx
<RadioGroup
  name="sort"
  value={sortBy}
  onChange={handleSortChange}
>
  <RadioOption value="recent" label="Most Recent" />
  <RadioOption value="alphabetical" label="Alphabetical (A-Z)" />
  <RadioOption value="popular" label="Most Popular" />
  <RadioOption value="updated" label="Last Updated" />
</RadioGroup>
```

**Specs:**
- Height: 36px per option
- Padding: 8px 12px
- Border-radius: 8px
- Active background: Category color (20% opacity)
- Animation: 200ms ease-out

---

## Utility Components

### Badge Component

**Purpose:** Display category or status label

**Usage:**

```jsx
<Badge
  category="agents"
  label="Agent"
/>
```

**Specs:**
- Padding: 4px 8px
- Border-radius: 4px
- Font-size: 11px
- Font-weight: 500
- Background: Category color (20% opacity)
- Text: Category color
- Border: 1px Category color (40% opacity)

### Tag Component

**Purpose:** Display searchable tags

**Usage:**

```jsx
<Tag
  label="automation"
  onClick={() => filterByTag("automation")}
  removable
  onRemove={() => removeTag("automation")}
/>
```

**Specs:**
- Padding: 4px 8px
- Border-radius: 4px
- Font-size: 11px
- Background: `var(--color-bg-tertiary)`
- Text: `var(--color-text-secondary)`
- Border: 1px `var(--color-border-secondary)`
- Cursor: pointer
- Remove icon on hover

### Loading Spinner

**Purpose:** Indicate loading state

**Usage:**

```jsx
<Spinner
  size="md"
  color="agents"
/>
```

**Specs:**
- Sizes: sm (16px), md (24px), lg (32px)
- Animation: 1s linear rotation
- Color: Category color or primary
- Uses `var(--animation-spin)`

### Skeleton Placeholder

**Purpose:** Show loading state for card

**Component Structure:**

```jsx
<CardSkeleton>
  <SkeletonLine width="40%" height="24px" />
  <SkeletonLine width="100%" height="64px" marginTop="8px" />
  <SkeletonLine width="80%" height="16px" marginTop="8px" />
</CardSkeleton>
```

**Specs:**
- Background: `var(--color-bg-tertiary)`
- Animation: `var(--animation-shimmer)` 1.5s infinite
- Border-radius: matches real component
- Placeholder lines: rounded rectangles

### Toast Notification

**Purpose:** Provide feedback for actions

**Usage:**

```jsx
<Toast
  type="success"
  message="Component added to stack"
  duration={3000}
  onClose={closeToast}
/>
```

**Specs:**
- Position: bottom-right, 16px from edges
- Z-index: 1200
- Width: 360px (desktop), 90vw (mobile)
- Padding: 16px
- Border-radius: 8px
- Types: success, error, info, warning
- Duration: 3000ms default
- Animation: 300ms slide-in from right
- Close button: X icon

---

## Component States Reference

All components support these universal states:

### Idle/Default
- Standard styling
- Interactive (button)
- Fully opaque
- No animations

### Hover (Desktop Only)
- Background: slightly lighter
- Border: category color
- Shadow: enhanced
- Cursor: pointer
- Duration: 200ms

### Active/Selected
- Background: category color
- Border: category color
- Text: white
- Icon: white

### Focus (Keyboard)
- Outline: 2px category color
- Outline-offset: 2px
- Box-shadow: 4px category color (20% opacity)

### Disabled
- Opacity: 0.5
- Cursor: not-allowed
- Pointer-events: none
- No hover effects

### Loading
- Content: skeleton placeholders
- Icon: spinner (if applicable)
- Opacity: 0.6 (optional)
- Interactions: disabled

---

## Accessibility Features per Component

### Cards
- Keyboard accessible: tab to focus
- Click and enter to open
- Semantic HTML: `<article>` or `<button>`
- ARIA label: Component name

### Modal
- Focus trap: keyboard focus stays in modal
- ESC key: closes modal
- Backdrop click: closes modal
- Initial focus: close button
- Return focus: back to triggering card
- ARIA: `role="dialog"` with proper labels

### Search
- Debounce: 300ms to reduce queries
- Autocomplete: optional, show max 5 results
- Keyboard: arrow keys to navigate results
- ARIA: `role="combobox"` with live region

### Sidebar
- Keyboard: arrow keys to navigate
- Tab navigation: all items tabbable
- Mobile: ESC to close
- ARIA: `role="navigation"` with aria-label

### Forms
- Label associations: `<label for="id">`
- Error messages: `role="alert"`
- Required fields: `aria-required="true"`
- Disabled: `disabled` attribute + visual indication

---

## Implementation Priority

### Phase 1 (MVP)
1. Layout components (Header, Sidebar, MainContent)
2. Card component with basic states
3. Modal component
4. Search input with debounce
5. Filter chips

### Phase 2 (Enhancement)
1. Pagination/load more
2. Advanced filtering (status, difficulty)
3. Sorting options
4. Toast notifications
5. Loading states

### Phase 3 (Polish)
1. Animation refinements
2. Gesture support (swipe, pinch)
3. Advanced keyboard navigation
4. Performance optimization
5. Accessibility audit

---

**Document Version:** 1.0
**Last Updated:** January 18, 2026

This breakdown provides all technical specifications needed for implementation. Reference the Design Tokens document for exact values.
