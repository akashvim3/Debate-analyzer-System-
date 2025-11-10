// Dashboard Functionality
document.addEventListener('DOMContentLoaded', () => {
    loadDashboardData();
    initActivityChart();
});

function loadDashboardData() {
    const analyses = StorageManager.getAnalyses();

    // Calculate stats
    const totalAnalyses = analyses.length;
    const thisWeek = getThisWeekCount(analyses);
    const fallaciesDetected = getTotalFallacies(analyses);
    const avgScore = getAverageScore(analyses);

    // Update stat cards
    document.getElementById('totalAnalyses').textContent = totalAnalyses;
    document.getElementById('thisWeek').textContent = thisWeek;
    document.getElementById('fallaciesDetected').textContent = fallaciesDetected;
    document.getElementById('avgScore').textContent = avgScore + '%';

    // Load recent analyses
    loadRecentAnalyses(analyses.slice(0, 5));

    // Load top fallacies
    loadTopFallacies(analyses);
}

function getThisWeekCount(analyses) {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    return analyses.filter(a => new Date(a.timestamp) > oneWeekAgo).length;
}

function getTotalFallacies(analyses) {
    return analyses.reduce((total, analysis) => {
        return total + (analysis.fallacies ? analysis.fallacies.length : 0);
    }, 0);
}

function getAverageScore(analyses) {
    if (analyses.length === 0) return 0;

    const totalScore = analyses.reduce((sum, analysis) => {
        // Calculate quality score based on low bias and few fallacies
        const biasScore = analysis.bias ? (100 - analysis.bias.score) : 50;
        const fallacyPenalty = analysis.fallacies ? analysis.fallacies.length * 5 : 0;
        const score = Math.max(0, biasScore - fallacyPenalty);
        return sum + score;
    }, 0);

    return Math.round(totalScore / analyses.length);
}

function loadRecentAnalyses(analyses) {
    const container = document.getElementById('recentAnalyses');

    if (analyses.length === 0) {
        container.innerHTML = `
            <div class="empty-state-small">
                <i class="fas fa-inbox"></i>
                <p>No analyses yet. <a href="analyzer.html">Start your first analysis</a></p>
            </div>
        `;
        return;
    }

    container.innerHTML = analyses.map(analysis => {
        const date = new Date(analysis.timestamp).toLocaleDateString();
        const tone = analysis.tone?.overallTone || 'Unknown';
        const fallacies = analysis.fallacies?.length || 0;

        return `
            <div class="recent-item">
                <div class="recent-icon">
                    <i class="fas fa-file-alt"></i>
                </div>
                <div class="recent-info">
                    <h4>${analysis.speaker || 'Debate Analysis'}</h4>
                    <p>${analysis.text?.substring(0, 80)}...</p>
                    <div class="recent-meta">
                        <span><i class="fas fa-calendar"></i> ${date}</span>
                        <span><i class="fas fa-microphone"></i> ${tone}</span>
                        <span><i class="fas fa-exclamation"></i> ${fallacies} fallacies</span>
                    </div>
                </div>
                <button class="btn btn-secondary btn-small" onclick="viewAnalysis(${analysis.id})">
                    View
                </button>
            </div>
        `;
    }).join('');
}

function loadTopFallacies(analyses) {
    const fallacyCounts = {};

    analyses.forEach(analysis => {
        if (analysis.fallacies) {
            analysis.fallacies.forEach(fallacy => {
                fallacyCounts[fallacy.name] = (fallacyCounts[fallacy.name] || 0) + 1;
            });
        }
    });

    const sortedFallacies = Object.entries(fallacyCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    const container = document.getElementById('topFallacies');

    if (sortedFallacies.length === 0) {
        container.innerHTML = `
            <div class="empty-state-small">
                <p>No fallacies detected yet</p>
            </div>
        `;
        return;
    }

    const maxCount = sortedFallacies[0][1];

    container.innerHTML = sortedFallacies.map(([name, count]) => {
        const percentage = (count / maxCount) * 100;
        return `
            <div class="fallacy-item">
                <div class="fallacy-name">${name}</div>
                <div class="fallacy-bar">
                    <div class="fallacy-fill" style="width: ${percentage}%"></div>
                </div>
                <div class="fallacy-count">${count}</div>
            </div>
        `;
    }).join('');
}

function initActivityChart() {
    const canvas = document.getElementById('activityChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const analyses = StorageManager.getAnalyses();

    // Get last 7 days data
    const days = 7;
    const data = Array(days).fill(0);
    const labels = [];

    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));

        const dayStart = new Date(date.setHours(0, 0, 0, 0));
        const dayEnd = new Date(date.setHours(23, 59, 59, 999));

        data[days - 1 - i] = analyses.filter(a => {
            const timestamp = new Date(a.timestamp);
            return timestamp >= dayStart && timestamp <= dayEnd;
        }).length;
    }

    drawBarChart(ctx, labels, data, canvas.width, canvas.height);
}

function drawBarChart(ctx, labels, data, width, height) {
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    const barWidth = chartWidth / data.length;
    const maxValue = Math.max(...data, 1);

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw bars
    data.forEach((value, index) => {
        const barHeight = (value / maxValue) * chartHeight;
        const x = padding + index * barWidth + barWidth * 0.2;
        const y = height - padding - barHeight;

        // Bar
        ctx.fillStyle = '#6366f1';
        ctx.fillRect(x, y, barWidth * 0.6, barHeight);

        // Label
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '12px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(labels[index], x + barWidth * 0.3, height - padding + 20);

        // Value
        if (value > 0) {
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 14px Inter';
            ctx.fillText(value, x + barWidth * 0.3, y - 5);
        }
    });
}

function viewAnalysis(id) {
    sessionStorage.setItem('viewAnalysis', id);
    window.location.href = 'analyzer.html?view=' + id;
}
