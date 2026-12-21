const fs = require('fs');
const assert = require('assert');
const path = require('path');
const source = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const start = source.indexOf('function makeBusinessSite(');
const end = source.indexOf('\nlet generatedSite=', start);
if (start < 0 || end < 0) throw new Error('site builder generator was not found');
const escapeHtml = s => String(s ?? '').replace(/[&<>\"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const makeBusinessSite = new Function('esc', source.slice(start, end) + '\nreturn makeBusinessSite;')(escapeHtml);
const html = makeBusinessSite({
  name: 'A & B <script>alert(1)</script>',
  headline: 'Reliable local service',
  intro: 'A concise introduction.',
  services: 'Website design\nMaintenance <img src=x onerror=alert(1)>',
  color: '#176b58',
  email: 'hello@example.com',
});
assert(html.startsWith('<!doctype html>'));
assert(html.includes('name="viewport"'));
assert(html.includes('mailto:hello@example.com'));
assert(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
assert(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
assert(!html.includes('<script>alert(1)</script>'));
assert.throws(() => makeBusinessSite({name:'X',headline:'Y',intro:'Z',services:'Service',color:'red',email:''}), /six-digit/);
assert.throws(() => makeBusinessSite({name:'X',headline:'Y',intro:'Z',services:'Service',color:'#176b58',email:'javascript:alert(1)'}), /valid contact email/);
console.log('site builder: responsive standalone HTML, contact link, content escaping and validation passed');
const menuStart = source.indexOf('function makeMenuSite(');
const menuEnd = source.indexOf('\nlet generatedMenu=', menuStart);
if (menuStart < 0 || menuEnd < 0) throw new Error('restaurant menu generator was not found');
const makeMenuSite = new Function('esc', source.slice(menuStart, menuEnd) + '\nreturn makeMenuSite;')(escapeHtml);
const menu = makeMenuSite({name:'Cafe <script>x</script>',color:'#8b3d27',items:'Coffee | Flat white | 5.50 | Double shot\nLunch | Soup & toast | 12 | Seasonal'});
assert(menu.includes('<meta name="viewport"'));
assert(menu.includes('<h2>Coffee</h2>'));
assert(menu.includes('A$5.50'));
assert(menu.includes('&lt;script&gt;x&lt;/script&gt;'));
assert(!menu.includes('<script>x</script>'));
assert.throws(()=>makeMenuSite({name:'Cafe',color:'#8b3d27',items:'Coffee | Latte | free | Milk'}),/invalid AUD price/);
console.log('restaurant menu: categories, AUD price checks, mobile HTML and injection escaping passed');
