import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import config from '../next.config';
import {chronologicalPosts} from '../lib/publicationOrder';
import {newsletterEligible} from '../lib/newsletter/engagement';
import {brandedSeoTitle} from '../lib/seo';
import {htmlToText} from '../lib/content/text';
import {articleCardData} from '../lib/articleCardData';
const read=(path:string)=>readFile(new URL('../'+path,import.meta.url),'utf8');
test('legacy aliases are 301 and have no conflicting app routes',async()=>{
 const redirects=await config.redirects!();
 for(const [source,destination] of [['/compatibilita','/compatibility'],['/feed','/feed.xml'],['/rss.xml','/feed.xml']]) {
  assert.ok(redirects.some(r=>r.source===source&&r.destination===destination&&r.statusCode===301));
  await assert.rejects(read(`app${source}/page.tsx`));
 }
});
test('all category lists and RSS use publication order, never modification order',async()=>{
 const posts=[{id:1,date:'2025-01-01',modified:'2026-12-14'},{id:2,date:'2026-12-13'},{id:3,date:'2026-12-14'}];
 assert.deepEqual(chronologicalPosts(posts).map(p=>p.id),[3,2,1]);
 assert.equal(posts[0].id,1);
 assert.match(await read('lib/api.ts'),/chronologicalPosts\(all\)/);
 const feed=await read('app/feed.xml/route.ts');
 assert.match(feed,/chronologicalPosts\(result.posts\)/);assert.match(feed,/htmlToText\(post.excerpt/);
 assert.equal(htmlToText('<p>Novità &amp; dettagli</p>'),'Novità & dettagli');
 assert.match(await read('app/layout.tsx'),/application\/rss\+xml/);
 assert.match(await read('components/Footer.tsx'),/href="\/feed.xml"/);
});
test('reader remains crawlable, noindex follow, canonical to parent and absent from sitemap paths',async()=>{
 const reader=await read('app/[slug]/[articleSlug]/reader/page.tsx');
 assert.match(reader,/alternates:\s*\{ canonical: articleUrl \}/);
 assert.match(reader,/robots:\s*\{ index: false, follow: true \}/);
 assert.match(reader,/articleUrl\s*=[\s\S]*?getCategoryUrlSlugFromWpSlug[\s\S]*?post.slug/);
 const robots=await read('app/robots.txt/route.ts');
 assert.doesNotMatch(robots,/Disallow:[^\n]*\/reader/);
 assert.match(robots,/Allow: \//);
 assert.doesNotMatch(await read('lib/sitemapEntries.ts'),/\/reader/);
});
test('newsletter requires engagement, desktop and respects persistent dismissal and frequency',()=>{
 const input={visibleMs:120_000,scroll:.7,width:1024,dismissed:null,shownAt:0,now:31*86400_000};
 assert.equal(newsletterEligible(input),true);
 for(const patch of [{visibleMs:119_000},{scroll:.59},{width:767},{dismissed:'1'},{shownAt:input.now-86400_000}])assert.equal(newsletterEligible({...input,...patch}),false);
});
test('SEO never cuts a word, including unusually long first words',()=>{
 const long='Supercalifragilistichespiralidosissimo'.repeat(2);
 assert.ok(brandedSeoTitle(`${long} disponibile oggi`).startsWith(long));
 assert.equal(brandedSeoTitle('Apple presenta aggiornamenti per tutti i dispositivi compatibili e nuove funzionalità'),'Apple presenta aggiornamenti per tutti i dispositivi compatibili');
});
test('hero date and update survive client serialization',async()=>{
 const post={id:1,title:'Titolo',slug:'titolo',date:'2026-12-12',modified:'2026-12-14',categoryName:'Tech',categorySlug:'tech',imageUrl:null,imageAlt:''};
 assert.equal(articleCardData(post).modified,post.modified);
 const card=await read('components/ArticleCard.tsx');assert.match(card,/dateTime=\{post.date\}/);assert.match(card,/Aggiornato: <time dateTime=\{post.modified\}/);
});
test('price surfaces share catalog cache and home cannot retain hourly price snapshots',async()=>{
 const server=await read('lib/priceRadar/server.ts'),product=await read('lib/priceRadar/productServer.ts');
 assert.match(server,/loadProductList\(\)/);assert.doesNotMatch(server,/discountOnly=1/);
 assert.match(product,/PRODUCT_REVALIDATE_SECONDS = PRICE_RADAR_REVALIDATE_SECONDS/);
 assert.match(await read('app/page.tsx'),/export const revalidate = 300/);
 assert.doesNotMatch(await read('next.config.ts'),/stale-while-revalidate=3600/);
});
test('lint excludes obsolete generated builds',async()=>assert.match(await read('eslint.config.mjs'),/\.next\.stale-\*\/\*\*/));
test('inactive categories disclose the last publication date',async()=>{
 const {categoryArchiveHeading}=await import('../lib/publicationOrder');
 assert.match(categoryArchiveHeading('Gaming',[{date:'2021-01-01'}],Date.parse('2026-12-14')),/archivio.*2021/);
 assert.match(categoryArchiveHeading('Apps',[{date:'2026-12-13'}],Date.parse('2026-12-14')),/ultime notizie/);
});
test('meta descriptions never expose raw HTML or entities',async()=>{
 const {seoDescription}=await import('../lib/seo');
 assert.equal(seoDescription('<p>Novità &amp; dettagli</p>','Titolo'),'Novità & dettagli');
});
test('RSS discovery is emitted by the root head independently of child canonical metadata',async()=>{
 const layout=await read('app/layout.tsx');
 assert.match(layout,/<head>[\s\S]*?<link rel="alternate" type="application\/rss\+xml"/);
});
