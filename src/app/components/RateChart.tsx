import { useEffect, useState } from 'react';
import { db, Item, Quality, Size, RateChartEntry } from '@/services/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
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
import { Save, Edit2 } from 'lucide-react';

export function RateChart() {
  const [items, setItems] = useState<Item[]>([]);
  const [qualities, setQualities] = useState<Quality[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [rateChart, setRateChart] = useState<RateChartEntry[]>([]);

  const [selectedItem, setSelectedItem] = useState<string>('');
  const [selectedQuality, setSelectedQuality] = useState<string>('');
  const [prices, setPrices] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setItems(db.getItems());
    setQualities(db.getQualities());
    setSizes(db.getSizes());
    setRateChart(db.getRateChart());
  };

  const handleSavePrices = () => {
    if (!selectedItem || !selectedQuality) {
      toast.error('Please select Item and Quality');
      return;
    }

    console.log('Saving prices for:', { selectedItem, selectedQuality });
    console.log('Prices to save:', prices);

    const updatedEntries: RateChartEntry[] = [];

    sizes.forEach(size => {
      const key = size.id;
      const price = prices[key];

      if (price && price > 0) {
        const existingEntry = db.getRateChartEntry(selectedItem, selectedQuality, size.id);
        
        const entry: RateChartEntry = {
          id: existingEntry?.id || `rate-${Date.now()}-${size.id}`,
          itemId: selectedItem,
          qualityId: selectedQuality,
          sizeId: size.id,
          sellingPrice: price,
        };

        console.log('Updating rate chart entry:', entry);
        db.updateRateChartEntry(entry);
        updatedEntries.push(entry);
      }
    });

    if (updatedEntries.length > 0) {
      console.log('Total entries saved:', updatedEntries.length);
      toast.success(`Saved ${updatedEntries.length} price entries`);
      loadData();
      setPrices({});
    } else {
      toast.error('Please enter at least one price');
    }
  };

  const handleLoadExistingPrices = () => {
    if (!selectedItem || !selectedQuality) {
      toast.error('Please select Item and Quality');
      return;
    }

    const newPrices: { [key: string]: number } = {};
    
    sizes.forEach(size => {
      const entry = db.getRateChartEntry(selectedItem, selectedQuality, size.id);
      if (entry) {
        newPrices[size.id] = entry.sellingPrice;
      }
    });

    setPrices(newPrices);
    
    if (Object.keys(newPrices).length > 0) {
      toast.success('Loaded existing prices');
    } else {
      toast.info('No existing prices found');
    }
  };

  const handlePriceChange = (sizeId: string, value: string) => {
    const price = parseFloat(value);
    setPrices(prev => ({
      ...prev,
      [sizeId]: isNaN(price) ? 0 : price,
    }));
  };

  // Get all rate chart entries grouped by item and quality
  const getRateChartSummary = () => {
    const summary: { [key: string]: RateChartEntry[] } = {};
    
    rateChart.forEach(entry => {
      const key = `${entry.itemId}-${entry.qualityId}`;
      if (!summary[key]) {
        summary[key] = [];
      }
      summary[key].push(entry);
    });

    return summary;
  };

  const summary = getRateChartSummary();

  return (
    <div className="p-4 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Rate Chart Management</h1>
        <p className="text-sm text-gray-600">Set selling prices for each Item + Quality + Size combination</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Set Prices</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Select Item</Label>
              <Select value={selectedItem} onValueChange={setSelectedItem}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose item" />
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
              <Label>Select Quality</Label>
              <Select value={selectedQuality} onValueChange={setSelectedQuality}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose quality" />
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
          </div>

          {selectedItem && selectedQuality && (
            <>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleLoadExistingPrices}>
                  <Edit2 className="h-4 w-4 mr-2" />
                  Load Existing Prices
                </Button>
              </div>

              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3">Size-wise Selling Prices</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {sizes.map(size => (
                    <div key={size.id} className="space-y-1">
                      <Label className="text-xs">Size {size.size}</Label>
                      <Input
                        type="number"
                        placeholder="₹ Price"
                        value={prices[size.id] || ''}
                        onChange={(e) => handlePriceChange(size.id, e.target.value)}
                        className="h-9"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <Button onClick={handleSavePrices} className="w-full md:w-auto">
                <Save className="h-4 w-4 mr-2" />
                Save All Prices
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current Rate Chart</CardTitle>
        </CardHeader>
        <CardContent>
          {Object.keys(summary).length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">
              No prices set yet. Use the form above to add prices.
            </p>
          ) : (
            <div className="space-y-6">
              {Object.entries(summary).map(([key, entries]) => {
                const [itemId, qualityId] = key.split('-');
                const itemName = db.getItemName(itemId);
                const qualityName = db.getQualityName(qualityId);

                return (
                  <div key={key} className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-3">
                      {itemName} - {qualityName}
                    </h3>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Size</TableHead>
                            <TableHead className="text-right">Selling Price</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {entries
                            .sort((a, b) => db.getSizeValue(a.sizeId) - db.getSizeValue(b.sizeId))
                            .map(entry => (
                              <TableRow key={entry.id}>
                                <TableCell>{db.getSizeValue(entry.sizeId)}</TableCell>
                                <TableCell className="text-right">₹{entry.sellingPrice.toFixed(2)}</TableCell>
                              </TableRow>
                            ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}