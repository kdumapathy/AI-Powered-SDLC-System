# Quick Start Guide

Get up and running with AI-Powered SDLC System in 5 minutes!

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js 18+ installed (`node --version`)
- ✅ Python 3.8+ installed (`python3 --version`)
- ✅ An API key OR Ollama installed locally

## Installation (3 steps)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start Backend
```bash
# Terminal 1
npm run backend
```

You should see:
```
Backend server running on port 8000
```

### Step 3: Start Frontend
```bash
# Terminal 2
npm run dev
```

The app will open at `http://localhost:3000`

## First Project (2 minutes)

### 1. Configure Team (30 seconds)
- **Developers**: 2
- **Business Analysts**: 1
- **Solution Architects**: 1
- **QA Testers**: 1
- **SMEs**: 1
- **Project Manager**: 1

Click **Continue to Project Setup**

### 2. Configure LLM (30 seconds)
Click the **Settings** icon (⚙️) and choose:

**Option A - Claude (Best Quality)**
- Select "Claude" from dropdown
- Enter your Anthropic API key
- Get key: https://console.anthropic.com/

**Option B - Ollama (Free, Local)**
```bash
# In a new terminal
ollama pull llama2
ollama serve
```
- Select "Ollama" from dropdown
- Choose your model

**Option C - xAI**
- Select "xAI" from dropdown
- Enter your xAI API key

### 3. Enter Requirements (30 seconds)
Paste this example:
```
Build a REST API for a todo list application with:
- Create, read, update, delete todos
- User authentication
- SQLite database
- Unit tests
```

Click **Start Project**

### 4. Enable Auto-Review (Optional)
In Settings, check ✅ **Auto-Review** for faster processing

### 5. Watch the Magic! (30 seconds)
The system will:
1. ✅ Create BRD
2. ✅ Create FRD
3. ✅ Design architecture
4. ✅ Break into tasks
5. ✅ Generate code in parallel
6. ✅ Run tests

## Understanding the Interface

### Left Sidebar
- **Team Members**: Shows each AI agent and their status (idle/working)
- **Project Phases**: Shows progress through SDLC

### Main Tabs
- **Workflow**: Real-time agent communications
- **Documents**: BRD, FRD, Technical specs (downloadable)
- **Tasks**: Task breakdown and assignments
- **Code**: Generated code by each developer
- **Tests**: Test cases and results
- **Data Models**: ER diagrams

## Team Size Recommendations

**Simple Project** (like the example above):
- 1-2 Developers
- 1 Business Analyst
- 1 QA Tester

**Medium Project** (e.g., blog platform):
- 2-3 Developers
- 1 Business Analyst
- 1 Solution Architect
- 2 QA Testers

**Complex Project** (e.g., e-commerce):
- 4-5 Developers
- 2 Business Analysts
- 2 Solution Architects
- 3 QA Testers
- 1 SME
- 1 PM

**Enterprise Project** (e.g., ERP system):
- 8-10 Developers
- 3 Business Analysts
- 2-3 Solution Architects
- 4-5 QA Testers
- 2 SMEs
- 1 PM

## Common Issues

### "Cannot connect to backend"
**Solution**: Make sure backend is running on port 8000
```bash
npm run backend
```

### "Ollama not detected"
**Solution**: Start Ollama
```bash
ollama serve
```

### "API key invalid"
**Solution**:
1. Check for extra spaces
2. Verify key is active
3. Check API quota

### "Code execution failed"
**Solution**: Verify Python 3.8+ is installed
```bash
python3 --version
```

## Example Projects to Try

### 1. Simple Calculator API
```
Build a REST API calculator with endpoints for add, subtract, multiply, divide.
Include input validation and error handling.
```

### 2. Weather Dashboard
```
Create a weather dashboard that:
- Fetches weather from external API
- Displays current weather and forecast
- Stores user preferences
- Has responsive UI
```

### 3. Task Management System
```
Build a task management system with:
- User authentication and roles
- Projects and tasks with priorities
- Due dates and reminders
- Comments and attachments
- Activity timeline
```

### 4. Blog Platform
```
Create a full-stack blog platform with:
- User registration and authentication
- Create, edit, delete posts
- Categories and tags
- Comments system
- Search functionality
- Admin dashboard
```

### 5. E-commerce Store
```
Build an e-commerce platform with:
- Product catalog with search and filters
- Shopping cart
- Checkout with payment integration
- Order management
- Inventory tracking
- User reviews and ratings
- Admin panel
```

## Pro Tips

1. **Start Small**: Begin with simple projects to understand the workflow
2. **Use Auto-Review**: Enable it in Settings for faster iteration
3. **Download Documents**: Save BRD/FRD for future reference
4. **Review Generated Code**: Always review before production use
5. **Adjust Team Size**: More developers = faster but more API calls
6. **Use Ollama**: Free local alternative to cloud LLMs

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Experiment with different team configurations
- Try complex projects
- Customize the code to fit your needs

## Getting Help

- Check [README.md](README.md) Troubleshooting section
- Review error messages in the Workflow tab
- Verify all prerequisites are installed

---

**Happy Building! 🚀**
