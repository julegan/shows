const assert=require('node:assert/strict');
const {summarize}=require('../scripts/operational-scorecard');
const base={workflow_id:1,name:'Discovery',event:'schedule',status:'completed',conclusion:'success',run_attempt:1};
assert.deepEqual(summarize([base,{...base,conclusion:'failure',run_attempt:2},{...base,event:'push'},{...base,status:'in_progress'}]),[{name:'Discovery',total:2,success:1,other:1,rerun:1}]);
assert.deepEqual(summarize([]),[]);
console.log('Operational scorecard fixtures passed');
