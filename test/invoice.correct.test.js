'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');
var reports = require('../lib/reports');

// In-memory fixtures only — never read data/db.json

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

function order1007Like() {
  return {
    id: 1007,
    customer: 'Suresh Deshmukh',
    coupon: '',
    items: [
      { id: 6, sku: 'DRY-001', name: 'A2 Gir Cow Ghee 500ml', hsn: '0405', price: 450, qty: 2 },
      { id: 4, sku: 'OIL-001', name: 'Cold-Pressed Sunflower Oil 1L', hsn: '1512', price: 190, qty: 2 }
    ],
    subtotal: 1280,
    discount: 0,
    tax: 127,
    total: 1407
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

test('correct: invoice #1002 matches checkout billed ₹963.90 / ₹45.90 GST', function () {
  var o = order1002Like();
  var calc = invoice.computeInvoiceFigures(o);
  assert.equal(calc.tax, 45.9);
  assert.equal(calc.discount, 102);
  assert.equal(calc.total, 963.9);
});

test('correct: invoice #1004 applies SAVE10 maxDiscount ₹150 and HSN 5%', function () {
  var o = order1004Like();
  var calc = invoice.computeInvoiceFigures(o);
  assert.equal(calc.discount, 150);
  assert.equal(calc.tax, 104.5);
  assert.equal(calc.total, 2194.5);
});

test('correct: invoice #1001 uses per-line HSN slabs (not flat 18%)', function () {
  var o = order1001Like();
  var calc = invoice.computeInvoiceFigures(o);
  assert.equal(calc.tax, 66.9);
  assert.equal(calc.total, 676.9);
});

test('correct: invoice #1007 uses 12% ghee + 5% oil slabs', function () {
  var o = order1007Like();
  var calc = invoice.computeInvoiceFigures(o);
  assert.equal(calc.tax, 127);
  assert.equal(calc.total, 1407);
});

test('correct: invoice figures match pricing.computeTotals for each fixture', function () {
  var orders = [order1001Like(), order1002Like(), order1004Like(), order1007Like(), order1008Like()];
  orders.forEach(function (o) {
    var expected = pricing.computeTotals(o.items, o.coupon || '');
    var calc = invoice.computeInvoiceFigures(o);
    assert.equal(calc.subtotal, expected.subtotal, 'subtotal order #' + o.id);
    assert.equal(calc.discount, expected.discount, 'discount order #' + o.id);
    assert.equal(calc.tax, expected.tax, 'tax order #' + o.id);
    assert.equal(calc.total, expected.total, 'total order #' + o.id);
  });
});

test('correct: GST reconciliation reports zero mismatches for in-memory ledger set', function () {
  var db = {
    orders: [
      order1001Like(),
      order1002Like(),
      order1004Like(),
      order1007Like(),
      order1008Like()
    ]
  };
  var recon = reports.getGstReconciliation(db);
  assert.equal(recon.mismatchCount, 0);
  assert.equal(recon.totalDelta, 0);
});
