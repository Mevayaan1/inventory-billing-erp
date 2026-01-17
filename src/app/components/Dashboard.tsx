import { useEffect, useState } from 'react';
import { db, StockEntry } from '@/services/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { toast } from 'sonner';
import { AlertCircle, Package, ShoppingCart, TrendingUp, RefreshCw } from 'lucide-react';
import { DebugPanel } from '@/app/components/DebugPanel';

interface DashboardStats {
  totalItems: number;
  totalStockUnits: number;
  lowStockCount: number;
  todaysSales: number;
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalItems: 0,
    totalStockUnits: 0,
    lowStockCount: 0,
    todaysSales: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async (): Promise<void> => {
    try {
      const stock = await db.getStock();
      
      if (!stock || !Array.isArray(stock)) {
        console.error('Stock data is invalid:', stock);
        return;
      }

      const totalQuantity = stock.reduce((sum, s) => sum + s.quantity, 0);
      const lowStockCount = stock.filter(s => s.quantity <= s.lowStockLimit).length;

      setStats({
        totalItems: stock.length,
        totalStockUnits: totalQuantity,
        lowStockCount,
        todaysSales: 0,
      });
    } catch (err) {
      console.error(err);
      toast.error('Failed to load stats');
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-gray-600">Uniform Shop ERP Overview</p>
        </div>
        <Button onClick={loadStats} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalItems}</div>
            <p className="text-xs text-muted-foreground">Unique SKUs in system</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Stock</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStockUnits}</div>
            <p className="text-xs text-muted-foreground">Units in inventory</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <AlertCircle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.lowStockCount}</div>
            <p className="text-xs text-muted-foreground">Items need reorder</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Sales</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.todaysSales.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Revenue today</p>
          </CardContent>
        </Card>
      </div>

      {/* Debug Panel */}
      <DebugPanel />
    </div>
  );
}