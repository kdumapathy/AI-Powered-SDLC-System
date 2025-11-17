# AI-Powered SDLC System

A professional, full-stack AI-powered Software Development Life Cycle (SDLC) system with **parallel development capabilities**. This system enables complex software implementations using configurable AI agent teams working in parallel.

## Features

### Core Capabilities
- **Configurable AI Teams**: Choose the number of developers, business analysts, architects, QA testers, SMEs, and project managers
- **Parallel Development**: Multiple AI developers working simultaneously on different tasks
- **Full SDLC Workflow**: From requirements to deployment
- **Real-time Collaboration**: Watch AI agents communicate and collaborate
- **Multiple LLM Support**: Claude, xAI (Grok), and Ollama (local)
- **Auto-Review Mode**: Automated document reviews for faster iteration

### SDLC Phases
1. **Team Configuration**: Set up your AI team size
2. **Requirements Gathering**: Business requirements definition
3. **BRD Creation & Review**: Business Requirements Document
4. **FRD Creation & Review**: Functional Requirements Document
5. **Technical Design**: Architecture and technical specifications
6. **Data Modeling**: Conceptual, logical, and physical data models
7. **Task Breakdown**: Intelligent task distribution
8. **Parallel Development**: Concurrent code generation
9. **Code Integration**: Merging parallel workstreams
10. **Testing & QA**: Comprehensive test suite generation
11. **Final Review & Deployment**: Project completion

## Architecture

```
AI-Powered-SDLC-System/
├── src/                    # React frontend
│   ├── App.jsx            # Main application component
│   ├── main.jsx           # Entry point
│   └── index.css          # Global styles
├── backend/               # Node.js backend
│   ├── server.js          # Express API server
│   └── temp/              # Temporary code execution
├── public/                # Static assets
├── package.json           # Dependencies
└── vite.config.js         # Vite configuration
```

## Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.8+ (for code execution)
- **API Keys** (choose one):
  - Anthropic Claude API key (recommended)
  - xAI API key
  - Ollama installed locally

## Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd AI-Powered-SDLC-System
```

### 2. Install Dependencies
```bash
# Install frontend and backend dependencies
npm install
```

### 3. Configure Environment
Create a `.env` file in the root directory:
```env
# Frontend (optional - can also configure in UI)
VITE_ANTHROPIC_API_KEY=your_claude_api_key_here
VITE_XAI_API_KEY=your_xai_api_key_here

# Backend
PORT=8000
```

### 4. Start the Backend Server
```bash
# In one terminal
npm run backend
```

### 5. Start the Frontend
```bash
# In another terminal
npm run dev
```

The application will open at `http://localhost:3000`

## Usage Guide

### Step 1: Configure Your Team
- Choose the number of AI agents for each role:
  - **Developers** (1-10): For parallel code development
  - **Business Analysts** (1-5): For requirements analysis
  - **Solution Architects** (1-3): For technical design
  - **QA Testers** (1-5): For quality assurance
  - **SMEs** (1-3): For domain expertise and reviews
  - **Project Manager** (0-1): For task coordination

**Recommendation for Complex Projects**:
- 3-5 Developers for parallel development
- 2 Business Analysts for comprehensive requirements
- 2 Solution Architects for robust design
- 2 QA Testers for thorough testing

### Step 2: Configure LLM Provider
Click the Settings icon and choose:
- **Claude**: Best quality, requires Anthropic API key
- **xAI (Grok)**: Alternative, requires xAI API key
- **Ollama**: Free, local execution (install Ollama first)

### Step 3: Enter Project Requirements
Describe your project in detail. Examples:

**Simple Project**:
```
Build a REST API for a todo list application with CRUD operations.
```

**Complex Project**:
```
Build a full-stack e-commerce platform with:
- User authentication and authorization
- Product catalog with categories and search
- Shopping cart with session management
- Payment integration (Stripe)
- Order management system
- Admin dashboard with analytics
- Email notifications
- Real-time inventory tracking
- Multi-currency support
```

### Step 4: Review and Approve Documents
- **BRD (Business Requirements Document)**: Review business objectives
- **FRD (Functional Requirements Document)**: Review functional specs
- **Technical Specification**: Review architecture and design

Enable **Auto-Review** mode to skip manual approvals (faster but less control).

### Step 5: Watch Parallel Development
The system will:
1. Break down the project into tasks
2. Assign tasks to available developers
3. Execute development in parallel
4. Show real-time progress for each developer

### Step 6: Review Results
- **Workflow Tab**: See agent communications
- **Documents Tab**: Download BRD, FRD, Tech specs
- **Tasks Tab**: View task breakdown and assignments
- **Code Tab**: Review generated code by each developer
- **Tests Tab**: See test cases and results
- **Data Models Tab**: View ER diagrams and schemas

## LLM Provider Setup

### Option 1: Anthropic Claude (Recommended)
1. Get API key from https://console.anthropic.com/
2. Add to Settings or `.env` file
3. Best quality output

### Option 2: xAI (Grok)
1. Get API key from https://x.ai/
2. Add to Settings or `.env` file
3. Good alternative to Claude

### Option 3: Ollama (Local, Free)
1. Install Ollama: https://ollama.ai/
2. Pull a model: `ollama pull llama2`
3. Start Ollama: `ollama serve`
4. Select in Settings dropdown

## API Endpoints

### Backend API

#### Execute Python Code
```bash
POST /api/execute
Content-Type: application/json

{
  "code": "print('Hello World')",
  "timeout": 30
}
```

Response:
```json
{
  "success": true,
  "output": "Hello World",
  "error": null
}
```

#### Health Check
```bash
GET /api/health
```

## Security Features

- **Code Sandboxing**: Dangerous operations blocked
- **Execution Timeout**: Prevents infinite loops
- **Blacklist Filtering**: No OS/system access
- **Temporary File Cleanup**: Auto-cleanup after execution

## Advanced Configuration

### Customize Team Sizes for Different Project Types

**Small Project** (Bug fixes, features):
- 1 Developer
- 1 Business Analyst
- 1 QA Tester

**Medium Project** (New modules):
- 2-3 Developers
- 1-2 Business Analysts
- 1 Solution Architect
- 1-2 QA Testers

**Large Project** (Full applications):
- 4-5 Developers
- 2 Business Analysts
- 2 Solution Architects
- 2-3 QA Testers
- 1 SME
- 1 Project Manager

**Enterprise Project** (Complex systems):
- 8-10 Developers
- 3 Business Analysts
- 2-3 Solution Architects
- 3-4 QA Testers
- 2 SMEs
- 1 Project Manager

## Parallel Development

The system intelligently distributes work:

1. **Task Analysis**: PM breaks down project into independent tasks
2. **Load Balancing**: Tasks distributed evenly across developers
3. **Concurrent Execution**: All developers work simultaneously
4. **Progress Tracking**: Real-time status updates
5. **Integration**: Automatic code merging and conflict resolution

## Troubleshooting

### Backend Connection Issues
- Ensure backend is running on port 8000
- Check `http://localhost:8000/api/health`
- Verify no firewall blocking

### Ollama Not Detected
- Install Ollama: https://ollama.ai/
- Start service: `ollama serve`
- Pull a model: `ollama pull llama2`

### Code Execution Fails
- Ensure Python 3.8+ is installed
- Check `python3 --version`
- Verify backend has write permissions to `backend/temp/`

### API Key Issues
- Verify API key is correct
- Check API quota/limits
- Ensure proper formatting (no extra spaces)

## Performance Tips

1. **Use Auto-Review**: Faster iteration, less manual intervention
2. **Optimize Team Size**: More developers = faster but more API calls
3. **Local LLM**: Use Ollama to avoid API costs
4. **Batch Operations**: Group similar requirements

## Development

### Running in Development Mode
```bash
# Frontend with hot reload
npm run dev

# Backend with nodemon (install globally)
npm install -g nodemon
nodemon backend/server.js
```

### Building for Production
```bash
npm run build
```

### Project Structure
- `src/`: React components and frontend logic
- `backend/`: Express API server
- `public/`: Static assets
- `dist/`: Production build output

## Technology Stack

**Frontend**:
- React 18
- Vite (build tool)
- Tailwind CSS
- Lucide React (icons)

**Backend**:
- Node.js
- Express
- Python 3 (code execution)

**AI/LLM**:
- Anthropic Claude API
- xAI API
- Ollama (local)

## Roadmap

- [ ] GitHub integration for code commits
- [ ] Docker containerization
- [ ] Database persistence
- [ ] Real-time collaboration with WebSockets
- [ ] Code review with AI
- [ ] Deployment automation
- [ ] Multi-language support (Java, JavaScript, Go, etc.)
- [ ] Advanced analytics and metrics
- [ ] Custom agent personalities
- [ ] Integration with Jira/Azure DevOps

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or feature requests:
- Open an issue on GitHub
- Check existing documentation
- Review troubleshooting section

## Acknowledgments

Built with modern AI technology to revolutionize software development workflows.

---

**Note**: This system uses AI models which may have costs associated. Always review generated code before production use.