// Simple canvas-based chart drawing (no external dependencies)
function drawToneChart() {
    const canvas = document.getElementById('toneChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Sample data
    const data = [65, 45, 70, 35];
    const labels = ['Confidence', 'Aggression', 'Persuasive', 'Neutral'];
    const colors = ['#6366f1', '#ef4444', '#8b5cf6', '#94a3b8'];

    // Draw bars
    const barWidth = width / (data.length * 2);
    const maxValue = Math.max(...data);

    data.forEach((value, index) => {
        const barHeight = (value / 100) * (height - 40);
        const x = (index * 2 + 1) * barWidth;
        const y = height - barHeight - 20;

        // Draw bar
        ctx.fillStyle = colors[index];
        ctx.fillRect(x, y, barWidth, barHeight);

        // Draw label
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '12px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(labels[index], x + barWidth / 2, height - 5);

        // Draw value
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 14px Inter';
        ctx.fillText(value + '%', x + barWidth / 2, y - 5);
    });
}

// Initialize charts when analysis is complete
document.addEventListener('DOMContentLoaded', () => {
    // Chart will be drawn after analysis
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.target.classList.contains('tone-analysis') &&
                !mutation.target.classList.contains('hidden')) {
                setTimeout(drawToneChart, 100);
            }
        });
    });

    const toneAnalysis = document.getElementById('toneAnalysis');
    if (toneAnalysis) {
        observer.observe(toneAnalysis, { attributes: true, attributeFilter: ['class'] });
    }
});

// Responsive chart resize
window.addEventListener('resize', () => {
    const toneAnalysis = document.getElementById('toneAnalysis');
    if (toneAnalysis && !toneAnalysis.classList.contains('hidden')) {
        drawToneChart();
    }
});
