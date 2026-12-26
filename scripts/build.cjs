const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const file = path.join(root, 'parlor-case-study/index.html');
const study = JSON.parse(fs.readFileSync(path.join(root, 'cms/parlor-case-study.json'), 'utf8'));
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const url = 'https://www.lindseybrockmorales.com/parlor-case-study/';
const title = 'The Parlor Magazine — Product Design & Engineering Case Study | Lindsey Brock Morales';
const image = 'https://www.lindseybrockmorales.com/cms/assets/parlor/home.webp';
const meta = [
  '<title>'+escape(title)+'</title>',
  '<meta name="description" content="'+escape(study.description)+'"/>',
  '<link rel="canonical" href="'+url+'"/>',
  ...Object.entries({'og:type':'website','og:title':title,'og:description':study.description,'og:url':url,'og:image':image,'og:image:alt':'The Parlor Magazine public homepage'}).map(([name,value])=>'<meta property="'+name+'" content="'+escape(value)+'"/>'),
  ...Object.entries({'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':study.description,'twitter:image':image}).map(([name,value])=>'<meta name="'+name+'" content="'+escape(value)+'"/>')
].join('\n');
let html = fs.readFileSync(file,'utf8');
function replaceRegion(source, begin, end, value) {
  const start = '<!-- '+begin+' -->', finish = '<!-- '+end+' -->';
  if(!source.includes(start)||!source.includes(finish)) throw new Error('Missing build markers: '+begin);
  return source.slice(0,source.indexOf(start)+start.length)+'\n'+value+'\n'+source.slice(source.indexOf(finish));
}
html = replaceRegion(html,'STATIC META START','STATIC META END',meta);
fs.writeFileSync(file,html);
console.log('Generated Parlor case-study metadata from cms/parlor-case-study.json');
