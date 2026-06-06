import { createClient } from '@supabase/supabase-js';

// ─── Supabase Client ─────────────────────────────────────────────────────────
// Credentials are loaded from .env (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)
// Falls back to localStorage config if env vars are absent (for manual override).
const STORAGE_PREFIX = 'vendorbridge_';
const CONFIG_KEY = STORAGE_PREFIX + 'supabase_config';

function buildClient() {
  // 1. Try Vite env vars (set in .env)
  const envUrl = import.meta.env.VITE_SUPABASE_URL;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (envUrl && envKey) {
    return createClient(envUrl, envKey);
  }
  // 2. Try saved config in localStorage (manual override via settings modal)
  try {
    const saved = localStorage.getItem(CONFIG_KEY);
    if (saved) {
      const { url, key } = JSON.parse(saved);
      if (url && key) return createClient(url, key);
    }
  } catch (_) {}
  return null;
}

// ─── Pre-seeded Demo Data (LocalStorage fallback only) ───────────────────────
const DEFAULT_PROFILES = [
  { id: 'usr-admin', username: 'admin', password: 'password', full_name: 'Admin User', role: 'admin', email: 'admin@vendorbridge.com', phone: '+123456789', country: 'US', additional_info: 'System administrator account', created_at: new Date().toISOString() },
  { id: 'usr-procurement', username: 'procurement', password: 'password', full_name: 'Sarah Jenkins', role: 'procurement_officer', email: 'sarah.j@vendorbridge.com', phone: '+198765432', country: 'CA', additional_info: 'Senior Procurement Officer', created_at: new Date().toISOString() },
  { id: 'usr-manager', username: 'manager', password: 'password', full_name: 'Robert Davis', role: 'manager', email: 'robert.d@vendorbridge.com', phone: '+144556677', country: 'UK', additional_info: 'Finance Manager & Approver', created_at: new Date().toISOString() },
  { id: 'usr-vendor-acme', username: 'vendor_acme', password: 'password', full_name: 'Acme Logistics Rep', role: 'vendor', email: 'sarah.j@acme.com', phone: '+91987654', country: 'IN', additional_info: 'Primary representative for Acme Corp Logistics', created_at: new Date().toISOString() },
  { id: 'usr-vendor-techsys', username: 'vendor_techsys', password: 'password', full_name: 'Michael Chen', role: 'vendor', email: 'm.chen@techsys.net', phone: '+114455', country: 'US', additional_info: 'Account lead for TechSys Hardware', created_at: new Date().toISOString() },
  { id: 'usr-vendor-officesupplies', username: 'vendor_office', password: 'password', full_name: 'David Miller', role: 'vendor', email: 'contact@officesupplies.com', phone: '+913388', country: 'IN', additional_info: 'Support Desk Office Supplies Ltd', created_at: new Date().toISOString() },
  { id: 'usr-vendor-infa', username: 'vendor_infa', password: 'password', full_name: 'Jane Watson', role: 'vendor', email: 'contact@infasupplies.com', phone: '+914422', country: 'IN', additional_info: 'Sales Representative Infa Supplies', created_at: new Date().toISOString() },
];
const DEFAULT_VENDORS = [
  { id: 'ven-acme', vendor_name: 'Acme Corp Logistics', category: 'Logistics & Freight', gst_number: 'GST-892374-IN', contact_person: 'Sarah Jenkins', email: 'sarah.j@acme.com', phone: '+91987654', address: '123 Cargo Hub, New Delhi', status: 'active', rating: 4, profile_id: 'usr-vendor-acme', created_at: new Date().toISOString() },
  { id: 'ven-techsys', vendor_name: 'TechSys Hardware', category: 'IT Infrastructure', gst_number: 'GST-114455-US', contact_person: 'Michael Chen', email: 'm.chen@techsys.net', phone: '+114455', address: '42 Silicon Valley, San Jose, CA', status: 'pending', rating: 0, profile_id: 'usr-vendor-techsys', created_at: new Date().toISOString() },
  { id: 'ven-officesupplies', vendor_name: 'Office Supplies Ltd', category: 'Office Supplies', gst_number: 'GST-338822-IN', contact_person: 'David Miller', email: 'contact@officesupplies.com', phone: '+913388', address: 'Block C, Nehru Place, New Delhi', status: 'active', rating: 5, profile_id: 'usr-vendor-officesupplies', created_at: new Date().toISOString() },
  { id: 'ven-infa', vendor_name: 'Infa Supplies', category: 'Furniture', gst_number: 'GST-442299-IN', contact_person: 'Jane Watson', email: 'contact@infasupplies.com', phone: '+914422', address: 'Southend Ring Road, Bangalore', status: 'active', rating: 3, profile_id: 'usr-vendor-infa', created_at: new Date().toISOString() }
];
const DEFAULT_RFQS = [
  { id: 'rfq-2026-001', title: 'RFQ: Office furniture procurement q2', description: 'Procurement of ergonomic mesh chairs and motorized standing desks for our expansion floor.', quantity: 50, deadline: '2026-06-20', status: 'open', assigned_vendors: ['ven-acme', 'ven-infa', 'ven-officesupplies'], items: [{ id: 1, product_name: 'Ergonomic Mesh Chairs', qty: 30, unit: 'pcs' }, { id: 2, product_name: 'Motorized Standing Desks', qty: 20, unit: 'pcs' }], created_at: new Date().toISOString() },
  { id: 'rfq-2023-089', title: 'RFQ: Office Supplies Q3', description: 'Quarterly general office stationeries replenishment.', quantity: 150, deadline: '2026-07-15', status: 'open', assigned_vendors: ['ven-officesupplies'], items: [{ id: 1, product_name: 'Premium Paper Reams (A4)', qty: 100, unit: 'reams' }, { id: 2, product_name: 'Gel Pens Box (Blue/Black)', qty: 50, unit: 'boxes' }], created_at: new Date().toISOString() }
];
const DEFAULT_QUOTATIONS = [
  { id: 'q-001', rfq_id: 'rfq-2026-001', vendor_id: 'ven-infa', price: 13900, delivery_days: 10, notes: 'Ready for immediate dispatch. Standing desks carry a 3-year warranty.', status: 'submitted', items: [{ rfq_item_id: 1, unit_price: 280, total_price: 8400 }, { rfq_item_id: 2, unit_price: 275, total_price: 5500 }], created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 'q-002', rfq_id: 'rfq-2026-001', vendor_id: 'ven-officesupplies', price: 15400, delivery_days: 15, notes: 'Premium grade wood surfaces for standing desks. Includes delivery.', status: 'submitted', items: [{ rfq_item_id: 1, unit_price: 320, total_price: 9600 }, { rfq_item_id: 2, unit_price: 290, total_price: 5800 }], created_at: new Date(Date.now() - 43200000).toISOString() },
  { id: 'q-003', rfq_id: 'rfq-2026-001', vendor_id: 'ven-acme', price: 12500, delivery_days: 18, notes: 'Volume discount applied. Eco-friendly packaging used.', status: 'submitted', items: [{ rfq_item_id: 1, unit_price: 250, total_price: 7500 }, { rfq_item_id: 2, unit_price: 250, total_price: 5000 }], created_at: new Date(Date.now() - 10000000).toISOString() }
];
const DEFAULT_APPROVALS = [];
const DEFAULT_POS = [];
const DEFAULT_INVOICES = [];
const DEFAULT_LOGS = [
  { id: 'log-1', username: 'Sarah Jenkins', action: 'Created RFQ: Office furniture procurement q2', timestamp: new Date(Date.now() - 7200000).toISOString() },
  { id: 'log-2', username: 'System', action: 'New vendor registration: Infa Supplies pending review', timestamp: new Date(Date.now() - 14400000).toISOString() },
  { id: 'log-3', username: 'Sarah Jenkins', action: 'Assigned 3 vendors to RFQ: Office furniture procurement q2', timestamp: new Date(Date.now() - 7100000).toISOString() }
];

// ─── LocalStorage Helper (offline fallback) ───────────────────────────────────
class LocalDB {
  constructor() {
    this.initTable('profiles', DEFAULT_PROFILES);
    this.initTable('vendors', DEFAULT_VENDORS);
    this.initTable('rfqs', DEFAULT_RFQS);
    this.initTable('quotations', DEFAULT_QUOTATIONS);
    this.initTable('approvals', DEFAULT_APPROVALS);
    this.initTable('purchase_orders', DEFAULT_POS);
    this.initTable('invoices', DEFAULT_INVOICES);
    this.initTable('activity_logs', DEFAULT_LOGS);
  }
  initTable(name, data) {
    const key = STORAGE_PREFIX + name;
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data));
  }
  read(name) { return JSON.parse(localStorage.getItem(STORAGE_PREFIX + name) || '[]'); }
  write(name, data) { localStorage.setItem(STORAGE_PREFIX + name, JSON.stringify(data)); }
  insert(name, row) {
    const data = this.read(name);
    const newRow = { id: row.id || `${name.substring(0,3)}-${Date.now()}`, ...row, created_at: new Date().toISOString() };
    data.push(newRow);
    this.write(name, data);
    return newRow;
  }
  update(name, id, updates) {
    const data = this.read(name);
    const idx = data.findIndex(i => i.id === id);
    if (idx !== -1) { data[idx] = { ...data[idx], ...updates }; this.write(name, data); return data[idx]; }
    return null;
  }
}
const localDB = new LocalDB();

// ─── Main Database Manager ────────────────────────────────────────────────────
class DBManager {
  constructor() {
    this.supabase = buildClient();
    this.useSupabase = !!this.supabase;
    if (this.useSupabase) {
      console.info('%c[VendorBridge] ✅ Supabase connected', 'color: #6ee7b7; font-weight: bold;');
    } else {
      console.warn('[VendorBridge] ⚠️ Running in offline / LocalStorage mode');
    }
  }

  // Allow the config modal to update credentials at runtime
  saveConfig(url, key) {
    if (url && key) {
      localStorage.setItem(CONFIG_KEY, JSON.stringify({ url, key }));
      this.supabase = createClient(url, key);
      this.useSupabase = true;
    } else {
      localStorage.removeItem(CONFIG_KEY);
      this.supabase = null;
      this.useSupabase = false;
    }
  }

  isSupabaseConnected() { return this.useSupabase; }

  // ── Auth ──────────────────────────────────────────────────────────────────
  async login(username, password) {
    if (this.useSupabase) {
      try {
        const { data, error } = await this.supabase
          .from('profiles')
          .select('*')
          .eq('username', username)
          .single();
        if (error || !data) return { user: null, error: 'User not found. Check username.' };
        if (data.password !== password) return { user: null, error: 'Incorrect password.' };
        localStorage.setItem(STORAGE_PREFIX + 'current_user', JSON.stringify(data));
        this.logActivity(data.full_name, 'Logged in to the portal');
        return { user: data, error: null };
      } catch (err) {
        return { user: null, error: err.message };
      }
    }
    const profiles = localDB.read('profiles');
    const user = profiles.find(p => p.username === username && p.password === password);
    if (user) {
      localStorage.setItem(STORAGE_PREFIX + 'current_user', JSON.stringify(user));
      this.logActivity(user.full_name, 'Logged in to the portal');
      return { user, error: null };
    }
    return { user: null, error: 'Invalid username or password' };
  }

  async signup(username, password, profileData) {
    if (this.useSupabase) {
      try {
        const { data: existing } = await this.supabase
          .from('profiles').select('id').eq('username', username);
        if (existing && existing.length > 0) throw new Error('Username already exists');

        const newProfile = {
          id: crypto.randomUUID(), username, password,
          full_name: profileData.fullName, role: profileData.role,
          email: profileData.email, phone: profileData.phone,
          country: profileData.country, additional_info: profileData.additionalInfo,
          created_at: new Date().toISOString()
        };
        const { data, error } = await this.supabase
          .from('profiles').insert([newProfile]).select().single();
        if (error) throw error;

        if (profileData.role === 'vendor') {
          await this.supabase.from('vendors').insert([{
            id: crypto.randomUUID(),
            vendor_name: profileData.fullName + ' Enterprises',
            category: profileData.category || 'Office Supplies',
            gst_number: profileData.gstNumber || 'GST-PENDING-' + Date.now(),
            contact_person: profileData.fullName,
            email: profileData.email, phone: profileData.phone,
            address: profileData.address || '', status: 'pending', rating: 0,
            profile_id: newProfile.id
          }]);
        }
        return { user: data, error: null };
      } catch (err) {
        return { user: null, error: err.message };
      }
    }
    // LocalStorage fallback
    const profiles = localDB.read('profiles');
    if (profiles.some(p => p.username === username)) return { user: null, error: 'Username already exists' };
    const id = 'usr-' + Date.now();
    const newProfile = { id, username, password, full_name: profileData.fullName, role: profileData.role, email: profileData.email, phone: profileData.phone, country: profileData.country, additional_info: profileData.additionalInfo, created_at: new Date().toISOString() };
    localDB.insert('profiles', newProfile);
    if (profileData.role === 'vendor') {
      localDB.insert('vendors', { id: 'ven-' + Date.now(), vendor_name: profileData.fullName + ' Enterprises', category: profileData.category || 'Office Supplies', gst_number: profileData.gstNumber || 'GST-PENDING', contact_person: profileData.fullName, email: profileData.email, phone: profileData.phone, address: profileData.address || '', status: 'pending', rating: 0, profile_id: id });
    }
    this.logActivity('System', `New user registered: ${profileData.fullName} as ${profileData.role}`);
    return { user: newProfile, error: null };
  }

  getCurrentUser() {
    const s = localStorage.getItem(STORAGE_PREFIX + 'current_user');
    return s ? JSON.parse(s) : null;
  }

  logout() {
    const user = this.getCurrentUser();
    if (user) this.logActivity(user.full_name, 'Logged out of the portal');
    localStorage.removeItem(STORAGE_PREFIX + 'current_user');
  }

  // ── Vendors ───────────────────────────────────────────────────────────────
  async getVendors() {
    if (this.useSupabase) {
      const { data, error } = await this.supabase.from('vendors').select('*').order('vendor_name');
      return { data, error };
    }
    return { data: localDB.read('vendors'), error: null };
  }

  async addVendor(vendor) {
    if (this.useSupabase) {
      const payload = { ...vendor };
      if (!payload.id) payload.id = crypto.randomUUID();
      const { data, error } = await this.supabase.from('vendors').insert([payload]).select().single();
      if (!error) this.logActivity(this.getCurrentUser()?.full_name || 'System', `Added new vendor: ${vendor.vendor_name}`);
      return { data, error };
    }
    const res = localDB.insert('vendors', vendor);
    this.logActivity(this.getCurrentUser()?.full_name || 'System', `Added new vendor: ${vendor.vendor_name}`);
    return { data: res, error: null };
  }

  async updateVendor(id, updates) {
    if (this.useSupabase) {
      const { data, error } = await this.supabase.from('vendors').update(updates).eq('id', id).select().single();
      return { data, error };
    }
    return { data: localDB.update('vendors', id, updates), error: null };
  }

  // ── RFQs ──────────────────────────────────────────────────────────────────
  // Supabase uses a separate rfq_vendors join table.
  // We normalise to always return rfqs with an `assigned_vendors` array of vendor IDs.
  async getRFQs() {
    if (this.useSupabase) {
      const [rfqRes, rvRes] = await Promise.all([
        this.supabase.from('rfqs').select('*').order('created_at', { ascending: false }),
        this.supabase.from('rfq_vendors').select('rfq_id, vendor_id')
      ]);
      if (rfqRes.error) return { data: null, error: rfqRes.error };
      const rvMap = {};
      (rvRes.data || []).forEach(r => {
        if (!rvMap[r.rfq_id]) rvMap[r.rfq_id] = [];
        rvMap[r.rfq_id].push(r.vendor_id);
      });
      const data = (rfqRes.data || []).map(rfq => ({ ...rfq, assigned_vendors: rvMap[rfq.id] || [] }));
      return { data, error: null };
    }
    return { data: localDB.read('rfqs'), error: null };
  }

  async createRFQ(rfq) {
    if (this.useSupabase) {
      const { assigned_vendors = [], ...rfqPayload } = rfq;
      rfqPayload.id = rfqPayload.id || crypto.randomUUID();
      const { data, error } = await this.supabase.from('rfqs').insert([rfqPayload]).select().single();
      if (error) return { data: null, error };
      // Insert vendor assignments
      if (assigned_vendors.length > 0) {
        const links = assigned_vendors.map(vid => ({ rfq_id: data.id, vendor_id: vid }));
        await this.supabase.from('rfq_vendors').insert(links);
      }
      this.logActivity(this.getCurrentUser()?.full_name || 'System', `Created RFQ: ${rfq.title}`);
      return { data: { ...data, assigned_vendors }, error: null };
    }
    const res = localDB.insert('rfqs', rfq);
    this.logActivity(this.getCurrentUser()?.full_name || 'System', `Created RFQ: ${rfq.title}`);
    return { data: res, error: null };
  }

  async updateRFQ(id, updates) {
    if (this.useSupabase) {
      const { assigned_vendors, ...rest } = updates;
      const { data, error } = await this.supabase.from('rfqs').update(rest).eq('id', id).select().single();
      if (error) return { data: null, error };
      // Update vendor assignments if provided
      if (assigned_vendors !== undefined) {
        await this.supabase.from('rfq_vendors').delete().eq('rfq_id', id);
        if (assigned_vendors.length > 0) {
          const links = assigned_vendors.map(vid => ({ rfq_id: id, vendor_id: vid }));
          await this.supabase.from('rfq_vendors').insert(links);
        }
      }
      return { data: { ...data, assigned_vendors: assigned_vendors ?? [] }, error: null };
    }
    return { data: localDB.update('rfqs', id, updates), error: null };
  }

  // ── Quotations ────────────────────────────────────────────────────────────
  async getQuotations(rfqId = null) {
    if (this.useSupabase) {
      let q = this.supabase.from('quotations').select('*');
      if (rfqId) q = q.eq('rfq_id', rfqId);
      const { data, error } = await q.order('created_at', { ascending: false });
      return { data, error };
    }
    const quotes = localDB.read('quotations');
    return { data: rfqId ? quotes.filter(q => q.rfq_id === rfqId) : quotes, error: null };
  }

  async submitQuotation(quotation) {
    if (this.useSupabase) {
      const payload = { ...quotation };
      if (!payload.id) payload.id = crypto.randomUUID();
      const { data, error } = await this.supabase.from('quotations').insert([payload]).select().single();
      if (!error) this.logActivity(this.getCurrentUser()?.full_name || 'System', `Submitted quotation for RFQ ID: ${quotation.rfq_id}`);
      return { data, error };
    }
    const res = localDB.insert('quotations', quotation);
    this.logActivity(this.getCurrentUser()?.full_name || 'System', `Submitted quotation for RFQ ID: ${quotation.rfq_id}`);
    return { data: res, error: null };
  }

  async updateQuotation(id, updates) {
    if (this.useSupabase) {
      const { data, error } = await this.supabase.from('quotations').update(updates).eq('id', id).select().single();
      return { data, error };
    }
    return { data: localDB.update('quotations', id, updates), error: null };
  }

  // ── Approvals ─────────────────────────────────────────────────────────────
  async getApprovals() {
    if (this.useSupabase) {
      const { data, error } = await this.supabase.from('approvals').select('*').order('approved_date', { ascending: false });
      return { data, error };
    }
    return { data: localDB.read('approvals'), error: null };
  }

  async approveQuotation(approval) {
    if (this.useSupabase) {
      const payload = { ...approval, id: approval.id || crypto.randomUUID() };
      const { data, error } = await this.supabase.from('approvals').insert([payload]).select().single();
      if (error) return { data: null, error };
      const quoteStatus = approval.status === 'approved' ? 'approved' : 'rejected';
      await this.supabase.from('quotations').update({ status: quoteStatus }).eq('id', approval.quotation_id);
      if (quoteStatus === 'approved') {
        const { data: quote } = await this.supabase.from('quotations').select('rfq_id').eq('id', approval.quotation_id).single();
        if (quote?.rfq_id) await this.supabase.from('rfqs').update({ status: 'closed' }).eq('id', quote.rfq_id);
      }
      const user = this.getCurrentUser();
      this.logActivity(user?.full_name || 'Manager', `${quoteStatus === 'approved' ? 'Approved' : 'Rejected'} quotation ${approval.quotation_id}`);
      return { data, error: null };
    }
    const res = localDB.insert('approvals', approval);
    const quoteStatus = approval.status === 'approved' ? 'approved' : 'rejected';
    localDB.update('quotations', approval.quotation_id, { status: quoteStatus });
    const quote = localDB.read('quotations').find(q => q.id === approval.quotation_id);
    const rfq = localDB.read('rfqs').find(r => r.id === quote?.rfq_id);
    const user = this.getCurrentUser();
    if (quoteStatus === 'approved' && rfq) localDB.update('rfqs', rfq.id, { status: 'closed' });
    this.logActivity(user?.full_name || 'Manager', `${quoteStatus === 'approved' ? 'Approved' : 'Rejected'} quotation for ${rfq?.title || 'RFQ'}`);
    return { data: res, error: null };
  }

  // ── Purchase Orders ───────────────────────────────────────────────────────
  async getPurchaseOrders() {
    if (this.useSupabase) {
      const { data, error } = await this.supabase.from('purchase_orders').select('*').order('created_at', { ascending: false });
      return { data, error };
    }
    return { data: localDB.read('purchase_orders'), error: null };
  }

  async createPurchaseOrder(po) {
    if (this.useSupabase) {
      const payload = { ...po, id: po.id || crypto.randomUUID() };
      const { data, error } = await this.supabase.from('purchase_orders').insert([payload]).select().single();
      if (!error) this.logActivity(this.getCurrentUser()?.full_name || 'Procurement', `Generated Purchase Order ${po.po_number}`);
      return { data, error };
    }
    const res = localDB.insert('purchase_orders', po);
    this.logActivity(this.getCurrentUser()?.full_name || 'Procurement', `Generated Purchase Order ${po.po_number}`);
    return { data: res, error: null };
  }

  async updatePurchaseOrder(id, updates) {
    if (this.useSupabase) {
      const { data, error } = await this.supabase.from('purchase_orders').update(updates).eq('id', id).select().single();
      return { data, error };
    }
    return { data: localDB.update('purchase_orders', id, updates), error: null };
  }

  // ── Invoices ──────────────────────────────────────────────────────────────
  async getInvoices() {
    if (this.useSupabase) {
      const { data, error } = await this.supabase.from('invoices').select('*').order('created_at', { ascending: false });
      return { data, error };
    }
    return { data: localDB.read('invoices'), error: null };
  }

  async createInvoice(invoice) {
    if (this.useSupabase) {
      const payload = { ...invoice, id: invoice.id || crypto.randomUUID() };
      const { data, error } = await this.supabase.from('invoices').insert([payload]).select().single();
      if (!error) this.logActivity(this.getCurrentUser()?.full_name || 'Procurement', `Generated Invoice ${invoice.invoice_number}`);
      return { data, error };
    }
    const res = localDB.insert('invoices', invoice);
    this.logActivity(this.getCurrentUser()?.full_name || 'Procurement', `Generated Invoice ${invoice.invoice_number}`);
    return { data: res, error: null };
  }

  async updateInvoice(id, updates) {
    if (this.useSupabase) {
      const { data, error } = await this.supabase.from('invoices').update(updates).eq('id', id).select().single();
      return { data, error };
    }
    return { data: localDB.update('invoices', id, updates), error: null };
  }

  // ── Activity Logs ─────────────────────────────────────────────────────────
  async getLogs() {
    if (this.useSupabase) {
      const { data, error } = await this.supabase.from('activity_logs').select('*').order('timestamp', { ascending: false });
      return { data, error };
    }
    return { data: localDB.read('activity_logs').sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)), error: null };
  }

  logActivity(username, actionText) {
    const log = { id: crypto.randomUUID(), username: username || 'System', action: actionText, timestamp: new Date().toISOString() };
    if (this.useSupabase) {
      this.supabase.from('activity_logs').insert([log]).then(({ error }) => {
        if (error) console.error('Failed to log activity:', error);
      });
    } else {
      localDB.insert('activity_logs', log);
    }
  }
}

export const db = new DBManager();
