# Plan: Menu Expansion & UI Polish

## Goal

Enhance the menu depth, navigation, and footer UX as per user request.

## 1. Product Data Enrichment (`products.js`)

**Objective**: Ensure every product has >6 options and rich content.

- **Strategy**:
  - Add "Standard Extras" to all savory dishes: _Trà đá, Khăn lạnh, Canh thêm, Cơm thêm_.
  - Add "Standard Extras" to drinks: _Toppings (Trân châu, Thạch, Pudding), Mức đường, Mức đá_.
  - Expand `longDescription` to at least 150 words per item, focusing on sensory details (Taste, Smell, Texture).
  - Ensure "Tráng miệng" items (`banh-flan`, `che-khuc-bach`) are correctly categorized.

## 2. Navigation Update (`menu.html`)

**Objective**: Add "Tráng miệng" category to sidebar.

- **Location**: Between "Món ăn nhanh" and "Đồ uống" (or at the end).
- **Icon**: `ice-cream` or `dessert` (Lucide icon).
- **Link**: `?category=trang-mieng`.
- **Target File**: `menu.html`.

## 3. Footer Redesign (Global)

**Objective**: Modernize the newsletter registration form.

- **Current Issue**: Dark, clunky, simple input/button.
- **New Design**:
  - Glassmorphism or clean white/gray card on dark background.
  - Floating label or modern placeholder.
  - "Subscribe" button with hover effect and icon.
  - Clear success feedback visual (in code logic).
- **Target Files**: `index.html`, `menu.html`, `product.html` (and others if present).

## 4. Execution Order

1.  **Data**: Update `products.js` (Critical for logic).
2.  **Nav**: Update `menu.html` sidebar.
3.  **UI**: Build new Footer HTML block -> Apply to all pages.
