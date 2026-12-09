import {readdirSync,readFileSync,writeFileSync,mkdirSync,lstatSync,existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {localAssignment, publicStudySections} from './study-homework.mjs';
export const COURSES=['CSCI3130','CSCI3150','CSCI3160','CSCI3230','GENA2122'];
export const isNote=p=>p.endsWith('.md')&&!localAssignment(p)&&!p.split('/').some(x=>x.endsWith('工作记录'))&&!p.split('/').some(x=>['核验','记忆库','PDF','AGENTS.md','CLAUDE.md','更新记录.md'].includes(x))&&p!=='README.md';
export function publicText(s){
 return publicStudySections(s).split('\n').filter(l=>!/^(- 编写：|本次来源核对范围|本次范围内索引共有|原件已归档，工作包已解压|.*`study\/exercise\/` 是用户明确指定)/.test(l))
 .join('\n')
 .replace(/^\[在 Quiz 3 手册里[^\n]+\]\(https:\/\/vincejiang\.com\/study\/2026T1\/CSCI3160\/quiz3\/#cover-lab\)\n\n/gm,'')
 .replace(/^本轮替换前的稿件和导航保存在.*$/gm,'')
 .replace(/^2026-10-19 已依据原始课件从头重写三稿。替换前稿件保存在.*$/gm,'')
 .replace(/现存 PDF 导出属于旧快照；(?:本轮重写以 Markdown 为准，网站尚未同步本轮内容。|现行复习文档以 Markdown 为准。)/g,'')
 .replace(/(?:使用|按) \*\*vince-course-study [\d.]+\*\* (?:编写，[^。]+。|从原始 PDF 全新编写，)/g,'')
 .replace(/\/Users\/[^/\s`）)]+\//g,'课程工作目录/')
 .replace(/；旧版 study 已整体备份，不再混入当前正文。/g,'。')
 .replace(/；Tutorial只复用记忆条目。/g,'。')
 .replace(/(?:这个边界说明不进入讲义记忆库。|不将这个反向推论写进课程记忆库。|；它们不进入概念记忆库。|，本 Lab 不重复造新条目。|；外部材料不新增到讲义记忆库。)/g,'')
 .replace(/补充内容不进入讲义记忆库。/g,'补充内容。')
 .replace(/记忆库/g,'课程索引')
 .replace(/本次重写的 /g,'')
 .replace(/\n{3,}/g,'\n\n');
}
function walk(dir,rel=''){
 return readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
  if(e.isSymbolicLink())throw new Error('Symlinks are not eligible: '+path.join(dir,e.name));
  const key=rel?rel+'/'+e.name:e.name;
  if(e.isDirectory())return ['核验','记忆库','PDF'].includes(e.name)?[]:walk(path.join(dir,e.name),key);
  return isNote(key)?[key]:[];
 });
}
export function importNotes(desktop,dest,{courses=COURSES}={}){
 if(!Array.isArray(courses)||courses.length===0||courses.some(c=>!COURSES.includes(c))||new Set(courses).size!==courses.length)
  throw new Error('courses must be a non-empty list of distinct supported course codes: '+COURSES.join(', '));
 const manifest=path.join(dest,'manifest.json');
 // A scoped sync replaces only its own catalog entries; other course sources stay unread.
 const existing=existsSync(manifest)?JSON.parse(readFileSync(manifest,'utf8')):[];
 const report=existing.filter(d=>!courses.includes(d.key.split('/')[0]));
 const curated=existing.filter(d=>d.key.startsWith('CSCI3160/'));
 for(const course of courses){
  const root=path.join(desktop,course,'study');
  if(lstatSync(path.dirname(root)).isSymbolicLink()||lstatSync(root).isSymbolicLink())throw new Error('study must be a real directory');
  const files=walk(root).sort((a,b)=>a.localeCompare(b,'zh-CN',{numeric:true}));
  // Numbered archive files include retired editions. Preserve the reviewed public numbering.
  if(course==='CSCI3160'&&curated.some(d=>d.sourceKey)){
   const available=new Set(files.map(f=>course+'/'+f));
   const retired=JSON.parse(readFileSync(new URL('./study-redirects.json',import.meta.url),'utf8'));
   for(const d of curated){
    const key=d.sourceKey||d.key;
    if(!available.delete(key))throw new Error('Missing reviewed source: '+key);
    const sha=createHash('sha256').update(readFileSync(path.join(root,key.slice(course.length+1)))).digest('hex');
    if(sha!==d.sourceSha256)throw new Error('Update the official CSCI3160 edition for changed source: '+key);
   }
   const newLessons=[...available].filter(k=>/^CSCI3160\/[LT]\d/.test(k)&&!Object.hasOwn(retired,k)&&!curated.some(d=>d.key===k));
   if(newLessons.length)throw new Error('Map new CSCI3160 lessons to the official syllabus: '+newLessons.join(', '));
   report.push(...curated);
   continue;
  }
  for(const rel of files){
   const source=readFileSync(path.join(root,rel),'utf8');let text=publicText(source.replaceAll(path.join(root)+'/','').replaceAll(path.dirname(root)+'/','../'));
   if(course==='CSCI3160'&&rel==='exercise/Ex02-分治与线性合并.md')text=text.replaceAll('${a,b\\}$','$\\{a,b\\}$').replaceAll('${c,d\\}$','$\\{c,d\\}$');
   if(course==='CSCI3230'&&/^T\d/.test(rel))text=text.replace('CSCI3230 (ESTR3108) Fundamentals','CSCI3230 Fundamentals');
   if(course==='CSCI3230'&&rel==='L05-P4-层次聚类.md')text=text.replaceAll('\\rvertd','\\rvert d');
   // Memory paths are internal even when their visible labels are course concepts.
   text=text.replace(/\]\(([^)\n]*课程索引[^)\n]*)\)/g,'](local:course-index)');
   if(/vince-course|AGENTS\.md|CLAUDE\.md|\/Users\//.test(text))throw new Error('Review metadata in '+course+'/'+rel);
   const out=path.join(dest,course,rel);mkdirSync(path.dirname(out),{recursive:true});writeFileSync(out,text);
   report.push({key:course+'/'+rel,sourceSha256:createHash('sha256').update(source).digest('hex'),publishedSha256:createHash('sha256').update(text).digest('hex'),projection:source!==text});
  }
 }
 mkdirSync(dest,{recursive:true});
 writeFileSync(manifest,JSON.stringify(report,null,2)+'\n');
 return report;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const [desktop,...options]=process.argv.slice(2);
 if(!desktop||desktop.startsWith('--')||options.length>1||options.some(x=>!x.startsWith('--course=')))
  throw new Error('Usage: node tools/study-import.mjs /path/to/Desktop [--course=CSCI3230]');
 const courses=options.length?[options[0].slice('--course='.length)]:COURSES;
 const result=importNotes(desktop,fileURLToPath(new URL('./study-content/',import.meta.url)),{courses});
 console.log(JSON.stringify(Object.fromEntries(courses.map(c=>[c,result.filter(d=>d.key.startsWith(c+'/')).length]))));
}
