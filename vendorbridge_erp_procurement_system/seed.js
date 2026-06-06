// VendorBridge - Supabase Schema Runner
// Run with: node seed.js
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://mjbpedjtjlligrlaovyb.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1qYnBlZGp0amxsaWdybGFvdnliIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA3MTU0OTEsImV4cCI6MjA5NjI5MTQ5MX0.fIKTKSRA3YI1O0D22TYB_bWYgzI-4YqYAI6JYM7O5_M';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function seed() {
  console.log('🚀 VendorBridge — Seeding Supabase...\n');

  // ── Profiles ──────────────────────────────────────────────────────────────
  console.log('📋 Inserting profiles...');
  const profiles = [
    { id: '44444444-4444-4444-4444-444444444401', username: 'admin', password: 'password', full_name: 'Admin User', role: 'admin', email: 'admin@vendorbridge.com', phone: '+123456789', country: 'US', additional_info: 'System Administrator' },
    { id: '44444444-4444-4444-4444-444444444402', username: 'procurement', password: 'password', full_name: 'Sarah Jenkins', role: 'procurement_officer', email: 'sarah.j@vendorbridge.com', phone: '+198765432', country: 'CA', additional_info: 'Senior Procurement Officer' },
    { id: '44444444-4444-4444-4444-444444444403', username: 'manager', password: 'password', full_name: 'Robert Davis', role: 'manager', email: 'robert.d@vendorbridge.com', phone: '+144556677', country: 'UK', additional_info: 'Finance Manager & Approver' },
    { id: '44444444-4444-4444-4444-444444444404', username: 'vendor_acme', password: 'password', full_name: 'Acme Logistics Rep', role: 'vendor', email: 'sarah.j@acme.com', phone: '+91987654', country: 'IN', additional_info: 'Vendor Rep Acme' },
    { id: '44444444-4444-4444-4444-444444444405', username: 'vendor_techsys', password: 'password', full_name: 'Michael Chen', role: 'vendor', email: 'm.chen@techsys.net', phone: '+114455', country: 'US', additional_info: 'Vendor Rep TechSys' },
    { id: '44444444-4444-4444-4444-444444444406', username: 'vendor_office', password: 'password', full_name: 'David Miller', role: 'vendor', email: 'contact@officesupplies.com', phone: '+913388', country: 'IN', additional_info: 'Vendor Rep Office Supplies' },
    { id: '44444444-4444-4444-4444-444444444407', username: 'vendor_infa', password: 'password', full_name: 'Jane Watson', role: 'vendor', email: 'contact@infasupplies.com', phone: '+914422', country: 'IN', additional_info: 'Vendor Rep Infa Supplies' },
  ];
  const { error: pe } = await supabase.from('profiles').upsert(profiles, { onConflict: 'id' });
  if (pe) console.error('  ❌ Profiles error:', pe.message);
  else console.log('  ✅ Profiles seeded');

  // ── Vendors ───────────────────────────────────────────────────────────────
  console.log('🏢 Inserting vendors...');
  const vendors = [
    { id: '55555555-5555-5555-5555-555555555501', vendor_name: 'Acme Corp Logistics', category: 'Logistics & Freight', gst_number: 'GST-892374-IN', contact_person: 'Sarah Jenkins', email: 'sarah.j@acme.com', phone: '+91987654', address: '123 Cargo Hub, New Delhi', status: 'active', rating: 4, profile_id: '44444444-4444-4444-4444-444444444404' },
    { id: '55555555-5555-5555-5555-555555555502', vendor_name: 'TechSys Hardware', category: 'IT Infrastructure', gst_number: 'GST-114455-US', contact_person: 'Michael Chen', email: 'm.chen@techsys.net', phone: '+114455', address: '42 Silicon Valley, San Jose, CA', status: 'pending', rating: 0, profile_id: '44444444-4444-4444-4444-444444444405' },
    { id: '55555555-5555-5555-5555-555555555503', vendor_name: 'Office Supplies Ltd', category: 'Office Supplies', gst_number: 'GST-338822-IN', contact_person: 'David Miller', email: 'contact@officesupplies.com', phone: '+913388', address: 'Block C, Nehru Place, New Delhi', status: 'active', rating: 5, profile_id: '44444444-4444-4444-4444-444444444406' },
    { id: '55555555-5555-5555-5555-555555555504', vendor_name: 'Infa Supplies', category: 'Furniture', gst_number: 'GST-442299-IN', contact_person: 'Jane Watson', email: 'contact@infasupplies.com', phone: '+914422', address: 'Southend Ring Road, Bangalore', status: 'active', rating: 3, profile_id: '44444444-4444-4444-4444-444444444407' },
  ];
  const { error: ve } = await supabase.from('vendors').upsert(vendors, { onConflict: 'id' });
  if (ve) console.error('  ❌ Vendors error:', ve.message);
  else console.log('  ✅ Vendors seeded');

  // ── RFQs ─────────────────────────────────────────────────────────────────
  console.log('📄 Inserting RFQs...');
  const rfqs = [
    { id: '66666666-6666-6666-6666-666666666601', title: 'RFQ: Office furniture procurement q2', description: 'Procurement of ergonomic mesh chairs and motorized standing desks for our expansion floor.', quantity: 50, deadline: '2026-06-20', status: 'open', items: [{ id: 1, product_name: 'Ergonomic Mesh Chairs', qty: 30, unit: 'pcs' }, { id: 2, product_name: 'Motorized Standing Desks', qty: 20, unit: 'pcs' }] },
    { id: '66666666-6666-6666-6666-666666666602', title: 'RFQ: Office Supplies Q3', description: 'Quarterly general office stationeries replenishment.', quantity: 150, deadline: '2026-07-15', status: 'open', items: [{ id: 1, product_name: 'Premium Paper Reams (A4)', qty: 100, unit: 'reams' }, { id: 2, product_name: 'Gel Pens Box (Blue/Black)', qty: 50, unit: 'boxes' }] },
  ];
  const { error: re } = await supabase.from('rfqs').upsert(rfqs, { onConflict: 'id' });
  if (re) console.error('  ❌ RFQs error:', re.message);
  else console.log('  ✅ RFQs seeded');

  // ── RFQ Vendors ───────────────────────────────────────────────────────────
  console.log('🔗 Inserting RFQ vendor assignments...');
  const rfqVendors = [
    { rfq_id: '66666666-6666-6666-6666-666666666601', vendor_id: '55555555-5555-5555-5555-555555555501' },
    { rfq_id: '66666666-6666-6666-6666-666666666601', vendor_id: '55555555-5555-5555-5555-555555555504' },
    { rfq_id: '66666666-6666-6666-6666-666666666601', vendor_id: '55555555-5555-5555-5555-555555555503' },
  ];
  const { error: rve } = await supabase.from('rfq_vendors').upsert(rfqVendors, { onConflict: 'rfq_id,vendor_id' });
  if (rve) console.error('  ❌ RFQ vendors error:', rve.message);
  else console.log('  ✅ RFQ vendors seeded');

  // ── Quotations ────────────────────────────────────────────────────────────
  console.log('💬 Inserting quotations...');
  const quotations = [
    { id: '77777777-7777-7777-7777-777777777701', rfq_id: '66666666-6666-6666-6666-666666666601', vendor_id: '55555555-5555-5555-5555-555555555504', price: 13900, delivery_days: 10, notes: 'Ready for immediate dispatch. Standing desks carry a 3-year warranty.', status: 'submitted', items: [{ rfq_item_id: 1, unit_price: 280, total_price: 8400 }, { rfq_item_id: 2, unit_price: 275, total_price: 5500 }] },
    { id: '77777777-7777-7777-7777-777777777702', rfq_id: '66666666-6666-6666-6666-666666666601', vendor_id: '55555555-5555-5555-5555-555555555503', price: 15400, delivery_days: 15, notes: 'Premium grade wood surfaces for standing desks. Includes delivery.', status: 'submitted', items: [{ rfq_item_id: 1, unit_price: 320, total_price: 9600 }, { rfq_item_id: 2, unit_price: 290, total_price: 5800 }] },
    { id: '77777777-7777-7777-7777-777777777703', rfq_id: '66666666-6666-6666-6666-666666666601', vendor_id: '55555555-5555-5555-5555-555555555501', price: 12500, delivery_days: 18, notes: 'Volume discount applied. Eco-friendly packaging used.', status: 'submitted', items: [{ rfq_item_id: 1, unit_price: 250, total_price: 7500 }, { rfq_item_id: 2, unit_price: 250, total_price: 5000 }] },
  ];
  const { error: qe } = await supabase.from('quotations').upsert(quotations, { onConflict: 'id' });
  if (qe) console.error('  ❌ Quotations error:', qe.message);
  else console.log('  ✅ Quotations seeded');

  // ── Activity Logs ─────────────────────────────────────────────────────────
  console.log('📝 Inserting activity logs...');
  const logs = [
    { username: 'Sarah Jenkins', action: 'Created RFQ: Office furniture procurement q2', timestamp: new Date(Date.now() - 7200000).toISOString() },
    { username: 'System', action: 'New vendor registration: Infa Supplies pending review', timestamp: new Date(Date.now() - 14400000).toISOString() },
    { username: 'Sarah Jenkins', action: 'Assigned 3 vendors to RFQ: Office furniture procurement q2', timestamp: new Date(Date.now() - 6900000).toISOString() },
  ];
  const { error: le } = await supabase.from('activity_logs').insert(logs);
  if (le) console.error('  ❌ Logs error:', le.message);
  else console.log('  ✅ Activity logs seeded');

  console.log('\n🎉 Done! VendorBridge Supabase database is ready.');
}

seed().catch(console.error);
