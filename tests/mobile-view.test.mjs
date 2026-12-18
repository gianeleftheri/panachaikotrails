import test from 'node:test';
import assert from 'node:assert/strict';
import { isPhone,mobileView,mobileDomainRedirect } from '../src/lib/mobile-view.ts';
function headers(agent, hint) { return new Headers({'user-agent':agent,...(hint?{'sec-ch-ua-mobile':hint}:{})}); }
function context(url,agent,stored){let cookie=stored;return {url:new URL(url),request:new Request(url,{headers:headers(agent)}),cookies:{get:()=>cookie?{value:cookie}:undefined,set:(_,v)=>{cookie=v}}};}
test('phone detection distinguishes Android and iPhone from tablets and desktops',()=>{
 assert.equal(isPhone(headers('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Mobile Safari')),true);
 assert.equal(isPhone(headers('Mozilla/5.0 Android 14 Mobile Safari')),true);
 assert.equal(isPhone(headers('Mozilla/5.0 (iPad; CPU OS 17_0) Mobile Safari')),false);
 assert.equal(isPhone(headers('Mozilla/5.0 (Linux; Android 14; Tablet) Safari')),false);
 assert.equal(isPhone(headers('Mozilla/5.0 Windows NT 10.0 Win64 Chrome','?0')),false);
});
test('explicit choice, remembered preference and mobile host select appropriate layout',()=>{
 assert.equal(mobileView(context('https://panachaikotrails.gr/','iPhone')),true);
 assert.equal(mobileView(context('https://panachaikotrails.gr/?view=desktop','iPhone')),false);
 assert.equal(mobileView(context('https://panachaikotrails.gr/','iPhone','desktop')),false);
 assert.equal(mobileView(context('https://panachaikotrails.gr/?view=mobile','Windows')),true);
 assert.equal(mobileView(context('https://mb.panachaikotrails.gr/','Windows')),true);
});
test('domain redirect is opt-in, preserves deep links, avoids maintenance and loops',()=>{
 assert.equal(mobileDomainRedirect(new URL('https://panachaikotrails.gr/map?trail=P-1'),false,true,false),null);
 assert.equal(mobileDomainRedirect(new URL('https://panachaikotrails.gr/map?trail=P-1'),true,true,true),null);
 assert.equal(mobileDomainRedirect(new URL('https://panachaikotrails.gr/map?trail=P-1&view=mobile'),true,true,false).href,'https://mb.panachaikotrails.gr/map?trail=P-1');
 assert.equal(mobileDomainRedirect(new URL('https://mb.panachaikotrails.gr/map'),true,true,false),null);
});
