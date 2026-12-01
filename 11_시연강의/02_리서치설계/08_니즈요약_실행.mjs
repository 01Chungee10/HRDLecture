import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

// 원본 CSV는 읽기만 합니다. 실행 위치와 관계없이 이 파일에서 저장소를 찾습니다.
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const sourceDir = resolve(root, '10_시나리오실습/02_가상니즈');
function csv(text) {
  text = text.replace(/^\uFEFF/, '');
  const rows = []; let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = !quoted;
    } else if (c === ',' && !quoted) { row.push(cell); cell = ''; }
    else if (c === '\n' && !quoted) { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (quoted) throw new Error('CSV quoted field is not closed');
  if (cell || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
  const header = rows.shift();
  return rows.filter(r => r.some(Boolean)).map(r => {
    if (r.length !== header.length) throw new Error('CSV column count mismatch');
    return Object.fromEntries(header.map((k, i) => [k, r[i]]));
  });
}
const names = ['01_전체리더_사전명부.csv', '02_교육요구_요청.csv', '03_학습자니즈_설문.csv', '04_인터뷰.csv'];
const inputs = names.map(name => {
  const path = resolve(sourceDir, name), bytes = readFileSync(path), rows = csv(bytes.toString('utf8'));
  return { name, path: relative(root, path).split('\\').join('/'), sha256: createHash('sha256').update(bytes).digest('hex'), rows };
});
const [roster, requests, needs, interviews] = inputs.map(x => x.rows);
if (!inputs.every(x => x.rows.every(r => r.is_synthetic === '1' && r.course_id === 'SYN_COURSE_AI_LEADER_2027_01'))) throw new Error('Unexpected synthetic flag or course ID');
const ids = new Set(roster.map(r => r.leader_id));
if (ids.size !== roster.length || new Set(needs.map(r => r.leader_id)).size !== needs.length) throw new Error('leader_id is not unique');
if (!needs.every(r => ids.has(r.leader_id)) || !interviews.every(r => ids.has(r.leader_id))) throw new Error('Unknown leader_id');
if (![...roster, ...needs].every(r => r.baseline_date === '2027-07-27')) throw new Error('Unexpected baseline date');
const count = (rows, key) => Object.fromEntries([...new Set(rows.map(r => r[key]))].sort().map(value => [value, rows.filter(r => r[key] === value).length]));
const mean = (rows, key) => {
  const values = rows.map(r => r[key]).filter(v => v !== '').map(Number);
  if (!values.every(Number.isFinite)) throw new Error(`Non-numeric value: ${key}`);
  return values.length ? Number((values.reduce((a,b) => a+b,0)/values.length).toFixed(3)) : null;
};
const domains = Object.keys(count(needs,'priority_domain')).map(domain => {
  const rows = needs.filter(r => r.priority_domain === domain);
  return { domain, n: rows.length, denominator: needs.length, percent: Number((100*rows.length/needs.length).toFixed(2)), mean_importance:mean(rows,'importance_1to5'), mean_self_confidence:mean(rows,'current_confidence_1to5') };
});
const summary = {
  schema_version:1, kind:'executed_descriptive_summary_of_synthetic_inputs',
  course_id:'SYN_COURSE_AI_LEADER_2027_01', synthetic:true, baseline_date:'2027-07-27',
  calculation:'Node.js standard library; no language model used for these counts',
  inputs:inputs.map(({rows,...x})=>({...x,rows:rows.length})),
  counts:{roster:roster.length,respondents:needs.length,nonrespondents:roster.length-needs.length,requests:requests.length,interviews:interviews.length},
  response_percent:Number((100*needs.length/roster.length).toFixed(2)),
  domains, barriers:count(needs,'main_barrier'),
  weekly_time_minutes:count(needs,'weekly_time_minutes'),
  digital_self_confidence:count(needs,'digital_confidence_1to5'),
  missing:Object.fromEntries(Object.keys(needs[0]).map(key=>[key,needs.filter(r=>r[key]==='').length])),
  limits:['Synthetic examples; no actual company or participant diagnosis','Self-confidence is not an objective ability score','Survey has 120 respondents out of a roster of 240','Interview statements are not verified behavioral observations','External sources do not establish individual internal skill gaps']
};
writeFileSync(resolve(here,'09_니즈요약_결과.json'), JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify({status:'ok',counts:summary.counts,domains:domains.map(x=>({domain:x.domain,n:x.n})),output:'09_니즈요약_결과.json'},null,2));
