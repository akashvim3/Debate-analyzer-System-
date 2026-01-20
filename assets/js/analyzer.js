// Analyzer Functionality - Complete Version (frontend-only)
// Requires: utils.js (NotificationSystem, ExportUtils, PerformanceMonitor, StorageManager)

const debateInput = document.getElementById('debateInput');
const charCount = document.getElementById('charCount');
const analyzeBtn = document.getElementById('analyzeBtn');
const clearBtn = document.getElementById('clearBtn');
const analysisStatus = document.getElementById('analysisStatus');
const speakerSelect = document.getElementById('speakerSelect');

// Logical Fallacies Database (keyword heuristics)
const fallaciesDatabase = [
  { name: 'Ad Hominem', keywords: ["you clearly","you don't understand","incompetent","stupid","ignorant","you're wrong","you lack","you failed"], description: 'Attacking the person instead of the argument.', severity: 'high' },
  { name: 'Straw Man', keywords: ["you're saying","so what you mean","you want to","you believe that","your position is","you claim"], description: 'Misrepresenting the opponent’s argument to attack an easier version.', severity: 'high' },
  { name: 'Red Herring', keywords: ['but what about',"let's talk about",'the real issue','instead','more important','actually'], description: 'Introducing irrelevant information to distract.', severity: 'moderate' },
  { name: 'Slippery Slope', keywords: ['will lead to','next thing','eventually',"then we'll","it's only a matter",'soon','inevitable'], description: 'Claiming small actions will cause extreme outcomes without evidence.', severity: 'high' },
  { name: 'Hasty Generalization', keywords: ['everyone knows','always','never','every single','all of them','nobody','everybody'], description: 'Drawing broad conclusions from insufficient evidence.', severity: 'moderate' },
  { name: 'Appeal to Authority', keywords: ['experts say','studies show','everyone agrees',"it's proven",'scientists believe','research shows'], description: 'Invoking authority without adequate context or support.', severity: 'low' },
  { name: 'False Dilemma', keywords: ['either','only two options','you must choose',"it's one or the other","either you're with",'black and white'], description: 'Presenting two choices when more exist.', severity: 'moderate' },
  { name: 'Bandwagon', keywords: ['everyone is','most people','popular opinion','majority','everyone else','widely accepted'], description: 'Arguing something is true because many believe it.', severity: 'low' },
  { name: 'Appeal to Emotion', keywords: ['think of the children','imagine if','how would you feel','tragic','heartbreaking','devastating'], description: 'Using emotion instead of logic as primary support.', severity: 'moderate' },
  { name: 'Circular Reasoning', keywords: ['because it is',"that's just how","it's true because",'obviously','clearly','self-evident'], description: 'Assuming the conclusion in the premise.', severity: 'moderate' },
  { name: 'False Cause', keywords: ['caused by','because of','resulted in','led to','due to','as a result'], description: 'Confusing correlation with causation.', severity: 'moderate' },
  { name: 'Appeal to Ignorance', keywords: ['no evidence against',"can't prove",'no one has shown',"hasn't been disproven","we don't know"], description: 'Claiming truth due to lack of disproof.', severity: 'moderate' }
];

// Tone Analysis Keywords (simple features)
const toneKeywords = {
  aggressive: ['attack','destroy','crush','wrong','fail','disaster','terrible','pathetic','ridiculous','absurd'],
  confident: ['certainly','definitely','clearly','obviously','undoubtedly','proven','fact','absolutely','guaranteed'],
  neutral: ['perhaps','might','could','possibly','may','suggest','indicate','seems','appears'],
  persuasive: ['imagine','consider','think about','realize','understand','believe','recognize','acknowledge']
};

// Bias Keywords
const biasKeywords = {
  political: ['liberal','conservative','left-wing','right-wing','democrat','republican','progressive','socialist'],
  loaded: ['obviously','clearly','everyone knows','undeniable','ridiculous','absurd','insane','crazy'],
  selective: ['ignore','convenient','cherry-pick','only mention','fail to','refuse to',"won't admit"]
};

// Character Counter
if (debateInput && charCount) {
  debateInput.addEventListener('input', () => {
    const count = debateInput.value.length;
    charCount.textContent = `${count} characters`;
    charCount.style.color = count > 5000 ? 'var(--warning-color)' : 'var(--text-muted)';
  });
}

// Clear Button
if (clearBtn) {
  clearBtn.addEventListener('click', () => {
    if (confirm('Clear the input?')) {
      debateInput.value = '';
      charCount.textContent = '0 characters';
      resetAnalysis();
    }
  });
}

// Tabs
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');
tabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const name = btn.getAttribute('data-tab');
    tabButtons.forEach(b => b.classList.remove('active'));
    tabPanes.forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`${name}Tab`).classList.add('active');
  });
});

// Analyze
if (analyzeBtn) {
  analyzeBtn.addEventListener('click', () => {
    const text = (debateInput.value || '').trim();
    if (!text) return NotificationSystem.error('Please enter debate text to analyze');
    if (text.length < 50) return NotificationSystem.warning('Enter at least 50 characters for meaningful analysis');
    if (text.length > 10000) return NotificationSystem.error('Maximum length is 10,000 characters');
    performAnalysis(text);
  });
}

function performAnalysis(text) {
  updateStatus('Analyzing...', 'analyzing');
  analyzeBtn.disabled = true;
  analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
  PerformanceMonitor.start('analysis');
  setTimeout(() => {
    try {
      const tone = analyzeTone(text);
      const bias = analyzeBias(text);
      const fallacies = analyzeFallacies(text);

      displayToneResults(tone);
      displayBiasResults(bias);
      displayFallacyResults(fallacies);
      displaySummary(tone, bias, fallacies, text);
      updateQuickMetrics(tone, bias, fallacies);

      saveAnalysis(text, tone, bias, fallacies);

      const ms = PerformanceMonitor.end('analysis');
      console.log(`Analysis in ${ms?.toFixed?.(2) || ms} ms`);
      updateStatus('Analysis Complete', 'complete');
      NotificationSystem.success('Analysis complete');
    } catch (e) {
      console.error(e);
      updateStatus('Error', 'error');
      NotificationSystem.error('Analysis failed — please try again');
    } finally {
      analyzeBtn.disabled = false;
      analyzeBtn.innerHTML = '<i class="fas fa-chart-line"></i> Analyze Debate';
    }
  }, 1200 + Math.random() * 800);
}

// Tone
function analyzeTone(text) {
  const lower = text.toLowerCase();
  const words = Math.max(1, text.trim().split(/\s+/).length);
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
  const exclamations = (text.match(/!/g) || []).length;
  const questions = (text.match(/?/g) || []).length;

  const scores = { confidence: 0, aggression: 0, persuasiveness: 0, neutrality: 0 };
  Object.entries(toneKeywords).forEach(([tone, list]) => {
    list.forEach(k => {
      const matches = (lower.match(new RegExp(k.replace(/[.*+?^${}()|[]\\]/g, '\\$&'), 'g')) || []).length;
      if (tone === 'aggressive') scores.aggression += matches * 15;
      if (tone === 'confident') scores.confidence += matches * 12;
      if (tone === 'neutral') scores.neutrality += matches * 10;
      if (tone === 'persuasive') scores.persuasiveness += matches * 14;
    });
  });

  scores.aggression += exclamations * 5;
  scores.persuasiveness += questions * 3;

  scores.confidence = Math.min(100, Math.round((scores.confidence / words) * 100));
  scores.aggression = Math.min(100, Math.round((scores.aggression / words) * 100));
  scores.persuasiveness = Math.min(100, Math.round((scores.persuasiveness / words) * 100));
  scores.neutrality = Math.min(100, Math.round(((scores.neutrality / words) * 100) || 30));

  const max = Math.max(scores.confidence, scores.aggression, scores.persuasiveness, scores.neutrality);
  let overallTone = 'Neutral';
  if (max === scores.aggression && scores.aggression > 40) overallTone = 'Aggressive';
  else if (max === scores.confidence && scores.confidence > 40) overallTone = 'Confident';
  else if (max === scores.persuasiveness && scores.persuasiveness > 40) overallTone = 'Persuasive';

  return { scores, overallTone, details: { sentences, exclamations, questions, words } };
}

// Bias
function analyzeBias(text) {
  const lower = text.toLowerCase();
  let score = 0;
  const detectedBiases = { confirmation: false, selective: false, loaded: false, political: false };
  const detectedTerms = [];

  biasKeywords.loaded.forEach(k => {
    if (lower.includes(k)) { score += 15; detectedBiases.loaded = true; detectedTerms.push({ type: 'loaded', term: k }); }
  });
  biasKeywords.selective.forEach(k => {
    if (lower.includes(k)) { score += 12; detectedBiases.selective = true; detectedTerms.push({ type: 'selective', term: k }); }
  });
  biasKeywords.political.forEach(k => {
    if (lower.includes(k)) { score += 10; detectedBiases.political = true; detectedTerms.push({ type: 'political', term: k }); }
  });
  ['always','never','everyone','nobody','all','none'].forEach(k => {
    if (lower.includes(k)) { score += 5; detectedBiases.confirmation = true; }
  });

  score = Math.min(100, score);
  const level = score > 60 ? 'High' : score > 30 ? 'Moderate' : 'Low';
  return { score, level, lean: 'Center', detectedBiases, detectedTerms: detectedTerms.slice(0, 6) };
}

// Fallacies
function analyzeFallacies(text) {
  const lower = text.toLowerCase();
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const found = [];

  fallaciesDatabase.forEach(f => {
    for (const kw of f.keywords) {
      if (lower.includes(kw)) {
        const s = sentences.find(ss => ss.toLowerCase().includes(kw));
        if (s && !found.find(x => x.name === f.name)) {
          found.push({ name: f.name, description: f.description, severity: f.severity, example: s.trim(), keyword: kw });
        }
      }
    }
  });

  return found;
}

// Display: Tone
function displayToneResults(results) {
  const pane = document.getElementById('toneAnalysis');
  const empty = document.querySelector('#toneTab .empty-state');
  if (empty) empty.style.display = 'none';
  pane.classList.remove('hidden');

  updateProgressBar('confidence', results.scores.confidence);
  updateProgressBar('aggression', results.scores.aggression);
  updateProgressBar('persuasiveness', results.scores.persuasiveness);
  updateProgressBar('neutrality', results.scores.neutrality);
}

// Display: Bias
function displayBiasResults(results) {
  const pane = document.getElementById('biasAnalysis');
  const empty = document.querySelector('#biasTab .empty-state');
  if (empty) empty.style.display = 'none';
  pane.classList.remove('hidden');

  const indicator = document.getElementById('biasIndicator');
  indicator.style.left = `${results.score / 2}%`;

  document.getElementById('biasDescription').textContent = `${results.level} bias detected (Score: ${results.score}/100)`;
  document.getElementById('confirmationBias').textContent = results.detectedBiases.confirmation ? 'Detected - Use of absolute language and generalizations' : 'Not detected';
  document.getElementById('selectiveEvidence').textContent = results.detectedBiases.selective ? 'Detected - Selective presentation of information' : 'Not detected';
  document.getElementById('loadedLanguage').textContent = results.detectedBiases.loaded ? 'Detected - Emotionally charged or biased terminology' : 'Not detected';
}

// Display: Fallacies
function displayFallacyResults(list) {
  const pane = document.getElementById('fallaciesAnalysis');
  const empty = document.querySelector('#fallaciesTab .empty-state');
  const container = document.getElementById('fallaciesList');
  if (empty) empty.style.display = 'none';
  pane.classList.remove('hidden');

  if (!list.length) {
    container.innerHTML = `
      <div style="text-align:center; padding:2rem; color:var(--text-secondary);">
        <i class="fas fa-check-circle" style="font-size:3rem; color:var(--success-color); margin-bottom:1rem;"></i>
        <p>No logical fallacies detected in this segment.</p>
      </div>`;
    return;
  }

  container.innerHTML = list.map(f => `
    <div class="fallacy-detected" data-severity="${f.severity}">
      <div class="fallacy-header">
        <span class="fallacy-name">${f.name}</span>
        <span class="fallacy-badge ${f.severity}">${f.severity}</span>
      </div>
      <div class="fallacy-text">
        <i class="fas fa-quote-left"></i>
        <span>${f.example}</span>
        <i class="fas fa-quote-right"></i>
      </div>
      <div class="fallacy-explanation"><strong>Explanation:</strong> ${f.description}</div>
    </div>
  `).join('');
}

// Display: Summary
function displaySummary(tone, bias, fallacies, originalText) {
  const pane = document.getElementById('summaryAnalysis');
  const empty = document.querySelector('#summaryTab .empty-state');
  const box = document.getElementById('summaryContent');
  if (empty) empty.style.display = 'none';
  pane.classList.remove('hidden');

  const fallacyCount = fallacies.length;
  const critical = fallacies.filter(f => f.severity === 'high').length;
  const words = tone.details.words;

  const quality = calculateQualityScore(tone, bias, fallacies);

  box.innerHTML = `
    <div class="summary-overview">
      <div class="quality-score">
        <div class="score-circle" data-score="${quality}">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" />
            <circle cx="50" cy="50" r="45" stroke-dasharray="${quality * 2.83} 283" />
          </svg>
          <div class="score-text">
            <span class="score-number">${quality}</span>
            <span class="score-label">Quality Score</span>
          </div>
        </div>
        <p class="score-description">${getQualityDescription(quality)}</p>
      </div>
    </div>

    <div class="summary-section">
      <h5><i class="fas fa-info-circle"></i> Analysis Summary</h5>
      <div class="summary-stats">
        <div class="stat-item"><span class="stat-label">Word Count</span><span class="stat-value">${words}</span></div>
        <div class="stat-item"><span class="stat-label">Sentences</span><span class="stat-value">${tone.details.sentences}</span></div>
        <div class="stat-item"><span class="stat-label">Fallacies</span><span class="stat-value">${fallacyCount}</span></div>
        <div class="stat-item"><span class="stat-label">Bias Level</span><span class="stat-value">${bias.level}</span></div>
      </div>
    </div>

    <div class="summary-section">
      <h5><i class="fas fa-microphone-alt"></i> Tone Analysis</h5>
      <p>Overall tone is <strong>${tone.overallTone}</strong> with ${tone.scores.confidence}% confidence, ${tone.scores.aggression}% aggression, and ${tone.scores.persuasiveness}% persuasiveness.</p>
    </div>

    <div class="summary-section">
      <h5><i class="fas fa-balance-scale"></i> Bias Assessment</h5>
      <p>Bias level is <strong>${bias.level}</strong> with a score of ${bias.score}/100. ${bias.detectedBiases.loaded ? 'Loaded language detected.' : 'Language appears relatively neutral.'}</p>
    </div>

    <div class="summary-section">
      <h5><i class="fas fa-exclamation-triangle"></i> Logical Fallacies</h5>
      <p>${fallacyCount ? `Detected <strong>${fallacyCount}</strong> fallac${fallacyCount === 1 ? 'y' : 'ies'}${critical ? `, including <strong>${critical}</strong> critical.` : '.'}` : 'No fallacies detected.'}</p>
    </div>

    <div class="summary-section">
      <h5><i class="fas fa-lightbulb"></i> Recommendations</h5>
      <ul>
        ${tone.scores.aggression > 50 ? '<li>Adopt a more neutral tone to enhance credibility.</li>' : ''}
        ${bias.score > 40 ? '<li>Broaden sources to reduce perceived bias.</li>' : ''}
        ${fallacyCount > 2 ? '<li>Address identified fallacies to strengthen logic.</li>' : ''}
        ${tone.details.exclamations > 3 ? '<li>Reduce exclamation marks for professional tone.</li>' : ''}
        ${fallacyCount === 0 && bias.score < 30 ? '<li>Strong structure and balance — keep it up.</li>' : ''}
      </ul>
    </div>
  `;
}

// Metrics + helpers
function calculateQualityScore(tone, bias, fallacies) {
  let score = 100;
  score -= bias.score * 0.3;
  score -= fallacies.length * 8;
  if (tone.scores.aggression > 60) score -= (tone.scores.aggression - 60) * 0.5;
  if (tone.scores.persuasiveness > 60 && tone.scores.aggression < 40) score += 10;
  return Math.max(0, Math.min(100, Math.round(score)));
}
function getQualityDescription(s) {
  if (s >= 90) return 'Excellent - strong logical foundation';
  if (s >= 75) return 'Good - minor improvements possible';
  if (s >= 60) return 'Fair - several issues to address';
  if (s >= 40) return 'Below average - significant weaknesses';
  return 'Poor - major improvements needed';
}
function updateQuickMetrics(tone, bias, fallacies) {
  document.getElementById('overallTone').textContent = tone.overallTone;
  document.getElementById('biasScore').textContent = `${bias.score}/100`;
  document.getElementById('fallacyCount').textContent = fallacies.length;
}
function updateProgressBar(id, value) {
  const fill = document.getElementById(`${id}Fill`);
  const valueEl = document.getElementById(`${id}Value`);
  if (!fill || !valueEl) return;
  fill.style.transition = 'width 1s ease';
  fill.style.width = `${value}%`;
  animatePercent(valueEl, value);
  if (id === 'aggression') fill.style.background = value > 60 ? 'var(--danger-color)' : value > 30 ? 'var(--warning-color)' : 'var(--success-color)';
  else if (id === 'neutrality') fill.style.background = value > 60 ? 'var(--success-color)' : 'var(--primary-color)';
  else fill.style.background = 'var(--primary-color)';
}
function animatePercent(el, end) {
  let cur = 0; const step = Math.max(1, Math.round(end / 20));
  const t = setInterval(() => { cur += step; if (cur >= end) { cur = end; clearInterval(t); } el.textContent = `${cur}%`; }, 30);
}
function updateStatus(msg, state) {
  const label = analysisStatus?.querySelector('span:last-child');
  const dot = analysisStatus?.querySelector('.status-indicator');
  if (label) label.textContent = msg;
  if (dot) dot.style.background = state === 'analyzing' ? '#f59e0b' : state === 'complete' ? '#10b981' : state === 'error' ? '#ef4444' : '#6366f1';
}
function saveAnalysis(text, tone, bias, fallacies) {
  StorageManager.saveAnalysis({ text, speaker: speakerSelect?.value || 'Speaker 1', tone, bias, fallacies, timestamp: new Date().toISOString() });
}
function resetAnalysis() {
  document.querySelectorAll('.tone-analysis, .bias-analysis, .fallacies-analysis, .summary-analysis').forEach(el => el.classList.add('hidden'));
  document.querySelectorAll('.empty-state').forEach(el => el.style.display = 'block');
  document.getElementById('overallTone').textContent = '--';
  document.getElementById('biasScore').textContent = '--';
  document.getElementById('fallacyCount').textContent = '--';
  updateStatus('Ready', 'ready');
  document.querySelector('.tab-btn')?.click();
}

// Export buttons
document.getElementById('exportPDF')?.addEventListener('click', () => {
  NotificationSystem.info('PDF export would use jsPDF in production');
});
document.getElementById('exportCSV')?.addEventListener('click', () => {
  const last = StorageManager.getAnalyses()?.[0];
  if (!last) return NotificationSystem.warning('No analysis to export');
  ExportUtils.exportCSV({ tone: last.tone, bias: last.bias, fallacies: last.fallacies }, `debate-analysis-${Date.now()}.csv`);
  NotificationSystem.success('Exported CSV');
});

// Voice / Upload placeholders
document.getElementById('micBtn')?.addEventListener('click', () => NotificationSystem.info('Voice input would use Web Speech API'));
document.getElementById('uploadBtn')?.addEventListener('click', () => NotificationSystem.info('Upload supports .txt/.doc transcripts in production'));

// View from dashboard
document.addEventListener('DOMContentLoaded', () => {
  const id = new URLSearchParams(location.search).get('view');
  if (id) {
    const analysis = StorageManager.getAnalysis(parseInt(id, 10));
    if (analysis?.text) {
      debateInput.value = analysis.text;
      charCount.textContent = `${analysis.text.length} characters`;
      performAnalysis(analysis.text);
    }
  }
});
