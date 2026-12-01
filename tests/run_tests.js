// Capstone Compass — automated checks for the rule-based engine.
// Run from the repository root:  node tests/run_tests.js
// It loads the functions straight from app/index.html, so the tests always match the app.
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'app', 'index.html'), 'utf8');
const js = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'));
function grab(name) {
  const i = js.indexOf('function ' + name + '(');
  if (i < 0) throw new Error('function not found: ' + name);
  let depth = 0;
  for (let k = js.indexOf('{', i); k < js.length; k++) {
    if (js[k] === '{') depth++;
    else if (js[k] === '}' && --depth === 0) return js.slice(i, k + 1);
  }
}
const grabConst = n => { const i = js.indexOf('const ' + n + '='); return js.slice(i, js.indexOf(';\n', i) + 1); };

const src = [grabConst('MISSING'), grabConst('SUSPECT'), 'const P=(...x)=>x;', 'const S={data:null,plan:null};',
  'const EXAMPLE_PLAN={title:"Example"};', grab('parseCSV'), grab('profile'), grab('sampleData'), grab('recommend'), grab('cleanCSV'),
  'module.exports={parseCSV,profile,sampleData,recommend,cleanCSV,S,MISSING};'].join('\n');
const m = { exports: {} };
new Function('module', src)(m);
const { profile, sampleData, recommend, cleanCSV, S, parseCSV } = m.exports;

let pass = 0, fail = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  ok ? pass++ : fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok ? '' : `  (expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)})`}`);
}

// ---------- 1. Test advisor ----------
const base = { goal: 'compare', dv: 'continuous', groups: '2', design: 'indep', iv: 'continuous', normal: 'yes', scaleKind: 'rel', medKind: 'med' };
const cases = [
  [{}, 'Independent samples t-test'],
  [{ normal: 'no' }, 'Mann-Whitney U test'],
  [{ groups: '3' }, 'One-way ANOVA'],
  [{ groups: '3', normal: 'no' }, 'Kruskal-Wallis test'],
  [{ design: 'paired' }, 'Paired samples t-test'],
  [{ design: 'paired', normal: 'no' }, 'Wilcoxon signed-rank test'],
  [{ goal: 'relate' }, 'Pearson correlation'],
  [{ goal: 'relate', dv: 'ordinal' }, 'Spearman rank correlation'],
  [{ goal: 'predict', dv: 'binary' }, 'Binomial logistic regression'],
  [{ goal: 'predict' }, 'Multiple linear regression'],
  [{ goal: 'scale' }, 'Reliability Analysis'],
  [{ goal: 'mediate' }, 'Mediation analysis (medmod)'],
  [{ dv: 'nominal' }, 'Chi-square test of association'],
];
console.log('\n1. Test advisor');
for (const [c, want] of cases) check(`${JSON.stringify(c) || 'default'} -> ${want}`, recommend({ ...base, ...c }).test, want);

// ---------- 2. Data checker on the generated example ----------
console.log('\n2. Data checker (generated example survey)');
const rows = sampleData().map(r => r.map(v => String(v ?? '')));
const pr = profile(rows);
const by = Object.fromEntries(pr.map(c => [c.name, c]));
check('60 responses', rows.length - 1, 60);
check('12 variables', pr.length, 12);
check('measure types', pr.map(c => c.type), ['ID', 'ID', 'Nominal', 'Nominal', 'Continuous', 'Ordinal', 'Ordinal', 'Ordinal', 'Ordinal', 'Ordinal', 'Continuous', 'Continuous']);
check('missing: SM_Hours 1, SQ5 1, CGPA 1', [by.SM_Hours.miss, by.SQ5.miss, by.CGPA.miss], [1, 1, 1]);
check('99 code detected in SQ3', by.SQ3.sus, 1);
check('inconsistent Gender labels detected', by.Gender.caseIssue, true);

S.data = { rows, name: 'example', prof: pr };
const clean = parseCSV(cleanCSV());
const g = new Set(clean.slice(1).map(r => r[2]));
check('cleaned Gender has 3 categories', [...g].sort(), ['Female', 'Male', 'Prefer not to say']);
check('99 removed from SQ3 in cleaned file', clean.slice(1).some(r => r[7] === '99'), false);

// ---------- 3. Known gap (documented in the report) ----------
console.log('\n3. Known gap');
const over10 = rows.slice(1).filter(r => +r[11] > 10).length;
console.log(`INFO  ${over10} CGPA values exceed 10 and are not flagged yet (range checks are planned).`);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
