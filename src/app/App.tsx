import { useState, useEffect } from 'react';
import { Dashboard } from '@/app/components/Dashboard';
import { RateChart } from '@/app/components/RateChart';
import { Inventory } from '@/app/components/Inventory';
import { Billing } from '@/app/components/Billing';
import { Reports } from '@/app/components/Reports';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Toaster } from 'sonner';
import { LayoutDashboard, IndianRupee, Package, ShoppingCart, FileText } from 'lucide-react';
import { db } from '@/services/database';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    // Database connects automatically via Supabase client
    // No manual initialization needed
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-center" richColors />

      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-900">Uniform Shop ERP</h1>
              <p className="text-xs md:text-sm text-gray-600">Inventory & Billing Management System</p>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500">v1.0</div>
              <div className="text-xs text-gray-500">{new Date().toLocaleDateString('en-IN')}</div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* Tab Navigation */}
          <div className="bg-white border-b sticky top-[73px] md:top-[77px] z-40">
            <TabsList className="w-full grid grid-cols-5 h-auto rounded-none bg-transparent border-b-0">
              <TabsTrigger
                value="dashboard"
                className="flex flex-col gap-1 py-3 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600"
              >
                <LayoutDashboard className="h-5 w-5" />
                <span className="text-xs">Dashboard</span>
              </TabsTrigger>

              <TabsTrigger
                value="ratechart"
                className="flex flex-col gap-1 py-3 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600"
              >
                <IndianRupee className="h-5 w-5" />
                <span className="text-xs">Rates</span>
              </TabsTrigger>

              <TabsTrigger
                value="inventory"
                className="flex flex-col gap-1 py-3 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600"
              >
                <Package className="h-5 w-5" />
                <span className="text-xs">Stock</span>
              </TabsTrigger>

              <TabsTrigger
                value="billing"
                className="flex flex-col gap-1 py-3 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600"
              >
                <ShoppingCart className="h-5 w-5" />
                <span className="text-xs">Billing</span>
              </TabsTrigger>

              <TabsTrigger
                value="reports"
                className="flex flex-col gap-1 py-3 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600"
              >
                <FileText className="h-5 w-5" />
                <span className="text-xs">Reports</span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Tab Content */}
          <div className="bg-gray-50">
            <TabsContent value="dashboard" className="mt-0">
              <Dashboard />
            </TabsContent>

            <TabsContent value="ratechart" className="mt-0">
              <RateChart />
            </TabsContent>

            <TabsContent value="inventory" className="mt-0">
              <Inventory />
            </TabsContent>

            <TabsContent value="billing" className="mt-0">
              <Billing />
            </TabsContent>

            <TabsContent value="reports" className="mt-0">
              <Reports />
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t mt-8">
        <div className="container mx-auto px-4 py-4 text-center text-sm text-gray-600">
          <p>Uniform Shop ERP - Offline-First Inventory & Billing System</p>
          <p className="text-xs mt-1">All data stored locally in your browser</p>
        </div>
      </footer>
    </div>
  );
}
