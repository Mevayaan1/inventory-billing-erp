import { supabase } from '../lib/supabase';

/* =======================
   Interfaces (UNCHANGED)
======================= */

export interface Item {
  id: string;
  name: string;
}

export interface Quality {
  id: string;
  name: string;
}

export interface Size {
  id: string;
  size: number;
}

export interface RateChartEntry {
  id: string;
  itemId: string;
  qualityId: string;
  sizeId: string;
  sellingPrice: number;
}

export interface StockEntry {
  id: string;
  itemId: string;
  qualityId: string;
  sizeId: string;
  quantity: number;
  lowStockLimit: number;
}

export interface PurchaseOrder {
  id: string;
  date: string;
  totalAmount: number;
  notes: string;
}

export interface PurchaseItem {
  id: string;
  purchaseOrderId: string;
  itemId: string;
  qualityId: string;
  sizeId: string;
  quantity: number;
  costPrice: number;
}

export interface Sale {
  id: string;
  saleNumber: string;
  date: string;
  totalAmount: number;
  customerName?: string;
  notes: string;
}

export interface SaleItem {
  id: string;
  saleId: string;
  itemId: string;
  qualityId: string;
  sizeId: string;
  quantity: number;
  sellingPrice: number;
  lineTotal: number;
}

/* =======================
   Database Service
======================= */

class DatabaseService {

  /* ---------- Items ---------- */

  async getItems(): Promise<Item[]> {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('name');

    if (error) throw error;
    return data!;
  }

  async addItem(name: string): Promise<Item> {
    const { data, error } = await supabase
      .from('items')
      .insert({ name })
      .select()
      .single();

    if (error) throw error;
    return data!;
  }

  /* ---------- Qualities ---------- */

  async getQualities(): Promise<Quality[]> {
    const { data, error } = await supabase.from('qualities').select('*');
    if (error) throw error;
    return data!;
  }

  /* ---------- Sizes ---------- */

  async getSizes(): Promise<Size[]> {
    const { data, error } = await supabase.from('sizes').select('*').order('size');
    if (error) throw error;
    return data!;
  }

  /* ---------- Rate Chart ---------- */

  async getRateChart(): Promise<RateChartEntry[]> {
    const { data, error } = await supabase.from('rate_chart').select('*');
    if (error) throw error;

    return data!.map(r => ({
      id: r.id,
      itemId: r.item_id,
      qualityId: r.quality_id,
      sizeId: r.size_id,
      sellingPrice: r.selling_price
    }));
  }

  async updateRateChartEntry(entry: RateChartEntry) {
    const { error } = await supabase
      .from('rate_chart')
      .upsert({
        item_id: entry.itemId,
        quality_id: entry.qualityId,
        size_id: entry.sizeId,
        selling_price: entry.sellingPrice
      });

    if (error) throw error;
  }

  /* ---------- Stock ---------- */

  async getStock(): Promise<StockEntry[]> {
    const { data, error } = await supabase.from('stock_entries').select('*');
    if (error) throw error;

    return data!.map(s => ({
      id: s.id,
      itemId: s.item_id,
      qualityId: s.quality_id,
      sizeId: s.size_id,
      quantity: s.quantity,
      lowStockLimit: s.low_stock_limit
    }));
  }

  async updateStockQuantity(
    itemId: string,
    qualityId: string,
    sizeId: string,
    delta: number
  ) {
    const { data: existing } = await supabase
      .from('stock_entries')
      .select('*')
      .eq('item_id', itemId)
      .eq('quality_id', qualityId)
      .eq('size_id', sizeId)
      .single();

    if (existing) {
      const { error } = await supabase
        .from('stock_entries')
        .update({ quantity: existing.quantity + delta })
        .eq('id', existing.id);

      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('stock_entries')
        .insert({
          item_id: itemId,
          quality_id: qualityId,
          size_id: sizeId,
          quantity: delta,
          low_stock_limit: 5
        });

      if (error) throw error;
    }
  }

  async updateStockEntry(entry: StockEntry): Promise<void> {
    const { error } = await supabase
      .from('stock_entries')
      .update({
        low_stock_limit: entry.lowStockLimit
      })
      .eq('id', entry.id);

    if (error) throw error;
  }

  /* ---------- Purchases ---------- */

  async addPurchase(order: Omit<PurchaseOrder, 'id'>): Promise<PurchaseOrder> {
    const { data, error } = await supabase
      .from('purchase_orders')
      .insert({
        date: order.date,
        total_amount: order.totalAmount,
        notes: order.notes
      })
      .select()
      .single();

    if (error) throw error;
    return {
      id: data.id,
      date: data.date,
      totalAmount: data.total_amount,
      notes: data.notes
    };
  }

  async addPurchaseItem(item: Omit<PurchaseItem, 'id'>) {
    const { error } = await supabase.from('purchase_items').insert({
      purchase_order_id: item.purchaseOrderId,
      item_id: item.itemId,
      quality_id: item.qualityId,
      size_id: item.sizeId,
      quantity: item.quantity,
      cost_price: item.costPrice
    });

    if (error) throw error;
  }

  /* ---------- Sales ---------- */

  async getNextSaleNumber(): Promise<string> {
    const year = new Date().getFullYear();

    const { count } = await supabase
      .from('sales')
      .select('*', { count: 'exact', head: true })
      .like('sale_number', `${year}%`);

    return `${year}${String((count ?? 0) + 1).padStart(4, '0')}`;
  }

  async addSale(sale: Omit<Sale, 'id'>): Promise<Sale> {
    const { data, error } = await supabase
      .from('sales')
      .insert({
        sale_number: sale.saleNumber,
        date: sale.date,
        total_amount: sale.totalAmount,
        customer_name: sale.customerName,
        notes: sale.notes
      })
      .select()
      .single();

    if (error) throw error;
    return {
      id: data.id,
      saleNumber: data.sale_number,
      date: data.date,
      totalAmount: data.total_amount,
      customerName: data.customer_name,
      notes: data.notes
    };
  }

  async getSales(): Promise<Sale[]> {
  const { data, error } = await supabase
    .from('sales')
    .select('*')
    .order('date', { ascending: false });

  if (error) throw error;

  return data!.map(s => ({
    id: s.id,
    saleNumber: s.sale_number,
    date: s.date,
    totalAmount: s.total_amount,
    customerName: s.customer_name,
    notes: s.notes,
  }));
}

async getSaleItems(): Promise<SaleItem[]> {
  const { data, error } = await supabase
    .from('sale_items')
    .select('*');

  if (error) throw error;

  return data!.map(i => ({
    id: i.id,
    saleId: i.sale_id,
    itemId: i.item_id,
    qualityId: i.quality_id,
    sizeId: i.size_id,
    quantity: i.quantity,
    sellingPrice: i.selling_price,
    lineTotal: i.line_total,
  }));
}

  async addSaleItem(item: Omit<SaleItem, 'id'>) {
    const { error } = await supabase.from('sale_items').insert({
      sale_id: item.saleId,
      item_id: item.itemId,
      quality_id: item.qualityId,
      size_id: item.sizeId,
      quantity: item.quantity,
      selling_price: item.sellingPrice,
      line_total: item.lineTotal
    });

    if (error) throw error;
  }
}

export const db = new DatabaseService();
