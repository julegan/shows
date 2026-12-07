const assert=require('node:assert/strict');
const {measure}=require('../scripts/discovery-outcomes');
const rows=(...ids)=>ids.map(id=>({id}));
assert.deepEqual(measure(rows('a'),rows('a','b','c'),rows('a','b')),{baselineRecords:1,proposedNew:2,canonicalAutoAccepted:1,remainingNewProposals:1});
assert.equal(measure(rows('a'),rows('a','b'),rows('a')).canonicalAutoAccepted,0);
assert.equal(measure(rows('a'),rows('a'),rows('a')).proposedNew,0);
console.log('Discovery outcome fixtures passed');
