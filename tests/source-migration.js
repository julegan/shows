"use strict";
const assert=require("node:assert/strict");
const {safe,links,recover}=require("../scripts/source-migration");
(async()=>{
 assert.equal(safe("https://example.com/?token=x"),null);
 assert.equal(safe("https://127.0.0.1/"),null);
 assert.deepEqual(links('<a href="/events">Events</a><a href="/shop">Shop</a>',"https://example.com/"),["https://example.com/events"]);
 const history=[1,2,3].map(n=>({runId:String(n),sources:[{id:"a",status:"failed",examined:0,errorCode:"404"},{id:"b",status:"failed",examined:0,errorCode:"403"}]}));
 let calls=0;
 const result=await recover(history,{sources:["a","b"].map(id=>({id,status:"pilot-enabled",baseUrl:"https://example.com/"}))},async(url,opts)=>{calls++;assert.equal(opts.redirect,"manual");return new Response(null,{status:301,headers:{location:"https://new.example.com/events"}});});
 assert.equal(calls,1);assert.equal(result[0].redirect,"https://new.example.com/events");assert.equal(result.length,1);
 console.log("PASS source migration leads");
})().catch(e=>{console.error(e);process.exitCode=1;});
