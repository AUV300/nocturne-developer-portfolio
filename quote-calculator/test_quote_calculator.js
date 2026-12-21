const assert = require('node:assert/strict');
const { calculateEstimate } = require('./quote-calculator.js');

assert.deepEqual(calculateEstimate({hours:2,hourlyRate:90,callout:25,materials:40,other:5,contingencyPercent:10,includeGst:false}),
  {labor:180,base:250,contingency:25,subtotal:275,gst:0,total:275});
assert.equal(calculateEstimate({hours:1,hourlyRate:100,callout:0,materials:0,other:0,contingencyPercent:0,includeGst:true}).total,110);
assert.throws(()=>calculateEstimate({hours:-1,hourlyRate:60,callout:0,materials:0,other:0,contingencyPercent:0}),RangeError);
assert.throws(()=>calculateEstimate({hours:1,hourlyRate:60,callout:0,materials:0,other:0,contingencyPercent:101}),RangeError);
assert.throws(()=>calculateEstimate({hours:'',hourlyRate:60,callout:0,materials:0,other:0,contingencyPercent:0}),TypeError);
console.log('quote calculator: arithmetic, GST line, invalid input checks passed');
