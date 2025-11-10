// AI Debate Analyzer Configuration

const CONFIG = {
    // Application Info
    app: {
        name: 'AI Debate Analyzer',
        version: '1.0.0',
        description: 'Professional debate analysis tool',
        author: 'AI Debate Analyzer Team'
    },

    // Analysis Settings
    analysis: {
        minTextLength: 50,
        maxTextLength: 10000,
        fallacyThreshold: 0.6,
        biasThreshold: 0.5,
        toneThreshold: 0.4
    },

    // UI Settings
    ui: {
        theme: 'dark',
        animationSpeed: 300,
        notificationDuration: 3000,
        chartsEnabled: true
    },

    // Storage Settings
    storage: {
        maxAnalyses: 50,
        autoSave: true,
        exportFormats: ['json', 'csv', 'txt', 'pdf']
    },

    // Feature Flags
    features: {
        voiceInput: false,
        fileUpload: false,
        multiSpeaker: true,
        realTimeAnalysis: true,
        exportReports: true,
        historicalComparison: true
    },

    // API Settings (for future integration)
    api: {
        endpoint: '',
        timeout: 30000,
        retries: 3
    }
};

window.CONFIG = CONFIG;