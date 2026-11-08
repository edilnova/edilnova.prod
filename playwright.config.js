import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./tests',webServer:{command:'npm run dev -- --port 5178',url:'http://localhost:5178',reuseExistingServer:!process.env.CI,timeout:60000},timeout:120000,use:{channel:'chrome',headless:true,launchOptions:{args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']}},workers:1});
