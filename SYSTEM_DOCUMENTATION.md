# Uniform Shop ERP - System Documentation

## System Architecture

This is a complete **Inventory + Billing ERP Software** built for a uniform garment shop, designed to digitally replicate a manual register workflow.

---

## Technology Stack

- **Frontend Framework**: React 18.3
- **UI Library**: Radix UI Components + Tailwind CSS v4
- **Database**: Browser localStorage (offline-first)
- **State Management**: React hooks
- **Mobile-First**: Responsive design optimized for Android/mobile devices

---

## Database Schema

### 1. Items Table
```typescript
interface Item {
  id: string;           // Unique identifier
  name: string;         // Item name (e.g., "Pullover", "Blazer")
}
```

### 2. Qualities Table
```typescript
interface Quality {
  id: string;           // Unique identifier
  name: string;         // Quality name (e.g., "Top", "Royal", "Unica")
}
```

### 3. Sizes Table
```typescript
interface Size {
  id: string;           // Unique identifier (e.g., "size-22")
  size: number;         // Size value (22, 24, 26, ..., 44)
}
```

### 4. RateChart Table
**Purpose**: Store selling prices for each Item + Quality + Size combination

```typescript
interface RateChartEntry {
  id: string;           // Unique identifier
  itemId: string;       // Foreign key to Items
  qualityId: string;    // Foreign key to Qualities
  sizeId: string;       // Foreign key to Sizes
  sellingPrice: number; // Selling price for this combination
}
```

**Unique Constraint**: (itemId + qualityId + sizeId)

### 5. Stock Table
**Purpose**: Track inventory levels for each Item + Quality + Size combination

```typescript
interface StockEntry {
  id: string;           // Unique identifier
  itemId: string;       // Foreign key to Items
  qualityId: string;    // Foreign key to Qualities
  sizeId: string;       // Foreign key to Sizes
  quantity: number;     // Current stock quantity
  lowStockLimit: number; // Alert threshold (default: 5)
}
```

**Unique Constraint**: (itemId + qualityId + sizeId)

### 6. PurchaseOrders Table
**Purpose**: Track purchase transactions

```typescript
interface PurchaseOrder {
  id: string;           // Unique identifier
  date: string;         // ISO date string
  totalAmount: number;  // Total purchase cost
  notes: string;        // Supplier details, invoice number, etc.
}
```

### 7. PurchaseItems Table
**Purpose**: Line items for each purchase

```typescript
interface PurchaseItem {
  id: string;           // Unique identifier
  purchaseOrderId: string; // Foreign key to PurchaseOrders
  itemId: string;       // Foreign key to Items
  qualityId: string;    // Foreign key to Qualities
  sizeId: string;       // Foreign key to Sizes
  quantity: number;     // Quantity purchased
  costPrice: number;    // Cost price per unit
}
```

### 8. Sales Table
**Purpose**: Track sales transactions (bills)

```typescript
interface Sale {
  id: string;           // Unique identifier
  saleNumber: string;   // Sequential bill number (e.g., "202600001")
  date: string;         // ISO date string
  totalAmount: number;  // Total bill amount
  customerName?: string; // Optional customer name
  notes: string;        // Additional notes
}
```

### 9. SaleItems Table
**Purpose**: Line items for each sale

```typescript
interface SaleItem {
  id: string;           // Unique identifier
  saleId: string;       // Foreign key to Sales
  itemId: string;       // Foreign key to Items
  qualityId: string;    // Foreign key to Qualities
  sizeId: string;       // Foreign key to Sizes
  quantity: number;     // Quantity sold
  sellingPrice: number; // Selling price per unit
  lineTotal: number;    // Line total (quantity × sellingPrice)
}
```

---

## Core Business Logic

### 1. Rate Chart Module

**Workflow**:
1. Select Item (e.g., Pullover)
2. Select Quality (e.g., Top)
3. Enter prices for all sizes (22-44)
4. Save to RateChart table

**Features**:
- Batch price entry for all sizes
- Edit existing prices
- View current rate chart organized by Item + Quality

### 2. Inventory Management Module

#### Purchase Entry (Stock In)

**Workflow**:
1. Select Item + Quality + Size
2. Enter Quantity and Cost Price
3. Add multiple line items
4. Save Purchase Order

**Auto-actions**:
- Creates PurchaseOrder record
- Creates PurchaseItem records for each line item
- **Updates Stock**: `stock.quantity += purchaseItem.quantity`
- If stock entry doesn't exist, creates new entry with default lowStockLimit = 5

#### Stock Tracking

**Features**:
- View all stock levels with Item + Quality + Size
- Edit low stock limits
- Visual status indicators (Good / Running Low / Critical)

#### Low Stock Alerts

**Logic**:
```typescript
if (stock.quantity <= stock.lowStockLimit) {
  // Show in Low Stock report
  // Display warning badge
}
```

**Suggested Reorder Quantity**:
```typescript
reorderQty = (lowStockLimit - currentQty) + 10
```

### 3. Billing Module

**Workflow**:
1. Enter optional Customer Name
2. Bill number auto-generated (format: YYYYNNNN)
3. For each line item:
   - Select Item → Quality → Size
   - **Auto-fill Price** from RateChart
   - Display available stock
   - Enter Quantity
   - Validate stock availability
4. Add multiple line items
5. View bill total
6. Save Bill

**Auto-actions**:
- Creates Sale record
- Creates SaleItem records for each line item
- **Updates Stock**: `stock.quantity -= saleItem.quantity`

**Validations**:
- Check if price exists in RateChart
- Check if sufficient stock available
- Prevent negative stock

**Bill Number Generation**:
```typescript
// Format: YYYY0001 (year + sequential 4-digit number)
const currentYear = new Date().getFullYear();
const salesThisYear = sales.filter(s => s.saleNumber.startsWith(`${currentYear}`));
const nextNumber = salesThisYear.length + 1;
const billNumber = `${currentYear}${String(nextNumber).padStart(4, '0')}`;
// Example: 20260001, 20260002, etc.
```

### 4. Reports Module

#### Stock Report
- Size-wise detailed stock listing
- Shows current quantity, low stock limit, status
- Sortable by Item → Quality → Size

#### Stock Summary
- Aggregated view by Item + Quality
- Total quantity across all sizes
- Number of size variants

#### Sales Report
- Date range filter
- Shows all bills with line items
- Total sales amount
- Individual bill details with customer name, items, quantities, prices

#### Low Stock Report
- Lists only items where `quantity <= lowStockLimit`
- Sorted by urgency (most critical first)
- Shows suggested reorder quantity
- Priority badges (Critical / High / Medium)

---

## User Workflow (Shop Owner Perspective)

### Initial Setup (One-time)

1. **Set Rate Chart**:
   - Navigate to "Rates" tab
   - For each Item (Pullover, Blazer):
     - For each Quality (Top, Royal, Unica):
       - Enter selling prices for all sizes (22-44)
       - Save

2. **Add Initial Stock**:
   - Navigate to "Stock" tab → "Purchase Entry"
   - Add items received from supplier
   - Enter quantities and cost prices
   - Save to update stock

### Daily Operations

1. **Morning**: Check Dashboard
   - View total stock
   - Check low stock alerts
   - See today's sales

2. **When Customer Arrives**:
   - Navigate to "Billing" tab
   - Select Item → Quality → Size
   - Price auto-fills
   - Enter quantity
   - Add more items if needed
   - Save bill (stock auto-updates)

3. **When New Stock Arrives**:
   - Navigate to "Stock" tab → "Purchase Entry"
   - Add purchased items
   - Stock automatically increases

4. **End of Day/Week**:
   - Navigate to "Reports" tab
   - View sales report
   - Check low stock items
   - Plan reorders

---

## Mobile-First Design

### UI Features
- Bottom tab navigation (5 tabs)
- Touch-friendly buttons and inputs
- Responsive tables with horizontal scroll
- Large touch targets
- Minimal clicks for common tasks
- Fast data entry optimized for mobile

### Offline-First
- All data stored in browser localStorage
- No internet required
- Instant load times
- Works on any device with a browser

---

## Data Persistence

### localStorage Keys
```
erp_items              → Items master data
erp_qualities          → Qualities master data
erp_sizes              → Sizes master data
erp_rate_chart         → Rate chart entries
erp_stock              → Stock entries
erp_purchases          → Purchase orders
erp_purchase_items     → Purchase line items
erp_sales              → Sales/bills
erp_sale_items         → Sale line items
erp_initialized        → Initialization flag
```

### Data Backup & Reset
- **Export**: Use browser DevTools → Application → Local Storage → Copy data
- **Import**: Paste into localStorage
- **Reset**: Clear all localStorage data (feature can be added)

---

## Future Enhancements (Phase 2)

### Suggested Features
1. **Fabric Management**
   - Add fabric types: Raymond, Meharan, Mix
   - Link to items

2. **Color Variants**
   - Add color dimension to Item + Quality + Size
   - Extended stock tracking

3. **Supplier Management**
   - Supplier master data
   - Purchase history by supplier
   - Outstanding payments

4. **Customer Management**
   - Customer database
   - Purchase history
   - Credit/debit tracking

5. **PDF Invoicing**
   - Generate printable bills
   - Email to customers

6. **Cloud Sync**
   - Supabase/Firebase integration
   - Multi-device access
   - Real-time backup
   - User authentication

7. **Analytics**
   - Best selling items
   - Profit margins
   - Sales trends (charts)
   - Inventory turnover

8. **Barcode/QR Support**
   - Scan items for quick billing
   - Print price tags

9. **Multi-user Support**
   - Staff accounts
   - Permission levels
   - Activity logs

10. **GST/Tax Management**
    - Tax calculations
    - GST reports
    - Invoice compliance

---

## Code Structure

```
/src
  /services
    database.ts              # Database service (localStorage wrapper)
  
  /app
    App.tsx                  # Main app with navigation
    
    /components
      Dashboard.tsx          # Dashboard with stats
      RateChart.tsx          # Rate chart management
      Inventory.tsx          # Stock & purchase entry
      Billing.tsx            # Sales billing
      Reports.tsx            # All reports
      
      /ui                    # Reusable UI components
        button.tsx
        card.tsx
        table.tsx
        select.tsx
        input.tsx
        ...
```

---

## Key Design Decisions

1. **localStorage vs IndexedDB**: 
   - localStorage chosen for simplicity
   - Adequate for small to medium datasets
   - Can migrate to IndexedDB if needed

2. **No Server Required**:
   - Truly offline-first
   - No hosting costs
   - Privacy-focused (data stays local)

3. **Normalized Schema**:
   - Separate tables for master data
   - Foreign key relationships
   - Easy to extend

4. **Mobile-First UI**:
   - Primary use case is Android device
   - Desktop also fully supported
   - Responsive design

5. **Simple UX**:
   - Mimics manual register workflow
   - Minimal training required
   - Fast data entry

---

## Known Limitations

1. **No Multi-device Sync**: Data stored locally per device
2. **No Backup**: User must manually backup localStorage
3. **Browser Dependency**: Clearing browser data loses all records
4. **No Authentication**: Anyone with device access can use the app
5. **Limited Reporting**: Basic reports only (can be enhanced)

---

## Recommendations for Production Use

1. **Regular Backups**: 
   - Export localStorage weekly
   - Save to Google Drive/Dropbox

2. **Use Dedicated Device**:
   - Dedicated tablet for shop use
   - Don't clear browser data

3. **Cloud Sync** (Highly Recommended):
   - Add Supabase integration for cloud backup
   - Enables multi-device access
   - Protects against data loss

4. **Add Authentication**:
   - PIN/password protection
   - Multiple user support

5. **Testing**:
   - Test all workflows before going live
   - Verify stock calculations
   - Check bill number generation

---

## Support & Maintenance

### Common Issues

**Q: Lost all data after clearing browser**
A: Data stored in localStorage is tied to browser. Always backup before clearing.

**Q: Bill numbers reset**
A: Check if localStorage was cleared. Bill numbers based on existing sales data.

**Q: Price not auto-filling**
A: Ensure Rate Chart is configured for that Item + Quality + Size combination.

**Q: Stock shows negative**
A: Bug - should not allow negative stock. Check validation logic.

---

## System Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- JavaScript enabled
- Minimum 10 MB localStorage space
- Recommended: Android tablet or smartphone

---

## Conclusion

This ERP system provides a complete digital solution for uniform shop inventory and billing management. It's designed to be:

✅ **Simple** - Easy to use, minimal training  
✅ **Fast** - Optimized for quick data entry  
✅ **Reliable** - Offline-first, no internet needed  
✅ **Accurate** - Auto-calculations, stock tracking  
✅ **Mobile-friendly** - Works on phones and tablets  
✅ **Extensible** - Easy to add new features  

The system successfully replicates manual register workflows while adding automation, validation, and reporting capabilities that would be impossible with paper records.
