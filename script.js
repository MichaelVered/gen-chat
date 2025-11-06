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
        console.log('Processing message:', messageData);
        const delay = messageData.delay * 1000;

        this.showTypingIndicator(messageData, 'first');

        const timeout1 = setTimeout(() => {
            this.hideTypingIndicator();
            this.displayMessage(messageData, 'first');
            
            this.currentMessageIndex++;
            this.updateProgress();
            this.updateMessageCounter();

            if (this.isPlaying && !this.isPaused) {
                this.processNextMessage();
            }
        }, delay);

        this.timeouts.push(timeout1);
    }
    
    showTypingIndicator(messageData, entityType) {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message typing-message';
        
        let entityClass;

        if (messageData.entity_1) {
            entityClass = 'entity-1';
        } else if (messageData.entity_2) {
            entityClass = 'entity-2';
        }

        if (entityClass) {
            typingDiv.classList.add(entityClass);
        }
        
        // Determine which entity is typing - show typing on the same side as the upcoming message
        if (messageData.entity_1) {
            // For entity_1 (customer), show simple typing indicator
            typingDiv.innerHTML = `
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            `;
        } else if (messageData.entity_2) {
            // For entity_2 (assistant), show contextual status based on message content
            const statusInfo = this.getAssistantStatus(messageData.entity_2);
            const agentName = this.entities.entity_2 || 'Agent';
            // Check if this is an action status (delegation, DB query, tool call)
            const isAction = statusInfo.isAction || false;
            const actionClass = isAction ? 'status-action' : '';
            typingDiv.innerHTML = `
                <div class="assistant-status">
                    <div class="status-icon">${statusInfo.icon}</div>
                    <div class="status-content">
                        <div class="status-agent">${agentName}</div>
                        <div class="status-text ${actionClass}">${statusInfo.text}</div>
                    </div>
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
    
    getAssistantStatus(messageText) {
        const text = messageText.toLowerCase();
        const originalText = messageText; // Keep original for case-sensitive extraction
        
        // A2A Protocol / Agent-to-Agent communication (highest priority)
        if (text.includes('a2a protocol') || text.includes('agent to agent') || 
            (text.includes('assign') && (text.includes('agent') || text.includes('analyst') || text.includes('coordinator')))) {
            return {
                icon: '🤝',
                text: 'A2A protocol initiated...',
                isAction: true
            };
        }
        
        // Database queries (high priority) - extract database name and query details
        if ((text.includes('query') && (text.includes('servicenow') || text.includes('returndata') || 
            text.includes('productionline') || text.includes('supplier'))) ||
            (text.includes('read:') && text.includes('mock_')) ||
            (text.includes('calling tool') && (text.includes('query') || text.includes('get')))) {
            
            let dbName = '';
            let queryDetails = '';
            
            // Extract database name from various patterns
            if (text.includes('queryservicenow') || text.includes('servicenow') || text.includes('mock_servicenow')) {
                dbName = 'ServiceNow';
                // Extract model and symptom
                const modelMatch = originalText.match(/model=['"]?([^'",\s]+)/i);
                const symptomMatch = originalText.match(/symptom=['"]?([^'",\s]+)/i);
                if (modelMatch && symptomMatch) {
                    queryDetails = ` (${modelMatch[1]}, ${symptomMatch[1]})`;
                } else if (modelMatch) {
                    queryDetails = ` (${modelMatch[1]})`;
                }
            } else if (text.includes('queryreturndata') || text.includes('returndata') || text.includes('mock_returns')) {
                dbName = 'Returns DB';
                // Extract model and defect
                const modelMatch = originalText.match(/model=['"]?([^'",\s]+)/i);
                const defectMatch = originalText.match(/defect=['"]?([^'",\s]+)/i);
                if (modelMatch && defectMatch) {
                    queryDetails = ` (${modelMatch[1]}, ${defectMatch[1]})`;
                } else if (modelMatch) {
                    queryDetails = ` (${modelMatch[1]})`;
                } else if (defectMatch) {
                    queryDetails = ` (${defectMatch[1]})`;
                }
            } else if (text.includes('queryproductionline') || text.includes('productionline') || text.includes('mock_manufacturing')) {
                dbName = 'Manufacturing DB';
                // Extract line and model
                const lineMatch = originalText.match(/line=['"]?([^'",\s]+)/i);
                const modelMatch = originalText.match(/model=['"]?([^'",\s]+)/i);
                if (lineMatch && modelMatch) {
                    queryDetails = ` (Line ${lineMatch[1]}, ${modelMatch[1]})`;
                } else if (lineMatch) {
                    queryDetails = ` (Line ${lineMatch[1]})`;
                } else if (modelMatch) {
                    queryDetails = ` (${modelMatch[1]})`;
                }
            } else if (text.includes('getsupplierinfo') || text.includes('supplier') || text.includes('mock_supplier')) {
                dbName = 'Supplier DB';
                // Extract batch_id
                const batchMatch = originalText.match(/batch_id=['"]?([^'",\s]+)/i) || originalText.match(/batch\s+['"]?([^'",\s]+)/i);
                if (batchMatch) {
                    queryDetails = ` (Batch ${batchMatch[1]})`;
                }
            } else {
                dbName = 'Database';
            }
            
            return {
                icon: '🗄️',
                text: `Querying database: ${dbName}${queryDetails}...`,
                isAction: true
            };
        }
        
        // Tool calls / API calls - extract tool name and details
        if (text.includes('calling tool') || text.includes('call:') ||
            text.includes('jira_api_tool') || text.includes('notification_tool') || 
            text.includes('report_generator_tool') || text.includes('action')) {
            
            let toolName = '';
            let toolDetails = '';
            
            // Extract tool name from message
            if (text.includes('calling tool')) {
                // Extract tool name after "Calling tool"
                const match = originalText.match(/calling tool\s+(\w+)/i);
                if (match && match[1]) {
                    toolName = match[1];
                } else if (text.includes('query')) {
                    toolName = 'Query Tool';
                } else if (text.includes('jira')) {
                    toolName = 'Jira API';
                } else if (text.includes('notification')) {
                    toolName = 'Notification';
                } else if (text.includes('report')) {
                    toolName = 'Report Generator';
                } else {
                    toolName = 'Tool';
                }
            } else if (text.includes('jira_api_tool') || (text.includes('action') && text.includes('jira'))) {
                toolName = 'Jira API';
                // Extract ticket title or project
                const projectMatch = originalText.match(/project:\s*['"]?([^'",\n]+)/i);
                if (projectMatch) {
                    toolDetails = ` (${projectMatch[1]})`;
                }
            } else if (text.includes('notification_tool') || (text.includes('action') && text.includes('email'))) {
                toolName = 'Notification';
                // Extract recipient
                const toMatch = originalText.match(/to:\s*['"]?([^'",\n@]+@[^'",\n]+)/i);
                if (toMatch) {
                    toolDetails = ` (${toMatch[1]})`;
                }
            } else if (text.includes('report_generator_tool') || (text.includes('action') && text.includes('report'))) {
                toolName = 'Report Generator';
                // Extract report title
                const titleMatch = originalText.match(/title:\s*['"]?([^'",\n]+)/i);
                if (titleMatch) {
                    toolDetails = ` (${titleMatch[1].substring(0, 30)}...)`;
                }
            } else {
                toolName = 'Tool';
            }
            
            return {
                icon: '🔧',
                text: `Executing tool: ${toolName}${toolDetails}...`,
                isAction: true
            };
        }
        
        // Task assignment / Delegation - extract agent name with agent symbol
        if (text.includes('task assigned') || text.includes('task complete') ||
            (text.includes('assign') && (text.includes('field_service') || text.includes('returns') || 
             text.includes('factory_floor') || text.includes('supply_chain') || 
             text.includes('appliance_returns') || text.includes('root_cause')))) {
            
            let agentName = '';
            let taskDetails = '';
            
            // Extract agent name from message - try multiple patterns
            // Pattern 1: "Assign Field_Service_Agent to..."
            const assignMatch = originalText.match(/assign\s+([A-Z][a-zA-Z_]+(?:Agent|Analyst|Coordinator))/i);
            if (assignMatch && assignMatch[1]) {
                agentName = assignMatch[1];
            } else if (text.includes('assign field_service') || text.includes('field_service_agent') || 
                       (text.includes('task assigned') && text.includes('field service'))) {
                agentName = 'Field_Service_Agent';
            } else if (text.includes('assign appliance_returns') || text.includes('appliance_returns_analyst') ||
                       (text.includes('task assigned') && text.includes('returns'))) {
                agentName = 'Appliance_Returns_Analyst';
            } else if (text.includes('assign factory_floor') || text.includes('factory_floor_analyst') ||
                       (text.includes('task assigned') && text.includes('factory'))) {
                agentName = 'Factory_Floor_Analyst';
            } else if (text.includes('assign supply_chain') || text.includes('supply_chain_coordinator') ||
                       (text.includes('task assigned') && text.includes('supply'))) {
                agentName = 'Supply_Chain_Coordinator';
            } else if (text.includes('assign root_cause') || text.includes('root_cause_analyst') ||
                       (text.includes('task assigned') && text.includes('root cause'))) {
                agentName = 'Root_Cause_Analyst';
            } else {
                agentName = 'Agent';
            }
            
            // Extract task details to make it unique
            if (text.includes('analyze') && text.includes('service tickets')) {
                taskDetails = ' (service analysis)';
            } else if (text.includes('quantify') || text.includes('returns')) {
                taskDetails = ' (returns analysis)';
            } else if (text.includes('scan') || text.includes('events') || text.includes('line')) {
                taskDetails = ' (production events)';
            } else if (text.includes('synthesize') || text.includes('root cause')) {
                taskDetails = ' (root cause analysis)';
            } else if (text.includes('supplier') || text.includes('batch')) {
                taskDetails = ' (supplier info)';
            } else if (text.includes('execute') || text.includes('resolution')) {
                taskDetails = ' (final resolution)';
            }
            
            return {
                icon: '👤',
                text: `Delegating to ${agentName}${taskDetails}...`,
                isAction: true
            };
        }
        
        // Search-related keywords
        if (text.includes('check') || text.includes('search') || text.includes('find') || 
            text.includes('analyze') || text.includes('cross-reference') || 
            text.includes('offers from') || text.includes('insurers')) {
            return {
                icon: '🔍',
                text: 'Searching insurance offers...'
            };
        }
        
        // Contact/API related keywords
        if (text.includes('contact') || text.includes('check with') || 
            text.includes('verified') || text.includes('confirmed') ||
            text.includes('bundle discount') || text.includes('allianz')) {
            return {
                icon: '🌐',
                text: 'Contacting insurance websites...'
            };
        }
        
        // Calculation/analysis keywords
        if (text.includes('calculate') || text.includes('savings') || 
            text.includes('total') || text.includes('bundle') ||
            text.includes('€') || text.includes('premium')) {
            return {
                icon: '🧮',
                text: 'Calculating savings...'
            };
        }
        
        // Processing/complex analysis
        if (text.includes('optimize') || text.includes('combined') || 
            text.includes('multi') || text.includes('complex') ||
            text.includes('moment') || text.includes('processing')) {
            return {
                icon: '⚙️',
                text: 'Processing complex data...'
            };
        }
        
        // Comparison/analysis
        if (text.includes('comparison') || text.includes('versus') || 
            text.includes('current') || text.includes('proposed') ||
            text.includes('detailed')) {
            return {
                icon: '📊',
                text: 'Analyzing options...'
            };
        }
        
        // Synthesis / Root cause analysis
        if (text.includes('synthesize') || text.includes('root cause') || 
            text.includes('hypothesis') || text.includes('correlating')) {
            return {
                icon: '🔬',
                text: 'Analyzing root cause...'
            };
        }
        
        // General thinking/processing
        if (text.includes('let me') || text.includes('i\'ll') || 
            text.includes('considering') || text.includes('thinking')) {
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
    
    displayMessage(messageData, entityType) {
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
