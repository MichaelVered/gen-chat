class ChatSimulator {
    constructor() {
        this.chatData = [];
        this.entities = {};
        this.currentMessageIndex = 0;
        this.isPlaying = false;
        this.isPaused = false;
        this.timeouts = [];
        this.selectedChatFile = null;
        
        this.initializeElements();
        this.setupEventListeners();
        this.loadAvailableFiles();
    }
    
    initializeElements() {
        // File selection elements
        this.fileSelectionContainer = document.getElementById('fileSelectionContainer');
        this.chatContainer = document.getElementById('chatContainer');
        this.chatFileSelect = document.getElementById('chatFileSelect');
        this.loadChatBtn = document.getElementById('loadChatBtn');
        this.backToFilesBtn = document.getElementById('backToFilesBtn');
        
        // Chat elements
        this.chatMessages = document.getElementById('chatMessages');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.progressFill = document.getElementById('progressFill');
        this.messageCounter = document.getElementById('messageCounter');
    }
    
    async loadAvailableFiles() {
        try {
            const response = await fetch('/list-chat-files');
            const files = await response.json();
            
            // Clear existing options
            this.chatFileSelect.innerHTML = '<option value="">Select a chat file...</option>';
            
            // Add file options
            files.forEach(file => {
                const option = document.createElement('option');
                option.value = file;
                option.textContent = file;
                this.chatFileSelect.appendChild(option);
            });
            
            console.log('Available chat files:', files);
        } catch (error) {
            console.error('Error loading available files:', error);
            this.chatFileSelect.innerHTML = '<option value="">Error loading files</option>';
        }
    }
    
    async loadData(chatFile = 'chat.json') {
        try {
            const [chatResponse, entitiesResponse, titleResponse] = await Promise.all([
                fetch(chatFile),
                fetch('entities_names.json'),
                fetch('title.txt')
            ]);
            
            this.chatData = await chatResponse.json();
            this.entities = await entitiesResponse.json();
            const titleText = await titleResponse.text();
            
            // Update the title
            const titleElement = document.getElementById('chatTitle');
            if (titleElement) {
                const trimmedTitle = titleText.trim();
                titleElement.textContent = trimmedTitle;
                console.log('Title updated to:', trimmedTitle);
            } else {
                console.error('Title element not found');
            }
            
            this.updateMessageCounter();
            console.log('Data loaded successfully:', this.chatData, this.entities);
        } catch (error) {
            console.error('Error loading data:', error);
            this.showError('Failed to load chat data. Please check that the selected file exists and is valid.');
        }
    }
    
    setupEventListeners() {
        // File selection events
        this.chatFileSelect.addEventListener('change', (e) => {
            this.selectedChatFile = e.target.value;
            this.loadChatBtn.disabled = !this.selectedChatFile;
        });
        
        this.loadChatBtn.addEventListener('click', () => this.loadSelectedChat());
        this.backToFilesBtn.addEventListener('click', () => this.showFileSelection());
        
        // Chat events
        this.startBtn.addEventListener('click', () => this.startChat());
        this.pauseBtn.addEventListener('click', () => this.pauseChat());
        this.resetBtn.addEventListener('click', () => this.resetChat());
    }
    
    async loadSelectedChat() {
        if (!this.selectedChatFile) return;
        
        try {
            // Show loading state
            this.loadChatBtn.disabled = true;
            this.loadChatBtn.textContent = 'Loading...';
            
            // Load the selected chat file
            await this.loadData(this.selectedChatFile);
            
            // Switch to chat view
            this.showChatInterface();
            
            console.log('Chat loaded successfully:', this.selectedChatFile);
        } catch (error) {
            console.error('Error loading chat:', error);
            this.showError('Failed to load the selected chat file.');
        } finally {
            this.loadChatBtn.disabled = false;
            this.loadChatBtn.textContent = 'Load Chat';
        }
    }
    
    showFileSelection() {
        this.fileSelectionContainer.style.display = 'flex';
        this.chatContainer.style.display = 'none';
        
        // Reset chat state
        this.resetChat();
    }
    
    showChatInterface() {
        this.fileSelectionContainer.style.display = 'none';
        this.chatContainer.style.display = 'flex';
    }
    
    async updateTitleFromFile() {
        try {
            const response = await fetch('title.txt');
            const titleText = await response.text();
            const titleElement = document.getElementById('chatTitle');
            if (titleElement) {
                titleElement.textContent = titleText.trim();
                console.log('Fallback title update:', titleText.trim());
            }
        } catch (error) {
            console.error('Error loading title:', error);
        }
    }
    
    startChat() {
        if (this.isPlaying) return;
        
        this.isPlaying = true;
        this.isPaused = false;
        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;
        
        // Clear welcome message if it exists
        const welcomeMessage = this.chatMessages.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.remove();
        }
        
        this.processNextMessage();
    }
    
    pauseChat() {
        if (!this.isPlaying) return;
        
        this.isPaused = true;
        this.isPlaying = false;
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        
        // Clear all timeouts
        this.timeouts.forEach(timeout => clearTimeout(timeout));
        this.timeouts = [];
    }
    
    resetChat() {
        this.isPlaying = false;
        this.isPaused = false;
        this.currentMessageIndex = 0;
        
        // Clear all timeouts
        this.timeouts.forEach(timeout => clearTimeout(timeout));
        this.timeouts = [];
        
        // Reset UI
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.progressFill.style.width = '0%';
        this.updateMessageCounter();
        
        // Clear messages and show welcome
        this.chatMessages.innerHTML = '<div class="welcome-message"><p>Click "Start Chat" to begin the conversation simulation</p></div>';
    }
    
    processNextMessage() {
        if (this.currentMessageIndex >= this.chatData.length) {
            this.chatComplete();
            return;
        }
        
        const messageData = this.chatData[this.currentMessageIndex];
        const delay = messageData.delay * 1000; // Convert to milliseconds
        
        // Show typing indicator before the message
        this.showTypingIndicator(messageData);
        
        const timeout = setTimeout(() => {
            this.hideTypingIndicator();
            this.displayMessage(messageData);
            this.currentMessageIndex++;
            this.updateProgress();
            this.updateMessageCounter();
            
            if (this.isPlaying && !this.isPaused) {
                this.processNextMessage();
            }
        }, delay);
        
        this.timeouts.push(timeout);
    }
    
    showTypingIndicator(messageData) {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message typing-message';
        
        // Determine which entity is typing - show typing on the same side as the upcoming message
        if (messageData.entity_1) {
            typingDiv.classList.add('entity-1'); // Show typing on the same side as entity_1 message
            // For entity_1 (customer), show simple typing indicator
            typingDiv.innerHTML = `
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            `;
        } else if (messageData.entity_2) {
            typingDiv.classList.add('entity-2'); // Show typing on the same side as entity_2 message
            // For entity_2 (assistant), show contextual status based on message content
            const statusInfo = this.getAssistantStatus(messageData);
            typingDiv.innerHTML = `
                <div class="assistant-status">
                    <div class="status-icon">${statusInfo.icon}</div>
                    <div class="status-text">${statusInfo.text}</div>
                    <div class="status-dots">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>
                </div>
            `;
        }
        
        this.chatMessages.appendChild(typingDiv);
        this.scrollToBottom();
    }
    
    getAssistantStatus(messageData) {
        const messageText = (messageData.entity_1 || messageData.entity_2 || '').toLowerCase();
        
        // Agent contact status - unique symbols for each agent type
        if (messageData.agent_contact) {
            const agentType = messageData.agent_contact;
            if (agentType.includes('Client Profile')) {
                return {
                    icon: '👤',
                    text: `Contacting ${agentType}...`
                };
            } else if (agentType.includes('Competitive Intelligence')) {
                return {
                    icon: '📈',
                    text: `Contacting ${agentType}...`
                };
            } else if (agentType.includes('Bundle Pricing')) {
                return {
                    icon: '💰',
                    text: `Contacting ${agentType}...`
                };
            } else if (agentType.includes('EV Specialist')) {
                return {
                    icon: '🔋',
                    text: `Contacting ${agentType}...`
                };
            } else {
                return {
                    icon: '🤝',
                    text: `Contacting ${agentType}...`
                };
            }
        }
        
        // Agent response status - unique symbols for responses
        if (messageData.agent_response) {
            const agentType = messageData.agent_response;
            if (agentType.includes('Client Profile')) {
                return {
                    icon: '📋',
                    text: `${agentType} responding...`
                };
            } else if (agentType.includes('Competitive Intelligence')) {
                return {
                    icon: '📊',
                    text: `${agentType} responding...`
                };
            } else if (agentType.includes('Bundle Pricing')) {
                return {
                    icon: '🧮',
                    text: `${agentType} responding...`
                };
            } else if (agentType.includes('EV Specialist')) {
                return {
                    icon: '⚡',
                    text: `${agentType} responding...`
                };
            } else {
                return {
                    icon: '💬',
                    text: `${agentType} responding...`
                };
            }
        }
        
        // Search-related keywords
        if (messageText.includes('check') || messageText.includes('search') || messageText.includes('find') || 
            messageText.includes('analyze') || messageText.includes('cross-reference') || 
            messageText.includes('offers from') || messageText.includes('insurers')) {
            return {
                icon: '🔍',
                text: 'Searching insurance offers...'
            };
        }
        
        // Contact/API related keywords
        if (messageText.includes('contact') || messageText.includes('check with') || 
            messageText.includes('verified') || messageText.includes('confirmed') ||
            messageText.includes('bundle discount') || messageText.includes('allianz')) {
            return {
                icon: '🌐',
                text: 'Contacting insurance websites...'
            };
        }
        
        // Calculation/analysis keywords
        if (messageText.includes('calculate') || messageText.includes('savings') || 
            messageText.includes('total') || messageText.includes('bundle') ||
            messageText.includes('€') || messageText.includes('premium')) {
            return {
                icon: '🧮',
                text: 'Calculating savings...'
            };
        }
        
        // Processing/complex analysis
        if (messageText.includes('optimize') || messageText.includes('combined') || 
            messageText.includes('multi') || messageText.includes('complex') ||
            messageText.includes('moment') || messageText.includes('processing')) {
            return {
                icon: '⚙️',
                text: 'Processing complex data...'
            };
        }
        
        // Comparison/analysis
        if (messageText.includes('comparison') || messageText.includes('versus') || 
            messageText.includes('current') || messageText.includes('proposed') ||
            messageText.includes('detailed')) {
            return {
                icon: '📊',
                text: 'Analyzing options...'
            };
        }
        
        // General thinking/processing
        if (messageText.includes('let me') || messageText.includes('i\'ll') || 
            messageText.includes('considering') || messageText.includes('thinking')) {
            return {
                icon: '💭',
                text: 'Thinking...'
            };
        }
        
        // Default status
        return {
            icon: '🤖',
            text: 'AI Assistant typing...'
        };
    }
    
    hideTypingIndicator() {
        const typingMessage = this.chatMessages.querySelector('.typing-message');
        if (typingMessage) {
            typingMessage.remove();
        }
    }
    
    displayMessage(messageData) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message';
        
        let entityName, messageText, entityClass;
        
        if (messageData.entity_1) {
            entityName = this.entities.entity_1;
            messageText = messageData.entity_1;
            entityClass = 'entity-1';
        } else if (messageData.entity_2) {
            entityName = this.entities.entity_2;
            messageText = messageData.entity_2;
            entityClass = 'entity-2';
        }
        
        const currentTime = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        messageDiv.classList.add(entityClass);
        messageDiv.innerHTML = `
            <div class="message-content">
                <div class="message-sender">${entityName}</div>
                <div class="message-text">${messageText.replace(/\n/g, '<br>')}</div>
                <div class="message-time">${currentTime}</div>
            </div>
        `;
        
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }
    
    updateProgress() {
        const progress = (this.currentMessageIndex / this.chatData.length) * 100;
        this.progressFill.style.width = `${progress}%`;
    }
    
    updateMessageCounter() {
        this.messageCounter.textContent = `${this.currentMessageIndex} / ${this.chatData.length}`;
    }
    
    chatComplete() {
        this.isPlaying = false;
        this.isPaused = false;
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        
        // Show completion message
        const completionDiv = document.createElement('div');
        completionDiv.className = 'message completion-message';
        completionDiv.innerHTML = `
            <div class="message-content" style="background: #f0f9ff; color: #0369a1; text-align: center; font-style: italic;">
                <div class="message-text">Chat simulation completed!</div>
            </div>
        `;
        this.chatMessages.appendChild(completionDiv);
        this.scrollToBottom();
    }
    
    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'message error-message';
        errorDiv.innerHTML = `
            <div class="message-content" style="background: #fef2f2; color: #dc2626; text-align: center;">
                <div class="message-text">${message}</div>
            </div>
        `;
        this.chatMessages.appendChild(errorDiv);
    }
}

// Initialize the chat simulator when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ChatSimulator();
});
