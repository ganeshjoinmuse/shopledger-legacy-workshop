'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

// In-memory fixtures only — never read data/db.json
// Updated after Ticket 1 fix: former CURRENT BEHAVIOUR cases now assert correct invoice maths.

function order1002Like() {
  return {
    id: 1002,
    customer: 'Anil Kulkarni',
    coupon: 'SAVE10',
    items: [
      { id: 1, sku: 'GRN-001', name: 'Indrayani Basmati Rice 5kg', hsn: '1006', price: 640, qty: 1 },
      { id: 4, sku: 'OIL-001', name: 'Cold-Pressed Sunflower Oil 1L', hsn: '1512', price: 190, qty: 2 }
    ],
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    total: 963.9
  };
}

function order1004Like() {
  return {
    id: 1004,
    customer: 'Kalyani Foods (Wholesale)',
    coupon: 'SAVE10',
    items: [
      { id: 5, sku: 'OIL-002', name: 'Cold-Pressed Groundnut Oil 5L', hsn: '1508', price: 1120, qty: 2 }
    ],
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    total: 2194.5
  };
}

function order1001Like() {
  return {
    id: 1001,
    customer: 'Meera Joshi',
    coupon: '',
    items: [
      { id: 8, sku: 'BEV-001', name: 'Assam CTC Masala Chai 250g', hsn: '0902', price: 140, qty: 2 },
      { id: 2, sku: 'GRN-002', name: 'Unpolished Toor Dal 1kg', hsn: '0713', price: 165, qty: 2 }
    ],
    subtotal: 610,
    discount: 0,
    tax: 66.9,
    total: 676.9
  };
}

function order1008Like() {
  return {
    id: 1008,
    customer: 'Walk-in',
    coupon: '',
    items: [
      { id: 8, sku: 'BEV-001', name: 'Assam CTC Masala Chai 250g', hsn: '0902', price: 140, qty: 1 },
      { id: 12, sku: 'BEV-003', name: 'Kokum Sherbet Concentrate 750ml', hsn: '2106', price: 180, qty: 2 }
    ],
    subtotal: 500,
    discount: 0,
    tax: 90,
    total: 590
  };
}

test('checkout pricing for SAVE10 5% HSN order matches ledger (#1002)', function () {
  var o = order1002Like();
  var totals = pricing.computeTotals(o.items, o.coupon);
  assert.equal(totals.subtotal, 1020);
  assert.equal(totals.discount, 102);
  assert.equal(totals.tax, 45.9);
  assert.equal(totals.total, 963.9);
});

test('invoice #1002 matches checkout billed total and GST (was CURRENT BEHAVIOUR)', function () {
  var calc = invoice.computeInvoiceFigures(order1002Like());
  assert.equal(calc.tax, 45.9);
  assert.equal(calc.discount, 102);
  assert.equal(calc.total, 963.9);
});

test('invoice #1004 respects SAVE10 maxDiscount ₹150 and HSN slab (was CURRENT BEHAVIOUR)', function () {
  var calc = invoice.computeInvoiceFigures(order1004Like());
  assert.equal(calc.tax, 104.5);
  assert.equal(calc.discount, 150);
  assert.equal(calc.total, 2194.5);
});

test('invoice #1001 uses per-line HSN slabs not default 18% (was CURRENT BEHAVIOUR)', function () {
  var calc = invoice.computeInvoiceFigures(order1001Like());
  assert.equal(calc.tax, 66.9);
  assert.equal(calc.total, 676.9);
});

test('invoice matches ledger when all items are 18% HSN and no coupon (#1008)', function () {
  var o = order1008Like();
  var calc = invoice.computeInvoiceFigures(o);
  assert.equal(calc.tax, o.tax);
  assert.equal(calc.total, o.total);
});
