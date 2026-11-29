'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var pricing = require('../lib/pricing');
var invoice = require('../lib/invoice');

test('CURRENT BEHAVIOUR: ledger pricing applies SAVE10 before GST at the HSN rate', function () {
  var items = [{
    id: 1,
    sku: 'GRN-001',
    name: 'Indrayani Basmati Rice 5kg',
    hsn: '1006',
    price: 640,
    qty: 1
  }];

  var totals = pricing.computeTotals(items, 'SAVE10');

  assert.deepEqual(totals, {
    subtotal: 640,
    discount: 64,
    taxable: 576,
    tax: 28.8,
    cgst: 14.4,
    sgst: 14.4,
    total: 604.8,
    lines: [{
      id: 1,
      name: 'Indrayani Basmati Rice 5kg',
      hsn: '1006',
      gstPercent: 5,
      gross: 640,
      discount: 64,
      taxable: 576,
      tax: 28.8,
      net: 604.8
    }]
  });
});

test('CURRENT BEHAVIOUR: invoice uses the billed HSN GST, discount, tax, and total', function () {
  var order = {
    subtotal: 640,
    discount: 64,
    tax: 28.8,
    total: 604.8,
    items: [{
      id: 1,
      sku: 'GRN-001',
      name: 'Indrayani Basmati Rice 5kg',
      hsn: '1006',
      price: 640,
      qty: 1
    }],
    coupon: 'SAVE10',
    total: 604.8
  };

  var figures = invoice.computeInvoiceFigures(order);

  assert.deepEqual({
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total,
    gstPercent: figures.rows[0].gstPercent,
    lineTax: figures.rows[0].lineTax
  }, {
    subtotal: 640,
    discount: 64,
    tax: 28.8,
    cgst: 14.4,
    sgst: 14.4,
    total: 604.8,
    gstPercent: 5,
    lineTax: 28.8
  });

  var html = invoice.render(order);
  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
  assert.match(html, /Invoice Total<\/td><td class="r">₹604\.80/);
});

test('CURRENT BEHAVIOUR: invoice preserves the billed SAVE10 cap and HSN 1508 tax', function () {
  var items = [{
    id: 5,
    sku: 'OIL-002',
    name: 'Cold-Pressed Groundnut Oil 5L',
    hsn: '1508',
    price: 1120,
    qty: 2
  }];
  var billed = pricing.computeTotals(items, 'SAVE10');
  var figures = invoice.computeInvoiceFigures({
    items: items,
    coupon: 'SAVE10',
    subtotal: billed.subtotal,
    discount: billed.discount,
    tax: billed.tax,
    total: billed.total
  });

  assert.deepEqual({
    billedDiscount: billed.discount,
    billedTax: billed.tax,
    billedTotal: billed.total
  }, {
    billedDiscount: 150,
    billedTax: 104.5,
    billedTotal: 2194.5
  });

  assert.deepEqual({
    invoiceDiscount: figures.discount,
    invoiceTax: figures.tax,
    invoiceTotal: figures.total,
    invoiceGstPercent: figures.rows[0].gstPercent
  }, {
    invoiceDiscount: 150,
    invoiceTax: 104.5,
    invoiceTotal: 2194.5,
    invoiceGstPercent: 5
  });
});

test('CURRENT BEHAVIOUR: invoice preserves stored totals for a historical inactive coupon', function () {
  var figures = invoice.computeInvoiceFigures({
    items: [{ hsn: '1006', price: 100, qty: 1 }],
    coupon: 'DIWALI20',
    subtotal: 100,
    discount: 10,
    tax: 4.5,
    total: 94.5
  });

  assert.deepEqual({
    discount: figures.discount,
    tax: figures.tax,
    total: figures.total
  }, {
    discount: 10,
    tax: 4.5,
    total: 94.5
  });
});
