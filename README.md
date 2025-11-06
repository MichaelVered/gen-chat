# Chat Simulation Program

A realistic chat simulation GUI that displays conversations between two entities with dynamic status indicators, Apple-style design, and file selection capabilities.

## 🚀 Quick Start

1. **Install Python** (if not already installed)
2. **Download all files** to a folder
3. **Run the server**: `python3 start_server.py`
4. **Open browser**: Go to `http://localhost:8000`

## 📁 Required Files

Make sure you have all these files in the same folder:

```
your-chat-folder/
├── index.html              # Main HTML interface
├── styles.css              # Apple-style CSS styling
├── script.js               # JavaScript functionality
├── list_files.py           # Python server with file listing
├── entities_names.json     # Entity names configuration
├── title.txt               # Chat title
├── chat.json               # Main insurance conversation
├── chat-demo.json          # Demo conversation
├── chat-test.json          # Test conversation
└── conversation.txt        # Original conversation (optional)
```

## 🛠️ Installation

### Prerequisites
- **Python 3.x** (usually pre-installed on macOS/Linux)
- **Web browser** (Chrome, Firefox, Safari, etc.)

### Python Installation
- **macOS**: Usually pre-installed, or install via Homebrew: `brew install python3`
- **Windows**: Download from [python.org](https://python.org)
- **Linux**: `sudo apt install python3` (Ubuntu/Debian)

## 🎯 Usage

### 1. Start the Server
```bash
# Navigate to your folder
cd /path/to/your-chat-folder

# Start the server
python3 start_server.py
```

You should see:
```
Server running at http://localhost:8000
Press Ctrl+C to stop
```

### 2. Open in Browser
- Open your web browser
- Go to: `http://localhost:8000`

### 3. Select Chat File
- Choose a conversation file from the dropdown:
  - `chat.json` - Main insurance conversation
  - `chat-demo.json` - Demo conversation
  - `chat-test.json` - Test conversation
- Click "Load Chat"

### 4. Start Simulation
- Click "Start Chat" to begin the conversation
- Watch the AI assistant with dynamic status indicators
- Use controls: Pause, Reset, Change File

## ✨ Features

### 🎨 Apple-Style Design
- Clean, modern interface
- Realistic message bubbles
- Smooth animations and transitions
- Responsive design

### 🤖 Dynamic Status Indicators
The AI assistant shows contextual status messages:
- 🔍 **Searching insurance offers...** - When searching/checking offers
- 🌐 **Contacting insurance websites...** - When contacting insurers
- 🧮 **Calculating savings...** - When doing calculations
- ⚙️ **Processing complex data...** - When handling multi-variable analysis
- 📊 **Analyzing options...** - When doing comparisons
- 💭 **Thinking...** - For general processing

### 📝 Message Features
- **Line break support** - `\n` characters render as line breaks
- **Proper timing** - Realistic delays based on content complexity
- **Typing indicators** - Animated dots while waiting for responses
- **Message history** - Scroll to view previous messages

### 📁 File Management
- **Multiple conversations** - Switch between different chat files
- **Auto-discovery** - Automatically finds all `chat*.json` files
- **Easy switching** - "Change File" button to return to file selection

## 🔧 Troubleshooting

### Port Already in Use
If you get "Address already in use" error:

```bash
# Kill existing server on port 8000
lsof -ti:8000 | xargs kill -9

# Or use a different port (modify list_files.py line 67)
server = HTTPServer(('localhost', 8001), FileListHandler)
```

### File Not Found Errors
- Ensure all required files are in the same folder
- Check that `entities_names.json` and `title.txt` exist
- Verify chat files are valid JSON format

### Browser Issues
- Try refreshing the page (Ctrl+F5 or Cmd+Shift+R)
- Clear browser cache
- Try a different browser

## 📋 File Format

### Chat Files (`chat*.json`)
```json
[
  {"delay": 3, "entity_1": "Hello! I need help with insurance."},
  {"delay": 4, "entity_2": "I'd be happy to help you with that."}
]
```

### Entity Names (`entities_names.json`)
```json
{
  "entity_1": "Customer",
  "entity_2": "AI Assistant"
}
```

### Title (`title.txt`)
```
AI Assistant Chat
```

## 🌐 Network Access

To access from other devices on your network:

1. **Find your IP address**:
   ```bash
   # macOS/Linux
   ifconfig | grep "inet " | grep -v 127.0.0.1
   
   # Windows
   ipconfig | findstr "IPv4"
   ```

2. **Modify server binding** in `python3 start_server.py`:
   ```python
   # Change line 67 from:
   server = HTTPServer(('localhost', 8000), FileListHandler)
   # To:
   server = HTTPServer(('0.0.0.0', 8000), FileListHandler)
   ```

3. **Access from other devices**:
   - `http://YOUR_IP_ADDRESS:8000`

## 📦 Distribution

### Sharing the Program
1. **Zip all files** together
2. **Share the zip file**
3. **Recipient extracts** and runs `python3 start_server.py`

### Creating New Conversations
1. **Create new `chat*.json` file** following the format above
2. **Add messages** with appropriate delays
3. **File will appear** automatically in the dropdown

## 🎬 Recording

### Screen Recording (macOS)
- Press `Cmd + Shift + 5`
- Select "Record Selected Portion"
- Choose chat area and click "Record"
- Stop when conversation ends

### Converting to GIF
```bash
# Install ffmpeg
brew install ffmpeg

# Convert to GIF
ffmpeg -i input.mov -vf "fps=10,scale=800:-1:flags=lanczos" output.gif
```

## 🔄 Updates

To update the program:
1. **Stop the server** (Ctrl+C)
2. **Replace files** with new versions
3. **Restart server**: `python3 start_server.py`

## 📞 Support

If you encounter issues:
1. **Check all files** are present
2. **Verify Python** is installed: `python3 --version`
3. **Try different port** if 8000 is busy
4. **Check browser console** for JavaScript errors

## 📄 License

This project is open source and available under the MIT License.

---

**Enjoy your chat simulations!** 🎉
