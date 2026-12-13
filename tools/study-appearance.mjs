import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {BASE} from './study.mjs';

const template = name => readFileSync(new URL('../templates/' + name, import.meta.url), 'utf8');
const bootstrap = template('study-theme.js');
const cssVersion = createHash('sha256').update(template('study-appearance.css')).digest('hex').slice(0,12);
const initialize = '<script>' + bootstrap + '</script>';
export const appearanceStyle = '<link rel="stylesheet" href="' + BASE + 'study-appearance.css?v=' + cssVersion + '">';
export const appearanceControl = '<label class="study-appearance" title="切换外观"><span aria-hidden="true">◐</span><select id="study-theme" aria-label="Study 外观"><option value="system">跟随系统</option><option value="light">浅色</option><option value="dark">深色</option></select></label>';

// Standalone books retain their own navigation and embedded content.
const toolbar = {
  csci3130: '<a class="jump"',
  csci3150: '<div class="buttons">',
  csci3160: '<div class="tools">',
  csci3230: '<div class="acts">',
  quick: '<div class="actions">'
};

export function themeReader(html, name) {
  // The algorithm reader already shipped a private copy of this script and selector.
  if (name === 'csci3160') {
    html = html.replace(/<script>\/\/ Inlined before styles[\s\S]*?<\/script>/, '')
      .replace(/<label>外观<select id="study-theme"[\s\S]*?<\/select><\/label>/, '');
  }
  const slot = toolbar[name];
  if (!html.includes(slot)) throw Error('Missing appearance control slot for '+name);
  const content = name === 'csci3130' ? appearanceControl + slot : slot + appearanceControl;
  return html.replace('<meta charset="utf-8">','<meta charset="utf-8">'+initialize)
    .replace('</head>',appearanceStyle+'</head>')
    .replace(/<html\b/, '<html data-study-reader="'+name+'"')
    .replace(slot,content);
}

export function themeRedirect(html) {
  return html.replace('<meta charset="utf-8">','<meta charset="utf-8">'+initialize+appearanceStyle)
    .replace(/<html\b/,'<html data-study-redirect');
}

export function editionReader(html, name, links, metadata) {
  if (!html.includes('<!--study-routes-->')) throw Error('Missing Study navigation in '+name);
  return html.replace('<meta charset="utf-8">','<meta charset="utf-8">'+initialize)
    .replace('</head>',metadata+appearanceStyle+'</head>')
    .replace(/<html\b/, '<html data-study-reader="edition" data-edition="'+name+'"')
    .replace('<!--study-routes-->', '<div class="study-routebar" role="navigation" aria-label="期末复习">'+links+appearanceControl+'</div>');
}
