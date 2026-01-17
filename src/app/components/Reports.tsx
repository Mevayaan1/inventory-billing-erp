import { useEffect, useMemo, useState } from 'react';
import { db, StockEntry, Sale, SaleItem, Item, Quality, Size } from '@/services/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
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
import { FileText, TrendingDown, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export function Reports() {
  const [stock, setStock] = useState<StockEntry[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [saleItems, setSaleItems] = useState<SaleItem[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [qualities, setQualities] = useState<Quality[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  /* ---------------- Load Data ---------------- */

  const loadData = async () => {
    try {
      const [
        stock,
        sales,
        saleItems,
        items,
        qualities,
        sizes
      ] = await Promise.all([
        db.getStock(),
        db.getSales(),
        db.getSaleItems(),
        db.getItems(),
        db.getQualities(),
        db.getSizes(),
      ]);

      setStock(stock);
      setSales(sales);
      setSaleItems(saleItems);
      setItems(items);
      setQualities(qualities);
      setSizes(sizes);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load reports data');
    }
  };

  useEffect(() => {
    loadData();

    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);

    setToDate(today.toISOString().split('T')[0]);
    setFromDate(thirtyDaysAgo.toISOString().split('T')[0]);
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

  const filteredSales = sales.filter(s => {
    if (!fromDate || !toDate) return true;
    const d = s.date.split('T')[0];
    return d >= fromDate && d <= toDate;
  });

  const totalSalesAmount = filteredSales.reduce(
    (sum, s) => sum + s.totalAmount,
    0
  );

  const salesReport = filteredSales.map(sale => {
    const items = saleItems.filter(i => i.saleId === sale.id);
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    return { ...sale, items, itemCount };
  });

  const lowStockItems = stock.filter(s => s.quantity <= s.lowStockLimit);

  /* ---------------- UI ---------------- */

  return (
    <div className="p-4 space-y-6">
      <h1 className="text-2xl font-bold">Reports & Analytics</h1>

      <Tabs defaultValue="stock">
        <TabsList className="grid grid-cols-4">
          <TabsTrigger value="stock">Stock</TabsTrigger>
          <TabsTrigger value="sales">Sales</TabsTrigger>
          <TabsTrigger value="lowstock">Low Stock</TabsTrigger>
          <TabsTrigger value="summary">Summary</TabsTrigger>
        </TabsList>

        {/* STOCK */}
        <TabsContent value="stock">
          <Card>
            <CardHeader>
              <CardTitle>Stock Report</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableBody>
                  {stock.map(s => (
                    <TableRow key={s.id}>
                      <TableCell>{itemMap[s.itemId]}</TableCell>
                      <TableCell>{qualityMap[s.qualityId]}</TableCell>
                      <TableCell>{sizeMap[s.sizeId]}</TableCell>
                      <TableCell className="text-right">{s.quantity}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SALES */}
        <TabsContent value="sales">
          <Card>
            <CardHeader>
              <CardTitle>Sales Report</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-4">
                ₹{totalSalesAmount.toFixed(2)}
              </div>

              {salesReport.map(sale => (
                <Card key={sale.id} className="mb-3">
                  <CardContent>
                    <div className="font-bold">
                      Bill #{sale.saleNumber} — ₹{sale.totalAmount}
                    </div>
                    <div className="text-sm text-gray-600">
                      {sale.itemCount} items
                    </div>
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* LOW STOCK */}
        <TabsContent value="lowstock">
          <Card>
            <CardHeader>
              <CardTitle>Low Stock</CardTitle>
            </CardHeader>
            <CardContent>
              {lowStockItems.map(s => (
                <div key={s.id} className="flex justify-between">
                  <span>{itemMap[s.itemId]}</span>
                  <Badge variant="destructive">{s.quantity}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* SUMMARY */}
        <TabsContent value="summary">
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent>
              Total Products: {items.length}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
