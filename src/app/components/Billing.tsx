import { useEffect, useState } from 'react';
import { db, Item, Quality, Size, Sale, SaleItem, RateChartEntry } from '@/services/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Textarea } from '@/app/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/app/components/ui/table';
import { toast } from 'sonner';
import { Plus, ShoppingCart, Trash2, Receipt } from 'lucide-react';

interface BillingLineItem {
  id: string;
  itemId: string;
  qualityId: string;
  sizeId: string;
  quantity: number;
  sellingPrice: number;
  lineTotal: number;
}

export function Billing() {
  const [items, setItems] = useState<Item[]>([]);
  const [qualities, setQualities] = useState<Quality[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);

  // Billing form state
  const [billingItems, setBillingItems] = useState<BillingLineItem[]>([]);
  const [currentItem, setCurrentItem] = useState<string>('');
  const [currentQuality, setCurrentQuality] = useState<string>('');
  const [currentSize, setCurrentSize] = useState<string>('');
  const [currentQuantity, setCurrentQuantity] = useState<string>('');
  const [autoPrice, setAutoPrice] = useState<number>(0);
  const [customerName, setCustomerName] = useState<string>('');
  const [billNotes, setBillNotes] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // Auto-fill price when item, quality, and size are selected
    if (currentItem && currentQuality && currentSize) {
      const rateEntry = db.getRateChartEntry(currentItem, currentQuality, currentSize);
      if (rateEntry) {
        setAutoPrice(rateEntry.sellingPrice);
      } else {
        setAutoPrice(0);
        toast.warning('No price set for this combination. Please set price in Rate Chart.');
      }
    } else {
      setAutoPrice(0);
    }
  }, [currentItem, currentQuality, currentSize]);

  const loadData = () => {
    setItems(db.getItems());
    setQualities(db.getQualities());
    setSizes(db.getSizes());
  };

  const handleAddBillingItem = () => {
    if (!currentItem || !currentQuality || !currentSize) {
      toast.error('Please select Item, Quality, and Size');
      return;
    }

    const quantity = parseInt(currentQuantity);

    if (isNaN(quantity) || quantity <= 0) {
      toast.error('Please enter valid quantity');
      return;
    }

    if (autoPrice <= 0) {
      toast.error('Price not set. Please configure Rate Chart first.');
      return;
    }

    // Check stock availability
    const stockEntry = db.getStockEntry(currentItem, currentQuality, currentSize);
    if (!stockEntry || stockEntry.quantity < quantity) {
      const available = stockEntry?.quantity || 0;
      toast.error(`Insufficient stock! Available: ${available} units`);
      return;
    }

    const lineTotal = quantity * autoPrice;

    const newItem: BillingLineItem = {
      id: `temp-${Date.now()}`,
      itemId: currentItem,
      qualityId: currentQuality,
      sizeId: currentSize,
      quantity,
      sellingPrice: autoPrice,
      lineTotal,
    };

    setBillingItems([...billingItems, newItem]);
    
    // Reset form
    setCurrentItem('');
    setCurrentQuality('');
    setCurrentSize('');
    setCurrentQuantity('');
    setAutoPrice(0);

    toast.success('Item added to bill');
  };

  const handleRemoveBillingItem = (id: string) => {
    setBillingItems(billingItems.filter(item => item.id !== id));
  };

  const handleSaveBill = () => {
    if (billingItems.length === 0) {
      toast.error('Please add at least one item to the bill');
      return;
    }

    const totalAmount = billingItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const saleNumber = db.getNextSaleNumber();

    // Create sale
    const sale: Sale = {
      id: `sale-${Date.now()}`,
      saleNumber,
      date: new Date().toISOString(),
      totalAmount,
      customerName: customerName || undefined,
      notes: billNotes,
    };

    db.addSale(sale);

    // Add sale items and update stock
    billingItems.forEach(item => {
      const saleItem: SaleItem = {
        id: `sale-item-${Date.now()}-${Math.random()}`,
        saleId: sale.id,
        itemId: item.itemId,
        qualityId: item.qualityId,
        sizeId: item.sizeId,
        quantity: item.quantity,
        sellingPrice: item.sellingPrice,
        lineTotal: item.lineTotal,
      };

      db.addSaleItem(saleItem);

      // Update stock (reduce quantity)
      db.updateStockQuantity(item.itemId, item.qualityId, item.sizeId, -item.quantity);
    });

    toast.success(`Bill #${saleNumber} saved! Total: ₹${totalAmount.toFixed(2)}`);
    
    // Reset form
    setBillingItems([]);
    setCustomerName('');
    setBillNotes('');
  };

  const getBillTotal = () => {
    return billingItems.reduce((sum, item) => sum + item.lineTotal, 0);
  };

  const getAvailableStock = (itemId: string, qualityId: string, sizeId: string): number => {
    const stockEntry = db.getStockEntry(itemId, qualityId, sizeId);
    return stockEntry?.quantity || 0;
  };

  return (
    <div className="p-4 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Billing</h1>
        <p className="text-sm text-gray-600">Create new sales bill</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New Bill</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Customer Name (Optional)</Label>
              <Input
                placeholder="Enter customer name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Bill Number</Label>
              <Input value={db.getNextSaleNumber()} disabled className="bg-gray-100" />
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3">Add Items to Bill</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="space-y-2">
                <Label>Item</Label>
                <Select value={currentItem} onValueChange={setCurrentItem}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select item" />
                  </SelectTrigger>
                  <SelectContent>
                    {items.map(item => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Quality</Label>
                <Select value={currentQuality} onValueChange={setCurrentQuality}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select quality" />
                  </SelectTrigger>
                  <SelectContent>
                    {qualities.map(quality => (
                      <SelectItem key={quality.id} value={quality.id}>
                        {quality.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Size</Label>
                <Select value={currentSize} onValueChange={setCurrentSize}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    {sizes.map(size => (
                      <SelectItem key={size.id} value={size.id}>
                        {size.size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>
                  Price (Auto)
                  {currentItem && currentQuality && currentSize && (
                    <span className="text-xs ml-1 text-gray-500">
                      Stock: {getAvailableStock(currentItem, currentQuality, currentSize)}
                    </span>
                  )}
                </Label>
                <Input
                  type="number"
                  value={autoPrice || ''}
                  disabled
                  className="bg-gray-100"
                  placeholder="Auto-filled"
                />
              </div>

              <div className="space-y-2">
                <Label>Quantity</Label>
                <Input
                  type="number"
                  placeholder="Qty"
                  value={currentQuantity}
                  onChange={(e) => setCurrentQuantity(e.target.value)}
                />
              </div>
            </div>

            <div className="mt-3">
              <Button onClick={handleAddBillingItem} className="w-full md:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Add to Bill
              </Button>
            </div>
          </div>

          {billingItems.length > 0 && (
            <>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead>Quality</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {billingItems.map(item => (
                      <TableRow key={item.id}>
                        <TableCell>{db.getItemName(item.itemId)}</TableCell>
                        <TableCell>{db.getQualityName(item.qualityId)}</TableCell>
                        <TableCell>{db.getSizeValue(item.sizeId)}</TableCell>
                        <TableCell className="text-right">{item.quantity}</TableCell>
                        <TableCell className="text-right">₹{item.sellingPrice.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-semibold">₹{item.lineTotal.toFixed(2)}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveBillingItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="bg-gray-50">
                      <TableCell colSpan={5} className="text-right font-bold text-lg">
                        Grand Total:
                      </TableCell>
                      <TableCell className="text-right font-bold text-lg">
                        ₹{getBillTotal().toFixed(2)}
                      </TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>

              <div className="space-y-2">
                <Label>Notes (Optional)</Label>
                <Textarea
                  placeholder="Additional notes for this bill"
                  value={billNotes}
                  onChange={(e) => setBillNotes(e.target.value)}
                  rows={2}
                />
              </div>

              <Button onClick={handleSaveBill} className="w-full" size="lg">
                <Receipt className="h-4 w-4 mr-2" />
                Save Bill & Update Stock
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
