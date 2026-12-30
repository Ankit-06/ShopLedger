const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(price, hsn) {
  return { name: hsn, price, qty: 1, hsn };
}

const cases = [
  {
    id: 1001, items: [item(500, '1006'), item(100, '0405')], coupon: '',
    checkout: [600, 0, 37, 637]
  },
  {
    id: 1002, items: [item(800, '1006'), item(220, '0405')], coupon: 'SAVE10',
    checkout: [1020, 102, 59.76, 977.76]
  },
  {
    id: 1004, items: [item(2000, '1006'), item(240, '0405')], coupon: 'SAVE10',
    checkout: [2240, 150, 120.17, 2210.17]
  },
  {
    id: 1008, items: [item(500, '0902')], coupon: '',
    checkout: [500, 0, 90, 590]
  }
];

function figures(result) {
  return [result.subtotal, result.discount, result.tax, result.total];
}

for (const sample of cases) {
  test('invoice figures match checkout for #' + sample.id, () => {
    const printed = invoice.computeInvoiceFigures(sample);
    const billed = pricing.computeTotals(sample.items, sample.coupon);
    assert.deepEqual(figures(printed), sample.checkout);
    assert.deepEqual(figures(billed), sample.checkout);
  });
}

test('invoice matches checkout GST and capped discount for #1004', () => {
  const sample = cases[2];
  const printed = invoice.computeInvoiceFigures(sample);
  const billed = pricing.computeTotals(sample.items, sample.coupon);
  assert.deepEqual(figures(printed), figures(billed));
  assert.deepEqual(printed.rows.map(row => [row.gstPercent, row.lineTax]),
    billed.lines.map(line => [line.gstPercent, line.tax]));
  assert.equal(printed.cgst, billed.cgst);
  assert.equal(printed.sgst, billed.sgst);
});
