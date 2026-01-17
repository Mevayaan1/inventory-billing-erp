# Uniform Shop ERP - Quick Start Guide

## 🎯 Purpose

This system digitally replicates your manual register for managing uniform shop inventory and billing.

---

## 📋 Getting Started (First Time Setup)

### Step 1: Configure Rate Chart
**Navigation**: Click on **"Rates"** tab

1. Select an Item (e.g., Pullover)
2. Select a Quality (e.g., Top)
3. Enter selling prices for each size (22, 24, 26... 44)
4. Click **"Save All Prices"**
5. Repeat for all Item + Quality combinations:
   - Pullover - Top
   - Pullover - Royal
   - Pullover - Unica
   - Blazer - Top
   - Blazer - Royal
   - Blazer - Unica

**Example**:
```
Pullover - Top:
Size 22: ₹450
Size 24: ₹475
Size 26: ₹500
...
```

### Step 2: Add Initial Stock
**Navigation**: Click on **"Stock"** tab → **"Purchase Entry"**

1. Select Item, Quality, Size
2. Enter Quantity received
3. Enter Cost Price (what you paid)
4. Click **"Add Item"**
5. Add all items from your current stock
6. Click **"Save Purchase & Update Stock"**

**Example**:
```
Item: Pullover
Quality: Top
Size: 22
Quantity: 50
Cost Price: ₹300
```

---

## 💼 Daily Operations

### Creating a Bill (Most Common Task)

**Navigation**: Click on **"Billing"** tab

1. **Optional**: Enter customer name
2. **Bill Number**: Auto-generated (e.g., 20260001)
3. **Add Items**:
   - Select Item → Quality → Size
   - Price **auto-fills** from Rate Chart
   - See available stock displayed
   - Enter Quantity
   - Click **"Add to Bill"**
4. **Add More Items**: Repeat step 3 for each item
5. **Review Total**: Check bill total at bottom
6. **Optional**: Add notes
7. Click **"Save Bill & Update Stock"**

**✅ What Happens**:
- Bill is saved with unique number
- Stock automatically reduces
- Transaction recorded for reports

**⚠️ Important**:
- Price must be set in Rate Chart first
- Cannot sell more than available stock

---

### Adding New Stock (When Supplier Delivers)

**Navigation**: Click on **"Stock"** tab → **"Purchase Entry"**

1. Select Item, Quality, Size
2. Enter Quantity received
3. Enter Cost Price
4. Click **"Add Item"**
5. Repeat for all items in delivery
6. **Optional**: Add supplier details in Notes
7. Click **"Save Purchase & Update Stock"**

**✅ What Happens**:
- Stock automatically increases
- Purchase recorded with date and cost

---

## 📊 Viewing Reports

### Check Current Stock
**Navigation**: Click on **"Reports"** tab → **"Stock Report"**

- See all items with current quantities
- Check status (Good / Low / Critical)
- Adjust low stock limits if needed

### Stock Summary
**Navigation**: Click on **"Reports"** tab → **"Stock Summary"**

- Quick overview by Item + Quality
- Total quantities across all sizes

### Sales Report
**Navigation**: Click on **"Reports"** tab → **"Sales Report"**

1. Select date range (From Date → To Date)
2. Click **"Refresh Report"**
3. View all bills with details
4. See total sales amount

### Low Stock Alerts
**Navigation**: Click on **"Reports"** tab → **"Low Stock"**

- See items running low
- Suggested reorder quantities
- Priority indicators (Critical / High / Medium)

---

## 🎛️ Managing Settings

### Update Selling Prices

**Navigation**: **"Rates"** tab

1. Select Item and Quality
2. Click **"Load Existing Prices"**
3. Modify prices as needed
4. Click **"Save All Prices"**

### Set Low Stock Limits

**Navigation**: **"Stock"** tab → **"Current Stock"**

- Each item has a "Low Stock Limit" field
- Default is 5 units
- Change the number and it saves automatically
- System alerts when stock falls below this limit

---

## 💡 Pro Tips

### Fast Billing
1. Rates pre-configured ✓
2. Select Item → Quality → Size → Price auto-fills
3. Enter quantity → Add → Repeat
4. Save bill

**Time**: ~30 seconds per customer

### Stock Management
- **Green Badge**: Stock is healthy
- **Orange Badge**: Running low (reorder soon)
- **Red Badge**: Critical (reorder immediately)

### Bill Numbers
- Format: **YYYY0001** (Year + Sequential number)
- Example: 20260001, 20260002, etc.
- Auto-generated, no duplicates

### Data Safety
- All data stored in your browser
- **Backup regularly**: Use browser DevTools to export localStorage
- Don't clear browser data/cache

---

## 🔍 Common Workflows

### Morning Routine
1. Open app
2. Check Dashboard for overview
3. Check Low Stock alerts
4. Plan purchases if needed

### Customer Purchase
1. Billing tab
2. Add items
3. Save bill
4. Stock auto-updates

### End of Day
1. Reports → Sales Report
2. Select today's date
3. Review total sales
4. Check stock levels

### Weekly Review
1. Reports → Sales Report (last 7 days)
2. Reports → Low Stock
3. Place orders with suppliers

---

## 📱 Mobile Usage

### Navigation
- **5 Tabs at Bottom**:
  - 🏠 Dashboard - Overview
  - ₹ Rates - Set prices
  - 📦 Stock - Inventory
  - 🛒 Billing - Create bills
  - 📄 Reports - Analytics

### Touch-Friendly
- Large buttons
- Easy dropdowns
- Minimal typing
- Fast data entry

---

## ❓ Troubleshooting

### Price Not Auto-Filling
**Problem**: Selected item but price shows 0
**Solution**: Go to Rates tab and set price for that Item + Quality + Size combination

### Out of Stock Error
**Problem**: "Insufficient stock" when billing
**Solution**: 
1. Check Stock tab → Current Stock
2. If actually out, add purchase entry
3. If showing wrong quantity, verify stock entries

### Bill Number Not Incrementing
**Problem**: Bill numbers restarting or duplicating
**Solution**: Check if browser data was cleared. Bill numbers based on existing sales.

### Lost Data
**Problem**: All data disappeared
**Solution**: 
- Browser cache/localStorage was cleared
- **Prevention**: Regular backups essential
- Consider cloud sync (future enhancement)

---

## 🚀 Advanced Features

### Multi-Item Bills
- Add as many items as needed per bill
- Each item: different Item/Quality/Size
- Total calculated automatically

### Customer Tracking
- Optional customer name per bill
- View in Sales Report
- Track purchase history

### Profit Analysis (Manual)
- Cost Price: Recorded in purchases
- Selling Price: From rate chart
- Profit = Selling - Cost
- Future: Automated profit reports

---

## 📞 Support

### For Technical Issues
- Check browser console for errors
- Verify localStorage not full
- Try different browser
- Clear and re-initialize if needed

### For Business Logic
- Verify Rate Chart configured
- Check stock quantities accurate
- Review purchase and sale entries
- Use Reports to audit transactions

---

## ✨ Best Practices

1. **Set Rate Chart First**: Before any billing
2. **Regular Backups**: Weekly localStorage export
3. **Verify Stock**: Monthly physical count vs. system
4. **Review Reports**: Daily sales, weekly stock
5. **Update Prices**: When supplier prices change
6. **Low Stock Alerts**: Act on them promptly

---

## 🔮 Future Enhancements

**Coming Soon**:
- ☁️ Cloud sync (multi-device access)
- 📊 Profit margin reports
- 🖨️ PDF invoice printing
- 👥 Customer management
- 📈 Sales analytics with charts
- 🏭 Supplier management
- 🎨 Color variants
- 🧵 Fabric type tracking

---

## 📖 Summary

This ERP system helps you:

✅ **Track Stock** - Know exactly what you have  
✅ **Fast Billing** - Sell quickly with auto-pricing  
✅ **Monitor Sales** - See what's selling  
✅ **Prevent Stockouts** - Low stock alerts  
✅ **Stay Organized** - Digital record of everything  
✅ **Save Time** - Auto-calculations, no manual errors  

**Result**: Run your shop more efficiently with less effort!

---

*Questions? Check SYSTEM_DOCUMENTATION.md for technical details*
