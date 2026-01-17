import { useEffect, useMemo, useState } from 'react';
import { db, Item, Quality, Size, StockEntry } from '@/services/database';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Badge } from '@/app/components/ui/badge';
import { toast } from 'sonner';
import { Plus, Package, AlertTriangle, Trash2 } from 'lucide-react';

interface PurchaseLineItem {
  id: string; // UI-only
  itemId: string;
  qualityId: string;
  sizeId: string;
  quantity: number;
  costPrice: number;
}

export function Inventory() {
  const [items, setItems] = useState<Item[]>([]);
  const [qualities, setQualities] = useState<Quality[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [stock, setStock] = useState<StockEntry[]>([]);

  const [purchaseItems, setPurchaseItems] = useState<PurchaseLineItem[]>([]);
  const [currentItem, setCurrentItem] = useState('');
  const [currentQuality, setCurrentQuality] = useState('');
  const [currentSize, setCurrentSize] = useState('');
  const [currentQuantity, setCurrentQuantity] = useState('');
  const [currentCostPrice, setCurrentCostPrice] = useState('');
  const [purchaseNotes, setPurchaseNotes] = useState('');

  /* ---------------- Load Data ---------------- */

  const loadData = async () => {
    try {
      const [items, qualities, sizes, stock] = await Promise.all([
        db.getItems(),
        db.getQualities(),
        db.getSizes(),
        db.getStock(),
      ]);

      setItems(items);
      setQualities(qualities);
      setSizes(sizes);
      setStock(stock);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load inventory data');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  /* ---------------- Lookup Maps ---------------- */

  const itemMap = useMemo(
    () => Object.fromEntries(items.map(i => [i.id, i.name])),
    [items]
  );

  const qualityMap = useMemo(
    () => Object.fromEntries(qualities.map(q => [q.id, q.name])),
    [qualities]
  );

  const sizeMap = useMemo(
    () => Object.fromEntries(sizes.map(s => [s.id, s.size])),
    [sizes]
  );

  /* ---------------- Helpers ---------------- */

  const getPurchaseTotal = () =>
    purchaseItems.reduce((sum, i) => sum + i.quantity * i.costPrice, 0);

  const lowStockItems = stock.filter(s => s.quantity <= s.lowStockLimit);

  /* ---------------- Purchase Logic ---------------- */

  const handleAddPurchaseItem = () => {
    if (!currentItem || !currentQuality || !currentSize) {
      toast.error('Select item, quality and size');
      return;
    }

    const quantity = Number(currentQuantity);
    const costPrice = Number(currentCostPrice);

    if (quantity <= 0 || costPrice <= 0) {
      toast.error('Invalid quantity or price');
      return;
    }

    setPurchaseItems(prev => [
      ...prev,
      {
        id: `ui-${Date.now()}`,
        itemId: currentItem,
        qualityId: currentQuality,
        sizeId: currentSize,
        quantity,
        costPrice,
      },
    ]);

    setCurrentItem('');
    setCurrentQuality('');
    setCurrentSize('');
    setCurrentQuantity('');
    setCurrentCostPrice('');
  };

  const handleRemovePurchaseItem = (id: string) => {
    setPurchaseItems(prev => prev.filter(i => i.id !== id));
  };

  const handleSavePurchase = async () => {
    if (purchaseItems.length === 0) {
      toast.error('Add items first');
      return;
    }

    try {
      const totalAmount = getPurchaseTotal();

      const purchase = await db.addPurchase({
        date: new Date().toISOString(),
        totalAmount,
        notes: purchaseNotes,
      });

      if (!purchase?.id) {
        throw new Error('Purchase creation failed');
      }


      for (const item of purchaseItems) {
        await db.addPurchaseItem({
          purchaseOrderId: purchase.id,
          itemId: item.itemId,
          qualityId: item.qualityId,
          sizeId: item.sizeId,
          quantity: item.quantity,
          costPrice: item.costPrice,
        });

        await db.updateStockQuantity(
          item.itemId,
          item.qualityId,
          item.sizeId,
          item.quantity
        );
      }

      toast.success(`Purchase saved (₹${totalAmount.toFixed(2)})`);
      setPurchaseItems([]);
      setPurchaseNotes('');
      await loadData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to save purchase');
    }
  };

  const handleUpdateLowStockLimit = async (id: string, value: string) => {
    const limit = Number(value);
    if (limit < 0) return;

    const entry = stock.find(s => s.id === id);
    if (!entry) return;

    try {
      await db.updateStockEntry({ ...entry, lowStockLimit: limit });
      await loadData();
      toast.success('Low stock limit updated');
    } catch {
      toast.error('Update failed');
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <div className="p-4 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Inventory Management</h1>
        <p className="text-sm text-gray-600">Manage stock and purchases</p>
      </div>

      <Tabs defaultValue="purchase">
        <TabsList className="grid grid-cols-3">
          <TabsTrigger value="purchase">Purchase</TabsTrigger>
          <TabsTrigger value="stock">Stock</TabsTrigger>
          <TabsTrigger value="lowstock">Low Stock</TabsTrigger>
        </TabsList>

        {/* PURCHASE */}
        <TabsContent value="purchase">
          <Card>
            <CardHeader>
              <CardTitle>Add Purchase</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Select value={currentItem} onValueChange={setCurrentItem}>
                  <SelectTrigger><SelectValue placeholder="Item" /></SelectTrigger>
                  <SelectContent>
                    {items.map(i => (
                      <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={currentQuality} onValueChange={setCurrentQuality}>
                  <SelectTrigger><SelectValue placeholder="Quality" /></SelectTrigger>
                  <SelectContent>
                    {qualities.map(q => (
                      <SelectItem key={q.id} value={q.id}>{q.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={currentSize} onValueChange={setCurrentSize}>
                  <SelectTrigger><SelectValue placeholder="Size" /></SelectTrigger>
                  <SelectContent>
                    {sizes.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.size}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Input placeholder="Qty" type="number" value={currentQuantity} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCurrentQuantity(e.target.value)} />
                <Input placeholder="Cost" type="number" value={currentCostPrice} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCurrentCostPrice(e.target.value)} />

                <Button onClick={handleAddPurchaseItem}>
                  <Plus className="h-4 w-4 mr-2" /> Add
                </Button>
              </div>

              {purchaseItems.length > 0 && (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Quality</TableHead>
                        <TableHead>Size</TableHead>
                        <TableHead className="text-right">Qty</TableHead>
                        <TableHead className="text-right">Cost</TableHead>
                        <TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {purchaseItems.map(p => (
                        <TableRow key={p.id}>
                          <TableCell>{itemMap[p.itemId]}</TableCell>
                          <TableCell>{qualityMap[p.qualityId]}</TableCell>
                          <TableCell>{sizeMap[p.sizeId]}</TableCell>
                          <TableCell className="text-right">{p.quantity}</TableCell>
                          <TableCell className="text-right">₹{p.costPrice}</TableCell>
                          <TableCell>
                            <Button size="sm" variant="ghost" onClick={() => handleRemovePurchaseItem(p.id)}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  <Textarea
                    value={purchaseNotes}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                      setPurchaseNotes(e.target.value)
                    }
                  />

                  <Button size="lg" onClick={handleSavePurchase}>
                    <Package className="h-4 w-4 mr-2" /> Save Purchase
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* STOCK */}
        <TabsContent value="stock">
          <Card>
            <CardHeader>
              <CardTitle>Current Stock</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Quality</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Low Stock Limit</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stock.map(s => (
                    <TableRow key={s.id}>
                      <TableCell>{itemMap[s.itemId]}</TableCell>
                      <TableCell>{qualityMap[s.qualityId]}</TableCell>
                      <TableCell>{sizeMap[s.sizeId]}</TableCell>
                      <TableCell className="text-right">{s.quantity}</TableCell>
                      <TableCell className="text-right">
                        <Input
                          type="number"
                          value={s.lowStockLimit}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            handleUpdateLowStockLimit(s.id, e.target.value)
                          }
                          placeholder="Low stock limit"
                          className="w-24"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* LOW STOCK */}
        <TabsContent value="lowstock">
          <Card>
            <CardHeader>
              <CardTitle className="flex gap-2 items-center">
                <AlertTriangle className="text-orange-500" /> Low Stock
              </CardTitle>
            </CardHeader>
            <CardContent>
              {lowStockItems.length === 0 ? (
                <p className="text-sm text-gray-500">No low stock items</p>
              ) : (
                <Table>
                  <TableBody>
                    {lowStockItems.map(s => (
                      <TableRow key={s.id}>
                        <TableCell>{itemMap[s.itemId]}</TableCell>
                        <TableCell>{qualityMap[s.qualityId]}</TableCell>
                        <TableCell>{sizeMap[s.sizeId]}</TableCell>
                        <TableCell className="text-red-600 font-bold text-right">
                          {s.quantity}
                        </TableCell>
                        <TableCell className="text-right">{s.lowStockLimit}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
