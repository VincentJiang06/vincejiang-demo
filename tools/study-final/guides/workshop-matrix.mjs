import assert from 'node:assert/strict';
import {esc} from '../../study.mjs';

// Rows are true classes. Values come from the saved FashionMNIST example.
const labels=['T-shirt','Trouser','Pullover','Dress','Coat','Sandal','Shirt','Sneaker','Bag','Boot'];
const cells=[
  [817,1,13,26,2,4,127,0,10,0],
  [1,969,0,21,4,0,3,0,2,0],
  [20,0,723,10,111,1,133,0,2,0],
  [57,26,9,825,17,0,63,0,3,0],
  [1,3,52,35,726,0,182,0,1,0],
  [0,0,0,0,0,970,0,21,2,7],
  [154,1,56,23,52,0,704,0,10,0],
  [0,0,0,0,0,23,0,957,2,18],
  [5,2,0,3,3,7,15,2,962,1],
  [0,0,0,0,0,15,0,53,1,931]
];
const sum=values=>values.reduce((a,b)=>a+b,0);
assert.equal(sum(cells.map((row,i)=>row[i])),8584);
assert(cells.every(row=>sum(row)===1000&&row.length===10));
const columns=labels.map((_,j)=>sum(cells.map(row=>row[j])));
export function classMatrix(){
  const select=(name,id,initial)=>`<label>${name}<select aria-label="${name}" data-axis="${id}">${labels.map((s,i)=>`<option value="${i}"${initial===i?' selected':''}>${s}</option>`).join('')}</select></label>`;
  const data=cells.map((row,i)=>`<tr><th scope="row">${labels[i]}</th>${row.map((v,j)=>
    `<td><button aria-label="${esc('真实 '+labels[i]+'，预测 '+labels[j]+'，共 '+v+' 件')}" data-cell="${i},${j}"${j===i?' class="diagonal"':''} aria-pressed="false">${v}</button></td>`).join('')}<td>${sum(row)}</td></tr>`).join('');
  return `<div class="clothing">
    <div class="axes">${select('真实类别','actual',4)}${select('预测类别','predicted',6)}</div>
    <p>选择类别或点表格中的数字，在同一格上比较两种分母。</p>
    <div class="gridtable" tabindex="0"><table aria-label="服饰分类混淆矩阵，行为真实类别，列为预测类别">
     <thead><tr><th scope="col">真 ↓　预测 →</th>${labels.map(s=>'<th scope="col">'+s+'</th>').join('')}<th scope="col">合计</th></tr></thead>
     <tbody>${data}</tbody><tfoot><tr><th scope="row">合计</th>${columns.map(n=>'<td>'+n+'</td>').join('')}<td>${sum(columns)}</td></tr></tfoot>
    </table></div>
    <output aria-live="polite"></output></div>`;
}
