/* Utility Functions for AI Debate Analyzer */

// Local Storage Management
const StorageManager = {
    // Save analysis result
    saveAnalysis(data) {
        const analyses = this.getAnalyses();
        const analysis = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            speaker: data.speaker || 'Speaker 1',
            text: data.text,
            results: data.results,
            tone: data.tone,
            bias: data.bias,
            fallacies: data.fallacies
        };

        analyses.unshift(analysis);

        // Keep only last 50 analyses
        if (analyses.length > 50) {
            analyses.splice(50);
        }

        localStorage.setItem('debateAnalyses', JSON.stringify(analyses));
        return analysis;
    },

    // Get all analyses
    getAnalyses() {
        const data = localStorage.getItem('debateAnalyses');
        return data ? JSON.parse(data) : [];
    },

    // Get single analysis by ID
    getAnalysis(id) {
        const analyses = this.getAnalyses();
        return analyses.find(a => a.id === id);
    },

    // Delete analysis
    deleteAnalysis(id) {
        let analyses = this.getAnalyses();
        analyses = analyses.filter(a => a.id !== id);
        localStorage.setItem('debateAnalyses', JSON.stringify(analyses));
    },

    // Clear all analyses
    clearAll() {
        localStorage.removeItem('debateAnalyses');
    },

    // Export data
    exportData() {
        const analyses = this.getAnalyses();
        return JSON.stringify(analyses, null, 2);
    }
};

// Text Processing Utilities
const TextUtils = {
    // Clean text
    cleanText(text) {
        return text
            .trim()
            .replace(/\s+/g, ' ')
            .replace(/[^ws.,!?;:'"-]/g, '');
    },

    // Split into sentences
    splitSentences(text) {
        return text
            .split(/[.!?]+/)
            .map(s => s.trim())
            .filter(s => s.length > 0);
    },

    // Count words
    countWords(text) {
        return text.split(/\s+/).filter(w => w.length > 0).length;
    },

    // Get word frequency
    getWordFrequency(text) {
        const words = text.toLowerCase().split(/\s+/);
        const frequency = {};

        words.forEach(word => {
            const cleaned = word.replace(/[^w]/g, '');
            if (cleaned.length > 3) {
                frequency[cleaned] = (frequency[cleaned] || 0) + 1;
            }
        });

        return frequency;
    },

    // Calculate reading time
    calculateReadingTime(text) {
        const words = this.countWords(text);
        const minutes = Math.ceil(words / 200); // Average reading speed
        return minutes;
    },

    // Highlight text
    highlightKeywords(text, keywords) {
        let highlighted = text;
        keywords.forEach(keyword => {
            const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
            highlighted = highlighted.replace(regex, `<mark>$&</mark>`);
        });
        return highlighted;
    }
};

// Export Utilities
const ExportUtils = {
    // Export as JSON
    exportJSON(data, filename = 'analysis.json') {
        const blob = new Blob([JSON.stringify(data, null, 2)], {
            type: 'application/json'
        });
        this.download(blob, filename);
    },

    // Export as CSV
    exportCSV(data, filename = 'analysis.csv') {
        let csv = 'Metric,Value\n';

        // Tone data
        if (data.tone) {
            csv += `Overall Tone,${data.tone.overallTone}
`;
            csv += `Confidence,${data.tone.scores.confidence}%
`;
            csv += `Aggression,${data.tone.scores.aggression}%
`;
            csv += `Persuasiveness,${data.tone.scores.persuasiveness}%
`;
            csv += `Neutrality,${data.tone.scores.neutrality}%
`;
        }

        // Bias data
        if (data.bias) {
            csv += `Bias Level,${data.bias.level}
`;
            csv += `Bias Score,${data.bias.score}/100
`;
        }

        // Fallacies
        if (data.fallacies) {
            csv += `Fallacies Detected,${data.fallacies.length}
`;
            data.fallacies.forEach((f, i) => {
                csv += `Fallacy ${i + 1},${f.name}
`;
            });
        }

        const blob = new Blob([csv], { type: 'text/csv' });
        this.download(blob, filename);
    },

    // Export as Text
    exportText(data, filename = 'analysis.txt') {
        let text = 'AI DEBATE ANALYZER - ANALYSIS REPORT\n';
        text += '=' .repeat(50) + '\n\n';

        text += `Date: ${new Date().toLocaleString()}
`;
        text += `Speaker: ${data.speaker || 'Unknown'}

`;

        text += 'TONE ANALYSIS\n';
        text += '-'.repeat(50) + '\n';
        if (data.tone) {
            text += `Overall Tone: ${data.tone.overallTone}
`;
            text += `Confidence: ${data.tone.scores.confidence}%
`;
            text += `Aggression: ${data.tone.scores.aggression}%
`;
            text += `Persuasiveness: ${data.tone.scores.persuasiveness}%
`;
            text += `Neutrality: ${data.tone.scores.neutrality}%

`;
        }

        text += 'BIAS DETECTION\n';
        text += '-'.repeat(50) + '\n';
        if (data.bias) {
            text += `Bias Level: ${data.bias.level}
`;
            text += `Bias Score: ${data.bias.score}/100

`;
        }

        text += 'LOGICAL FALLACIES\n';
        text += '-'.repeat(50) + '\n';
        if (data.fallacies && data.fallacies.length > 0) {
            data.fallacies.forEach((f, i) => {
                text += `${i + 1}. ${f.name}
`;
                text += `   ${f.description}
`;
                text += `   Example: "${f.example}"

`;
            });
        } else {
            text += 'No fallacies detected.\n\n';
        }

        const blob = new Blob([text], { type: 'text/plain' });
        this.download(blob, filename);
    },

    // Download helper
    download(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
};

// Notification System
const NotificationSystem = {
    show(message, type = 'info', duration = 3000) {
        // Remove existing notifications
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();

        // Create notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        // Styles
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '1rem 1.5rem',
            background: type === 'success' ? '#10b981' :
                       type === 'error' ? '#ef4444' :
                       type === 'warning' ? '#f59e0b' : '#6366f1',
            color: 'white',
            borderRadius: '8px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
            zIndex: '10000',
            animation: 'slideIn 0.3s ease',
            fontWeight: '600'
        });

        document.body.appendChild(notification);

        // Auto remove
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, duration);
    },

    success(message) {
        this.show(message, 'success');
    },

    error(message) {
        this.show(message, 'error');
    },

    warning(message) {
        this.show(message, 'warning');
    },

    info(message) {
        this.show(message, 'info');
    }
};

// Add animation keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Validation Utilities
const ValidationUtils = {
    isValidEmail(email) {
        const regex = /^[^s@]+@[^s@]+.[^s@]+$/;
        return regex.test(email);
    },

    isValidText(text, minLength = 10) {
        return text && text.trim().length >= minLength;
    },

    sanitizeInput(text) {
        return text
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;')
            .replace(/\\/g, '&#x2F;');
    }
};

// Performance Monitor
const PerformanceMonitor = {
    timers: {},

    start(label) {
        this.timers[label] = performance.now();
    },

    end(label) {
        if (this.timers[label]) {
            const duration = performance.now() - this.timers[label];
            console.log(`${label}: ${duration.toFixed(2)}ms`);
            delete this.timers[label];
            return duration;
        }
    }
};

// Make utilities available globally
window.StorageManager = StorageManager;
window.TextUtils = TextUtils;
window.ExportUtils = ExportUtils;
window.NotificationSystem = NotificationSystem;
window.ValidationUtils = ValidationUtils;
window.PerformanceMonitor = PerformanceMonitor;