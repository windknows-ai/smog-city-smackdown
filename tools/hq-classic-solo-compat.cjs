'use strict';
const assert=require('node:assert/strict');
const puppeteer=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:54428/?interactiveLobby=1&hqCampaignPreview=1';
(async()=>{
 const browser=await puppeteer.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setViewport({width:1360,height:800});await page.goto(url);
  await page.waitForFunction(()=>['splash','title'].includes(G.state));
  if(await page.evaluate(()=>G.state==='splash'))await page.keyboard.press('Enter');
  await page.waitForSelector('#interactive-hero-lobby:not([hidden])');
  await page.keyboard.press('Escape');await page.click('[data-lobby-route=solo]');
  await page.waitForSelector('#lobby-actions[data-kind=solo]:not([hidden])');
  // 2026-12-10: the portal only offers the new dungeon + settings; classic solo stays reachable through the classic menu route.
  assert.deepEqual(await page.$$eval('#lobby-actions button',bs=>bs.map(b=>Object.keys(b.dataset)[0]||'back')),['lobbyConnected','lobbySettings','back']);
  await page.evaluate(()=>{document.querySelector('#lobby-actions').hidden=true;menuStep({pick1:true});});
  await page.waitForFunction(()=>G.state==='select'&&G.selMode==='solo');
  await page.keyboard.press('Enter');await page.waitForFunction(()=>G.state==='play'&&G.run);
  const classic=await page.evaluate(()=>({newDungeon:!!window.DungeonWorld?.active(),kit:window.DungeonWorld?.campaignEquipment?.(G.players[0])??null,cue:dungeonGolemCue({type:'golem',move:'quake'}),damage:runEquipmentDamage(G.players[0])}));
  assert.deepEqual(classic,{newDungeon:false,kit:null,cue:null,damage:1});
  assert.deepEqual(errors,[]);console.log('PASS classic Solo actually launched from HQ',JSON.stringify(classic));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
