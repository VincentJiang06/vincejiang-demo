import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {BASE} from './study.mjs';

const template = name => readFileSync(new URL('../templates/' + name, import.meta.url), 'utf8');
const bootstrap = template('study-theme.js');
const cssVersion = createHash('sha256').update(template('study-appearance.css')).digest('hex').slice(0,12);
const initialize = '<script>' + bootstrap + '</script>';
export const appearanceStyle = '<link rel="stylesheet" href="' + BASE + 'study-appearance.css?v=' + cssVersion + '">';
export const appearanceControl = '<label class="study-appearance" title="切换外观"><span aria-hidden="true">◐</span><select id="study-theme" aria-label="Study 外观"><option value="system">跟随系统</option><option value="light">浅色</option><option value="dark">深色</option></select></label>';

export function themeRedirect(html) {
  return html.replace('<meta charset="utf-8">','<meta charset="utf-8">'+initialize+appearanceStyle)
    .replace(/<html\b/,'<html data-study-redirect');
}
