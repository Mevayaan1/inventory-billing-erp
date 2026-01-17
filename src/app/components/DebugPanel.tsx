import { useState } from 'react';
import { db } from '@/services/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';

export function DebugPanel() {
  const [dbStatus, setDbStatus] = useState<any>(null);

  const checkDatabase = () => {
    const status = {
      items: db.getItems().length,
      qualities: db.getQualities().length,
      sizes: db.getSizes().length,
      rateChart: db.getRateChart().length,
      stock: db.getStock().length,
      purchases: db.getPurchases().length,
      sales: db.getSales().length,
      
      itemsData: db.getItems(),
      qualitiesData: db.getQualities(),
      sizesData: db.getSizes(),
      rateChartData: db.getRateChart(),
      stockData: db.getStock(),
      
      localStorage: {
        keys: Object.keys(localStorage),
        total: localStorage.length
      }
    };
    
    setDbStatus(status);
    console.log('Database Status:', status);
  };

  const resetDatabase = () => {
    if (confirm('Are you sure you want to reset all data? This cannot be undone!')) {
      db.clearAll();
      db.initialize();
      alert('Database reset complete. Please refresh the page.');
      window.location.reload();
    }
  };

  const testPurchase = () => {
    // Test adding stock directly
    const testItem = db.getItems()[0];
    const testQuality = db.getQualities()[0];
    const testSize = db.getSizes()[0];
    
    if (!testItem || !testQuality || !testSize) {
      alert('Master data not found. Initialize database first.');
      return;
    }
    
    console.log('Testing stock update:', { testItem, testQuality, testSize });
    
    // Add 10 units
    db.updateStockQuantity(testItem.id, testQuality.id, testSize.id, 10);
    
    // Check if it was added
    const stockAfter = db.getStock();
    console.log('Stock after update:', stockAfter);
    
    alert(`Test purchase added. Check console for details.`);
    checkDatabase();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>🔧 Debug Panel</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2 flex-wrap">
          <Button onClick={checkDatabase} variant="outline">
            Check Database
          </Button>
          <Button onClick={testPurchase} variant="outline">
            Test Purchase
          </Button>
          <Button onClick={resetDatabase} variant="destructive">
            Reset Database
          </Button>
        </div>

        {dbStatus && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <div>Items: <Badge>{dbStatus.items}</Badge></div>
              <div>Qualities: <Badge>{dbStatus.qualities}</Badge></div>
              <div>Sizes: <Badge>{dbStatus.sizes}</Badge></div>
              <div>Rate Chart: <Badge>{dbStatus.rateChart}</Badge></div>
              <div>Stock Entries: <Badge>{dbStatus.stock}</Badge></div>
              <div>Purchases: <Badge>{dbStatus.purchases}</Badge></div>
              <div>Sales: <Badge>{dbStatus.sales}</Badge></div>
            </div>

            <div className="border-t pt-3">
              <div className="font-semibold mb-2">localStorage Keys:</div>
              <div className="text-xs space-y-1">
                {dbStatus.localStorage.keys.map((key: string) => (
                  <div key={key} className="font-mono bg-gray-100 p-1 rounded">
                    {key}
                  </div>
                ))}
              </div>
            </div>

            <details className="border-t pt-3">
              <summary className="font-semibold cursor-pointer">View Full Data (Click to expand)</summary>
              <pre className="text-xs bg-gray-100 p-2 rounded mt-2 overflow-auto max-h-96">
                {JSON.stringify(dbStatus, null, 2)}
              </pre>
            </details>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
