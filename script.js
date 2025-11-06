// Sinal da Sorte Itallo 2.0 - lógica simples de análise
const analyzeBtn = document.getElementById('analyzeBtn');
const exampleBtn = document.getElementById('exampleBtn');
const historyInput = document.getElementById('history');
const resultsEl = document.getElementById('results');
const summaryEl = document.getElementById('summary');
const distributionEl = document.getElementById('distribution');
const suggestionsEl = document.getElementById('suggestions');
const detailsEl = document.getElementById('details');

// cores padrão da roleta (0 é verde)
const REDS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const BLACKS = new Set([...Array.from({length:37}, (_,i)=>i).filter(n=>n!==0 && !REDS.has(n))]);

function parseInput(text){
  // remove espaços e separar por vírgulas; aceitar também espaços e quebra de linha
  const parts = text.split(/[,\n]+/).map(p=>p.trim()).filter(Boolean);
  const nums = [];
  for(const p of parts){
    const n = Number(p);
    if(Number.isFinite(n) && n>=0 && n<=36) nums.push(n);
  }
  return nums;
}

function analyze(nums){
  if(!nums.length) return null;
  const total = nums.length;
  const freq = {};
  for(const n of nums) freq[n] = (freq[n]||0)+1;
  // ordenar por frequência desc
  const freqArray = Object.keys(freq).map(k=>({num: Number(k), count: freq[k]})).sort((a,b)=>b.count-a.count || a.num-b.num);
  // par/ímpar
  const even = nums.filter(n=>n!==0 && n%2===0).length;
  const odd = nums.filter(n=>n%2!==0).length;
  const greens = nums.filter(n=>n===0).length;
  // cores
  const redCount = nums.filter(n=>REDS.has(n)).length;
  const blackCount = nums.filter(n=>BLACKS.has(n)).length;
  // sequência de ausentes (números que não apareceram)
  const absent = [];
  for(let i=0;i<=36;i++){
    if(!(i in freq)) absent.push(i);
  }
  // sugestão simples:
  // - próxima por frequência (número que mais apareceu)
  // - próxima por ausência (número que não aparece há mais tempo): escolher o último absent (highest gap)
  const top = freqArray.slice(0,3).map(x=>x.num);
  const suggestionByFreq = top;
  // candidate absent: choose a few random absent or the earliest absent by value
  const suggestionByAbsent = absent.slice(0,3);
  // analysis details
  return {
    total, freqArray, even, odd, greens, redCount, blackCount, absent, suggestionByFreq, suggestionByAbsent
  };
}

function renderResults(res, nums){
  // Summary
  summaryEl.innerHTML = '';
  const createRow = (k,v)=>`<div class="summary-item"><div>${k}</div><div style="font-weight:700">${v}</div></div>`;
  summaryEl.innerHTML += createRow('Números analisados', res.total);
  summaryEl.innerHTML += createRow('Pares', res.even);
  summaryEl.innerHTML += createRow('Ímpares', res.odd);
  summaryEl.innerHTML += createRow('Verdes (0)', res.greens);
  summaryEl.innerHTML += createRow('Vermelhos', res.redCount);
  summaryEl.innerHTML += createRow('Pretos', res.blackCount);

  // Distribution (freq)
  distributionEl.innerHTML = '';
  const maxCount = res.freqArray.length ? res.freqArray[0].count : 1;
  for(const item of res.freqArray.slice(0,12)){
    const pct = Math.round((item.count / maxCount) * 100);
    const bar = `<div style="margin-bottom:8px"><div style="font-size:13px;color:var(--muted);display:flex;justify-content:space-between"><div>#${item.num}</div><div>${item.count}</div></div><div style="height:8px;background:rgba(255,255,255,0.04);border-radius:6px;margin-top:6px"><div style="width:${pct}%;height:100%;border-radius:6px" class="bar"></div></div></div>`;
    distributionEl.innerHTML += bar;
  }
  if(res.freqArray.length===0) distributionEl.innerHTML = '<div class="summary-item">Nenhum número válido encontrado</div>';

  // Suggestions
  suggestionsEl.innerHTML = '';
  const s1 = `<div class="summary-item"><div>Por frequência</div><div>${res.suggestionByFreq.join(', ') || '-'}</div></div>`;
  const s2 = `<div class="summary-item"><div>Por ausência</div><div>${res.suggestionByAbsent.join(', ') || '-'}</div></div>`;
  suggestionsEl.innerHTML = s1 + s2;

  // Details text
  let details = '';
  details += 'Histórico (ordem enviada): ' + nums.join(', ') + '\n\n';
  details += 'Frequência completa:\n';
  for(const it of res.freqArray) details += `#${it.num} → ${it.count} vezes\n`;
  details += '\nNúmeros ausentes (0–36):\n' + res.absent.join(', ') + '\n';
  details += '\nObservações:\n';
  details += '- Sugestões são heurísticas simples (baseadas em frequência e ausência).\n';
  details += '- Use com responsabilidade; projeto é para fins educacionais.\n';
  detailsEl.textContent = details;

  resultsEl.classList.remove('hidden');
  // scroll to results
  resultsEl.scrollIntoView({behavior:'smooth'});
}

// events
analyzeBtn.addEventListener('click', ()=>{
  const nums = parseInput(historyInput.value);
  const res = analyze(nums);
  if(!res){ alert('Insira pelo menos um número válido entre 0 e 36.'); return; }
  renderResults(res, nums);
});

exampleBtn.addEventListener('click', ()=>{
  historyInput.value = '7, 32, 15, 0, 26, 3, 19, 32, 7, 14, 18, 3, 25, 30';
  analyzeBtn.click();
});

// allow Ctrl+Enter to analyze
historyInput.addEventListener('keydown', (e)=>{
  if(e.ctrlKey && e.key==='Enter') analyzeBtn.click();
});
