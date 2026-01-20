// AI Chatbot System for AI Debate Analyzer
class DebateAnalyzerChatbot {
    constructor() {
        this.isOpen = false;
        this.conversationHistory = [];
        this.botName = "DebateBot";
        this.init();
    }

    init() {
        this.createChatWidget();
        this.attachEventListeners();
        this.loadConversationHistory();
    }

    createChatWidget() {
        const chatHTML = `
            <div id="chatbot-container" class="chatbot-container">
                <!-- Chat Button -->
                <button id="chatbot-toggle" class="chatbot-toggle" aria-label="Toggle chat">
                    <i class="fas fa-comments"></i>
                    <span class="chat-notification" id="chatNotification">1</span>
                </button>

                <!-- Chat Window -->
                <div id="chatbot-window" class="chatbot-window">
                    <!-- Header -->
                    <div class="chatbot-header">
                        <div class="chatbot-header-info">
                            <div class="chatbot-avatar">
                                <i class="fas fa-robot"></i>
                            </div>
                            <div class="chatbot-title">
                                <h4>${this.botName}</h4>
                                <span class="chatbot-status">
                                    <span class="status-dot"></span> Online
                                </span>
                            </div>
                        </div>
                        <div class="chatbot-header-actions">
                            <button class="chatbot-action-btn" id="minimizeChat" title="Minimize">
                                <i class="fas fa-minus"></i>
                            </button>
                            <button class="chatbot-action-btn" id="closeChat" title="Close">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>

                    <!-- Messages -->
                    <div class="chatbot-messages" id="chatMessages">
                        <div class="chatbot-message bot-message">
                            <div class="message-avatar">
                                <i class="fas fa-robot"></i>
                            </div>
                            <div class="message-content">
                                <p>Hi! I'm ${this.botName}, your AI assistant for debate analysis. How can I help you today?</p>
                                <span class="message-time">${this.getCurrentTime()}</span>
                            </div>
                        </div>
                        <div class="quick-replies" id="quickReplies">
                            ${this.generateQuickReplies()}
                        </div>
                    </div>

                    <!-- Typing Indicator -->
                    <div class="typing-indicator" id="typingIndicator">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>

                    <!-- Input -->
                    <div class="chatbot-input-container">
                        <button class="chatbot-attachment-btn" title="Attach file">
                            <i class="fas fa-paperclip"></i>
                        </button>
                        <input
                            type="text"
                            id="chatInput"
                            class="chatbot-input"
                            placeholder="Type your message..."
                            autocomplete="off"
                        >
                        <button class="chatbot-send-btn" id="sendMessage">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                    </div>

                    <!-- Footer -->
                    <div class="chatbot-footer">
                        <small>Powered by AI • <a href="privacy.html">Privacy Policy</a> • <a href="#" onclick="document.getElementById('chatbot-window').remove(); return false;">Close Widget</a></small>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', chatHTML);
    }

    generateQuickReplies() {
        const replies = [
            "How does it work?",
            "Pricing plans",
            "Technical support",
            "Start analyzing"
        ];

        return replies.map(reply =>
            `<button class="quick-reply-btn" data-message="${reply}">${reply}</button>`
        ).join('');
    }

    attachEventListeners() {
        // Toggle chat
        document.getElementById('chatbot-toggle').addEventListener('click', () => {
            this.toggleChat();
        });

        // Close chat
        document.getElementById('closeChat').addEventListener('click', () => {
            this.closeChat();
        });

        // Minimize chat
        document.getElementById('minimizeChat').addEventListener('click', () => {
            this.minimizeChat();
        });

        // Send message
        document.getElementById('sendMessage').addEventListener('click', () => {
            this.sendMessage();
        });

        // Enter key to send
        document.getElementById('chatInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Quick replies
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('quick-reply-btn')) {
                const message = e.target.dataset.message;
                this.sendMessage(message);
            }
        });
    }

    toggleChat() {
        const chatWindow = document.getElementById('chatbot-window');
        const chatToggle = document.getElementById('chatbot-toggle');

        this.isOpen = !this.isOpen;

        if (this.isOpen) {
            chatWindow.classList.add('active');
            chatToggle.classList.add('active');
            this.hideNotification();
            document.getElementById('chatInput').focus();
        } else {
            chatWindow.classList.remove('active');
            chatToggle.classList.remove('active');
        }
    }

    closeChat() {
        this.isOpen = false;
        document.getElementById('chatbot-window').classList.remove('active');
        document.getElementById('chatbot-toggle').classList.remove('active');
    }

    minimizeChat() {
        document.getElementById('chatbot-window').classList.add('minimized');
        setTimeout(() => {
            this.closeChat();
            document.getElementById('chatbot-window').classList.remove('minimized');
        }, 300);
    }

    sendMessage(messageText = null) {
        const input = document.getElementById('chatInput');
        const message = messageText || input.value.trim();

        if (!message) return;

        // Add user message
        this.addMessage(message, 'user');

        // Clear input
        input.value = '';

        // Show typing indicator
        this.showTyping();

        // Generate bot response
        setTimeout(() => {
            this.hideTyping();
            const response = this.generateResponse(message);
            this.addMessage(response.text, 'bot', response.options);
        }, 1000 + Math.random() * 1000);
    }

    addMessage(text, sender, options = null) {
        const messagesContainer = document.getElementById('chatMessages');
        const messageHTML = `
            <div class="chatbot-message ${sender}-message">
                ${sender === 'bot' ? '<div class="message-avatar"><i class="fas fa-robot"></i></div>' : ''}
                <div class="message-content">
                    <p>${text}</p>
                    <span class="message-time">${this.getCurrentTime()}</span>
                </div>
            </div>
        `;

        messagesContainer.insertAdjacentHTML('beforeend', messageHTML);

        // Add options if provided
        if (options && options.length > 0) {
            const optionsHTML = `
                <div class="message-options">
                    ${options.map(opt => `<button class="option-btn" data-action="${opt.action}">${opt.label}</button>`).join('')}
                </div>
            `;
            messagesContainer.insertAdjacentHTML('beforeend', optionsHTML);

            // Attach option listeners
            document.querySelectorAll('.option-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    this.handleAction(e.target.dataset.action);
                });
            });
        }

        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        // Save to history
        this.conversationHistory.push({ text, sender, timestamp: Date.now() });
        this.saveConversationHistory();
    }

    generateResponse(message) {
        const lowerMessage = message.toLowerCase();

        // Intent detection
        if (lowerMessage.includes('how') && (lowerMessage.includes('work') || lowerMessage.includes('use'))) {
            return {
                text: "AI Debate Analyzer uses advanced NLP algorithms to analyze debate content. Simply paste your text in the analyzer, and we'll detect tone, bias, and logical fallacies instantly. Would you like to try it now?",
                options: [
                    { label: "Try Analyzer", action: "analyzer" },
                    { label: "Watch Tutorial", action: "tutorial" }
                ]
            };
        }

        if (lowerMessage.includes('price') || lowerMessage.includes('pricing') || lowerMessage.includes('cost')) {
            return {
                text: "We offer three plans:\n\n• Free: 10 analyses/month, basic features\n• Premium ($9.99/mo): Unlimited analyses, advanced features\n• Enterprise: Custom pricing, API access\n\nWhich plan interests you?",
                options: [
                    { label: "View Full Pricing", action: "pricing" },
                    { label: "Start Free Trial", action: "trial" }
                ]
            };
        }

        if (lowerMessage.includes('support') || lowerMessage.includes('help') || lowerMessage.includes('problem')) {
            return {
                text: "I'm here to help! You can:\n\n• Check our Help Center for guides\n• Contact support via email\n• Schedule a call with our team\n\nWhat kind of support do you need?",
                options: [
                    { label: "Help Center", action: "help" },
                    { label: "Contact Support", action: "contact" }
                ]
            };
        }

        if (lowerMessage.includes('start') || lowerMessage.includes('begin') || lowerMessage.includes('analyze')) {
            return {
                text: "Great! Let's get you started with analyzing debates. Our analyzer can detect tone, bias, and logical fallacies in real-time. Ready to try?",
                options: [
                    { label: "Open Analyzer", action: "analyzer" },
                    { label: "See Example", action: "example" }
                ]
            };
        }

        if (lowerMessage.includes('feature') || lowerMessage.includes('can you')) {
            return {
                text: "Our platform offers:\n\n✓ Tone Analysis (confidence, aggression, persuasiveness)\n✓ Bias Detection (political lean, loaded language)\n✓ Fallacy Recognition (15+ types)\n✓ Real-time Analysis\n✓ Export Reports (PDF, CSV)\n\nWant to explore these features?",
                options: [
                    { label: "View Features", action: "features" },
                    { label: "Try Demo", action: "analyzer" }
                ]
            };
        }

        if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
            return {
                text: "You're welcome! Is there anything else I can help you with today? 😊",
                options: [
                    { label: "Explore Features", action: "features" },
                    { label: "Get Started", action: "analyzer" }
                ]
            };
        }

        if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye')) {
            return {
                text: "Goodbye! Feel free to come back anytime you need help with debate analysis. Have a great day! 👋"
            };
        }

        // Default response
        return {
            text: "I understand you're asking about: \"" + message + "\". I can help you with:\n\n• Using the debate analyzer\n• Understanding features\n• Pricing and plans\n• Technical support\n\nWhat would you like to know more about?",
            options: [
                { label: "How It Works", action: "howto" },
                { label: "Pricing", action: "pricing" },
                { label: "Contact Support", action: "contact" }
            ]
        };
    }

    handleAction(action) {
        switch(action) {
            case 'analyzer':
                window.location.href = 'analyzer.html';
                break;
            case 'tutorial':
                window.location.href = 'tutorials.html';
                break;
            case 'pricing':
                window.location.href = 'pricing.html';
                break;
            case 'trial':
                this.addMessage("Starting your free trial! Redirecting...", 'bot');
                setTimeout(() => window.location.href = 'analyzer.html', 1500);
                break;
            case 'help':
                window.location.href = 'help.html';
                break;
            case 'contact':
                window.location.href = 'contact.html';
                break;
            case 'features':
                window.location.href = 'features.html';
                break;
            case 'example':
                this.addMessage("Here's an example debate analysis. You can try it yourself in the analyzer!", 'bot');
                setTimeout(() => window.location.href = 'analyzer.html', 1500);
                break;
            case 'howto':
                this.addMessage("Let me show you how it works!", 'bot');
                setTimeout(() => window.location.href = 'tutorials.html', 1500);
                break;
        }
    }

    showTyping() {
        document.getElementById('typingIndicator').classList.add('active');
        const messagesContainer = document.getElementById('chatMessages');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    hideTyping() {
        document.getElementById('typingIndicator').classList.remove('active');
    }

    hideNotification() {
        const notification = document.getElementById('chatNotification');
        if (notification) {
            notification.style.display = 'none';
        }
    }

    getCurrentTime() {
        return new Date().toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    }

    saveConversationHistory() {
        localStorage.setItem('chatHistory', JSON.stringify(this.conversationHistory));
    }

    loadConversationHistory() {
        const history = localStorage.getItem('chatHistory');
        if (history) {
            this.conversationHistory = JSON.parse(history);
        }
    }
}

// Initialize chatbot when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.chatbot = new DebateAnalyzerChatbot();
});
