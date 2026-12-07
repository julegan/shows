const {defineConfig}=require('@playwright/test');
module.exports=defineConfig({testDir:'./tests/live',timeout:60000,retries:1,workers:1,reporter:[['list'],['html',{open:'never'}]],use:{browserName:'chromium',trace:'retain-on-failure',screenshot:'only-on-failure'}});
