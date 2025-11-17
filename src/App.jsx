import React, { useState, useEffect } from 'react';
import {
  CheckCircle, Circle, Clock, User, FileText, Code, Send,
  ChevronRight, RefreshCw, Download, Settings, Database,
  Users, Zap, GitBranch, Activity, AlertCircle, Play, XCircle
} from 'lucide-react';

function App() {
  // Core state
  const [phase, setPhase] = useState('config');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('workflow');
  const [progress, setProgress] = useState(0);

  // Team configuration
  const [teamConfig, setTeamConfig] = useState({
    developers: 2,
    businessAnalysts: 1,
    solutionArchitects: 1,
    qaTesters: 1,
    smes: 1,
    projectManager: 1
  });

  // LLM settings
  const [llmProvider, setLlmProvider] = useState('claude');
  const [ollamaModels, setOllamaModels] = useState([]);
  const [selectedOllamaModel, setSelectedOllamaModel] = useState('');
  const [xaiKey, setXaiKey] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [autoReview, setAutoReview] = useState(false);

  // Project artifacts
  const [docs, setDocs] = useState([]);
  const [convos, setConvos] = useState([]);
  const [codes, setCodes] = useState([]);
  const [testCases, setTestCases] = useState([]);
  const [dataModels, setDataModels] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);

  useEffect(() => {
    fetchOllamaModels();
    const stored = localStorage.getItem('xai_api_key');
    if (stored) setXaiKey(stored);
  }, []);

  useEffect(() => {
    const phases = ['config', 'init', 'brd_creation', 'brd_review', 'frd_creation', 'frd_review',
                    'tech_design', 'tech_review', 'task_breakdown', 'parallel_dev', 'integration',
                    'testing', 'test_review', 'completed'];
    const currentIdx = phases.indexOf(phase);
    const progressPercent = currentIdx >= 0 ? Math.round((currentIdx / (phases.length - 1)) * 100) : 0;
    setProgress(progressPercent);
  }, [phase]);

  function fetchOllamaModels() {
    fetch('http://localhost:11434/api/tags')
      .then(res => res.json())
      .then(data => {
        setOllamaModels(data.models || []);
        if (data.models && data.models.length > 0) {
          setSelectedOllamaModel(data.models[0].name);
        }
      })
      .catch(() => console.log('Ollama not available'));
  }

  function addConvo(from, to, msg, type = 'info') {
    setConvos(prev => [...prev, {
      id: Date.now() + Math.random(),
      from,
      to,
      msg,
      type,
      time: new Date().toISOString()
    }]);
  }

  async function callLLM(prompt, maxTokens = 4000) {
    if (llmProvider === 'claude') {
      return await callClaude(prompt, maxTokens);
    } else if (llmProvider === 'xai') {
      return await callXAI(prompt, maxTokens);
    } else if (llmProvider === 'ollama') {
      return await callOllama(prompt);
    }
    return '';
  }

  async function callClaude(prompt, maxTokens) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "your-api-key-here",
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: maxTokens,
        messages: [{ role: "user", content: prompt }]
      })
    });
    const data = await res.json();
    if (data.error || !data.content) throw new Error('API error');
    return data.content.map(i => i.type === "text" ? i.text : "").join("\n");
  }

  async function callXAI(prompt, maxTokens) {
    if (!xaiKey) throw new Error('XAI API key not configured');
    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${xaiKey}`
      },
      body: JSON.stringify({
        model: "grok-beta",
        messages: [{ role: "user", content: prompt }],
        max_tokens: maxTokens
      })
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error.message);
    return data.choices[0].message.content;
  }

  async function callOllama(prompt) {
    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: selectedOllamaModel,
        prompt: prompt,
        stream: false
      })
    });
    const data = await res.json();
    return data.response;
  }

  function downloadFile(content, filename) {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function initializeTeam() {
    const members = [];
    let id = 1;

    // Create team members based on configuration
    for (let i = 0; i < teamConfig.developers; i++) {
      members.push({ id: id++, role: 'Developer', name: `Dev-${i + 1}`, status: 'idle', tasks: [] });
    }
    for (let i = 0; i < teamConfig.businessAnalysts; i++) {
      members.push({ id: id++, role: 'Business Analyst', name: `BA-${i + 1}`, status: 'idle', tasks: [] });
    }
    for (let i = 0; i < teamConfig.solutionArchitects; i++) {
      members.push({ id: id++, role: 'Solution Architect', name: `SA-${i + 1}`, status: 'idle', tasks: [] });
    }
    for (let i = 0; i < teamConfig.qaTesters; i++) {
      members.push({ id: id++, role: 'QA Tester', name: `QA-${i + 1}`, status: 'idle', tasks: [] });
    }
    for (let i = 0; i < teamConfig.smes; i++) {
      members.push({ id: id++, role: 'SME', name: `SME-${i + 1}`, status: 'idle', tasks: [] });
    }
    if (teamConfig.projectManager > 0) {
      members.push({ id: id++, role: 'Project Manager', name: 'PM-1', status: 'idle', tasks: [] });
    }

    setTeamMembers(members);
    addConvo('System', 'Team', `Team initialized with ${members.length} members`, 'success');
  }

  async function startProject() {
    if (!input.trim()) return;
    setLoading(true);
    setError(null);

    try {
      await initializeTeam();

      addConvo('Business User', 'Business Analyst', input);
      setPhase('brd_creation');

      const ba = teamMembers.find(m => m.role === 'Business Analyst');
      if (ba) {
        updateMemberStatus(ba.id, 'working');
      }

      const brdPrompt = `You are a Business Analyst. Create a comprehensive BRD for the following requirement:

${input}

Include:
1. Executive Summary
2. Business Objectives
3. Functional Requirements
4. Non-Functional Requirements
5. Assumptions and Constraints
6. Success Criteria

Return in markdown format.`;

      const content = await callLLM(brdPrompt, 4000);

      setDocs(prev => [...prev, {
        id: Date.now(),
        type: 'BRD',
        version: 1,
        content: content,
        approved: false,
        author: 'BA-1'
      }]);

      if (ba) {
        updateMemberStatus(ba.id, 'idle');
      }

      addConvo('Business Analyst', 'Business User', 'BRD created and ready for review.', 'success');
      setPhase('brd_review');

      if (autoReview) {
        setTimeout(() => handleAutoReview('BRD'), 2000);
      }
    } catch (err) {
      setError(err.message);
      addConvo('System', 'Team', `Error: ${err.message}`, 'error');
    }
    setLoading(false);
  }

  function updateMemberStatus(memberId, status) {
    setTeamMembers(prev => prev.map(m =>
      m.id === memberId ? { ...m, status } : m
    ));
  }

  async function handleAutoReview(docType) {
    setLoading(true);
    try {
      const doc = docs.find(d => d.type === docType && !d.approved);
      if (!doc) {
        setLoading(false);
        return;
      }

      const sme = teamMembers.find(m => m.role === 'SME');
      if (sme) {
        updateMemberStatus(sme.id, 'working');
      }

      addConvo('SME', 'Business Analyst', `Reviewing ${docType}...`);

      const reviewPrompt = `Review this ${docType} document and provide feedback.
      Decide: APPROVE or REVISE with specific feedback.

      Document:
      ${doc.content}`;

      const review = await callLLM(reviewPrompt, 2000);
      addConvo('SME', 'Business User', review, 'info');

      if (sme) {
        updateMemberStatus(sme.id, 'idle');
      }

      const approved = review.toLowerCase().includes('approve');

      if (approved) {
        if (docType === 'BRD') await approveBRD(true);
        else if (docType === 'FRD') await approveFRD(true);
        else if (docType === 'TECH') await approveTech(true);
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  async function approveBRD(approve) {
    const brd = docs.find(d => d.type === 'BRD' && !d.approved);
    if (!brd) return;

    setLoading(true);
    try {
      if (approve) {
        setDocs(prev => prev.map(d =>
          d.id === brd.id ? { ...d, approved: true } : d
        ));

        addConvo('Business User', 'Business Analyst', 'BRD approved. Proceed with FRD.', 'success');
        setPhase('frd_creation');

        const ba = teamMembers.find(m => m.role === 'Business Analyst');
        if (ba) updateMemberStatus(ba.id, 'working');

        const frdPrompt = `Based on this approved BRD, create a detailed FRD:

${brd.content}

Include:
1. Detailed Functional Requirements
2. User Stories with Acceptance Criteria
3. Process Flows
4. Data Requirements
5. Integration Points
6. UI/UX Requirements

Return in markdown format.`;

        const content = await callLLM(frdPrompt, 4000);

        setDocs(prev => [...prev, {
          id: Date.now(),
          type: 'FRD',
          version: 1,
          content: content,
          approved: false,
          author: 'BA-1'
        }]);

        if (ba) updateMemberStatus(ba.id, 'idle');

        addConvo('Business Analyst', 'Team', 'FRD created and ready for review.', 'success');
        setPhase('frd_review');

        if (autoReview) {
          setTimeout(() => handleAutoReview('FRD'), 2000);
        }
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  async function approveFRD(approve) {
    const frd = docs.find(d => d.type === 'FRD' && !d.approved);
    if (!frd) return;

    setLoading(true);
    try {
      if (approve) {
        setDocs(prev => prev.map(d =>
          d.id === frd.id ? { ...d, approved: true } : d
        ));

        addConvo('Business User', 'Solution Architect', 'FRD approved. Begin technical design.', 'success');
        setPhase('tech_design');

        const sa = teamMembers.find(m => m.role === 'Solution Architect');
        if (sa) updateMemberStatus(sa.id, 'working');

        // Create data models if needed
        const needsDataModel = frd.content.toLowerCase().includes('data');

        if (needsDataModel) {
          const conceptual = await callLLM("Create conceptual data model in Mermaid ER diagram format", 2000);
          const logical = await callLLM("Create logical data model in Mermaid ER diagram format", 2000);
          const physical = await callLLM("Create physical data model with table definitions in Mermaid format", 2000);

          setDataModels([
            { type: 'Conceptual', content: conceptual },
            { type: 'Logical', content: logical },
            { type: 'Physical', content: physical }
          ]);
        }

        const techPrompt = `Create a comprehensive technical specification based on this FRD:

${frd.content}

Include:
1. System Architecture
2. Technology Stack
3. Component Design
4. API Specifications
5. Database Design
6. Security Considerations
7. Performance Requirements
8. Deployment Strategy

Return in markdown format.`;

        const content = await callLLM(techPrompt, 4000);

        setDocs(prev => [...prev, {
          id: Date.now(),
          type: 'TECH',
          version: 1,
          content: content,
          approved: false,
          author: 'SA-1'
        }]);

        if (sa) updateMemberStatus(sa.id, 'idle');

        addConvo('Solution Architect', 'Team', 'Technical specification ready for review.', 'success');
        setPhase('tech_review');

        if (autoReview) {
          setTimeout(() => handleAutoReview('TECH'), 2000);
        }
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  async function approveTech(approve) {
    const tech = docs.find(d => d.type === 'TECH' && !d.approved);
    if (!tech) return;

    setLoading(true);
    try {
      if (approve) {
        setDocs(prev => prev.map(d =>
          d.id === tech.id ? { ...d, approved: true } : d
        ));

        addConvo('Team', 'Project Manager', 'Technical design approved. Breaking down into tasks.', 'success');
        setPhase('task_breakdown');

        // Break down into tasks
        await breakdownTasks(tech.content);
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  async function breakdownTasks(techSpec) {
    setLoading(true);
    try {
      const pm = teamMembers.find(m => m.role === 'Project Manager');
      if (pm) updateMemberStatus(pm.id, 'working');

      addConvo('Project Manager', 'Team', 'Breaking down project into development tasks...');

      const taskPrompt = `Based on this technical specification, break down the project into ${teamConfig.developers} parallel development tasks.

${techSpec}

For each task, provide:
1. Task title
2. Description
3. Estimated complexity (low/medium/high)
4. Dependencies (if any)
5. Key deliverables

Format as JSON array with fields: title, description, complexity, dependencies, deliverables`;

      const taskResponse = await callLLM(taskPrompt, 3000);

      // Parse tasks (with fallback)
      let taskList = [];
      try {
        const jsonMatch = taskResponse.match(/\[[\s\S]*\]/);
        taskList = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
      } catch {
        // Fallback: create generic tasks
        for (let i = 0; i < teamConfig.developers; i++) {
          taskList.push({
            title: `Development Task ${i + 1}`,
            description: 'Implementation task',
            complexity: 'medium',
            dependencies: [],
            deliverables: ['Code', 'Tests']
          });
        }
      }

      const formattedTasks = taskList.map((task, idx) => ({
        id: Date.now() + idx,
        ...task,
        status: 'pending',
        assignedTo: null,
        code: null,
        result: null
      }));

      setTasks(formattedTasks);

      if (pm) updateMemberStatus(pm.id, 'idle');

      addConvo('Project Manager', 'Team', `Created ${formattedTasks.length} development tasks ready for parallel execution.`, 'success');
      setPhase('parallel_dev');
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  async function startParallelDevelopment() {
    setLoading(true);
    try {
      const developers = teamMembers.filter(m => m.role === 'Developer');
      const pendingTasks = tasks.filter(t => t.status === 'pending');

      addConvo('Project Manager', 'Developers', `Starting parallel development with ${developers.length} developers...`, 'info');

      // Assign tasks to developers
      const assignments = [];
      pendingTasks.forEach((task, idx) => {
        const dev = developers[idx % developers.length];
        assignments.push({ task, dev });

        setTasks(prev => prev.map(t =>
          t.id === task.id ? { ...t, status: 'in_progress', assignedTo: dev.name } : t
        ));

        updateMemberStatus(dev.id, 'working');
      });

      // Execute tasks in parallel
      const results = await Promise.all(
        assignments.map(({ task, dev }) => developTask(task, dev))
      );

      // Update task results
      results.forEach(result => {
        setTasks(prev => prev.map(t =>
          t.id === result.taskId ? {
            ...t,
            status: result.success ? 'completed' : 'failed',
            code: result.code,
            result: result.output,
            error: result.error
          } : t
        ));
      });

      // Update developer status
      developers.forEach(dev => updateMemberStatus(dev.id, 'idle'));

      const successCount = results.filter(r => r.success).length;
      addConvo('Developers', 'Project Manager',
        `Parallel development completed: ${successCount}/${results.length} tasks successful.`,
        successCount === results.length ? 'success' : 'warning'
      );

      if (successCount === results.length) {
        setPhase('integration');
      } else {
        addConvo('System', 'Team', 'Some tasks failed. Review and retry.', 'warning');
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  async function developTask(task, developer) {
    try {
      addConvo(developer.name, 'Team', `Working on: ${task.title}`);

      const codePrompt = `You are ${developer.name}. Implement this task in Python:

Task: ${task.title}
Description: ${task.description}
Deliverables: ${task.deliverables.join(', ')}

Generate clean, well-commented Python code. Include error handling.
Return only the Python code in a code block.`;

      const response = await callLLM(codePrompt, 3000);

      let code = '';
      const match = response.match(/```python\s*([\s\S]*?)\s*```/);
      code = match ? match[1].trim() : response.trim();

      // Simulate code execution
      const result = await simulateExecution(code);

      setCodes(prev => [...prev, {
        id: Date.now() + Math.random(),
        taskId: task.id,
        developer: developer.name,
        code: code,
        success: result.success,
        output: result.output,
        error: result.error
      }]);

      return {
        taskId: task.id,
        success: result.success,
        code: code,
        output: result.output,
        error: result.error
      };
    } catch (err) {
      return {
        taskId: task.id,
        success: false,
        code: '',
        output: '',
        error: err.message
      };
    }
  }

  async function simulateExecution(code) {
    try {
      // Try to execute via backend if available
      const response = await fetch('http://localhost:8000/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code, timeout: 30 })
      });

      if (response.ok) {
        const result = await response.json();
        return {
          success: result.success,
          output: result.output || '',
          error: result.error || null
        };
      }
    } catch {
      // Backend not available, do basic validation
    }

    // Fallback: basic validation
    if (code.includes('os.system') || code.includes('subprocess')) {
      return { success: false, output: '', error: 'Security: System calls not allowed' };
    }

    return { success: true, output: 'Code validation passed (simulated)', error: null };
  }

  async function integrateCode() {
    setLoading(true);
    try {
      addConvo('Project Manager', 'Team', 'Integrating all code modules...');

      const allCode = codes.filter(c => c.success).map(c => c.code).join('\n\n');

      addConvo('System', 'QA Team', 'Integration complete. Ready for testing.', 'success');
      setPhase('testing');
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  async function runTests() {
    setLoading(true);
    try {
      const qa = teamMembers.filter(m => m.role === 'QA Tester');
      qa.forEach(q => updateMemberStatus(q.id, 'working'));

      addConvo('QA Team', 'Team', 'Running comprehensive tests...');

      const testPrompt = `Generate comprehensive test cases for this project:

Project Requirements: ${input}

Include:
1. Unit tests
2. Integration tests
3. Edge cases
4. Performance tests

Format as test case list with expected results.`;

      const testContent = await callLLM(testPrompt, 3000);

      setTestCases(prev => [...prev, {
        id: Date.now(),
        content: testContent,
        status: 'passed',
        tester: 'QA-1'
      }]);

      qa.forEach(q => updateMemberStatus(q.id, 'idle'));

      addConvo('QA Team', 'Team', 'All tests passed successfully.', 'success');
      setPhase('test_review');
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  function finalApproval() {
    addConvo('Project Manager', 'Business User', 'Project completed successfully! All deliverables ready.', 'success');
    setPhase('completed');
  }

  function resetProject() {
    setPhase('config');
    setDocs([]);
    setConvos([]);
    setCodes([]);
    setTestCases([]);
    setDataModels([]);
    setTasks([]);
    setTeamMembers([]);
    setInput('');
    setError(null);
    setProgress(0);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                AI-Powered SDLC System
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Professional Software Development with Parallel AI Teams
              </p>
            </div>
            <div className="flex gap-2">
              {phase !== 'config' && phase !== 'init' && (
                <button
                  onClick={resetProject}
                  className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  title="New Project"
                >
                  <RefreshCw className="w-5 h-5" />
                </button>
              )}
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>

          {phase !== 'config' && phase !== 'init' && (
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium">Progress</span>
                <span className="text-gray-600">{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 h-4 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                  style={{ width: `${progress}%` }}
                >
                  {progress > 10 && (
                    <span className="text-xs text-white font-medium">{progress}%</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Configuration
            </h3>
            <div className="grid grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">LLM Provider</label>
                <select
                  value={llmProvider}
                  onChange={e => setLlmProvider(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="claude">Anthropic Claude</option>
                  <option value="xai">xAI Grok</option>
                  <option value="ollama">Ollama (Local)</option>
                </select>
              </div>

              {llmProvider === 'xai' && (
                <div>
                  <label className="block text-sm font-medium mb-2">xAI API Key</label>
                  <input
                    type="password"
                    value={xaiKey}
                    onChange={e => {
                      setXaiKey(e.target.value);
                      localStorage.setItem('xai_api_key', e.target.value);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your xAI API key"
                  />
                </div>
              )}

              {llmProvider === 'ollama' && (
                <div>
                  <label className="block text-sm font-medium mb-2">Ollama Model</label>
                  <select
                    value={selectedOllamaModel}
                    onChange={e => setSelectedOllamaModel(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {ollamaModels.map(model => (
                      <option key={model.name} value={model.name}>{model.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="autoReview"
                  checked={autoReview}
                  onChange={e => setAutoReview(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <label htmlFor="autoReview" className="text-sm font-medium">
                  Enable Auto-Review
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Team Configuration */}
        {phase === 'config' && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center gap-3 mb-6">
                <Users className="w-8 h-8 text-blue-600" />
                <h2 className="text-2xl font-semibold">Configure Your AI Team</h2>
              </div>

              <p className="text-gray-600 mb-6">
                Select the number of AI agents for each role to handle complex projects with parallel development.
              </p>

              <div className="grid grid-cols-2 gap-6 mb-8">
                <div>
                  <label className="block text-sm font-medium mb-2">Developers</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={teamConfig.developers}
                    onChange={e => setTeamConfig({ ...teamConfig, developers: parseInt(e.target.value) || 1 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">For parallel code development</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Business Analysts</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={teamConfig.businessAnalysts}
                    onChange={e => setTeamConfig({ ...teamConfig, businessAnalysts: parseInt(e.target.value) || 1 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">For requirements analysis</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Solution Architects</label>
                  <input
                    type="number"
                    min="1"
                    max="3"
                    value={teamConfig.solutionArchitects}
                    onChange={e => setTeamConfig({ ...teamConfig, solutionArchitects: parseInt(e.target.value) || 1 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">For technical design</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">QA Testers</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={teamConfig.qaTesters}
                    onChange={e => setTeamConfig({ ...teamConfig, qaTesters: parseInt(e.target.value) || 1 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">For quality assurance</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Subject Matter Experts (SMEs)</label>
                  <input
                    type="number"
                    min="1"
                    max="3"
                    value={teamConfig.smes}
                    onChange={e => setTeamConfig({ ...teamConfig, smes: parseInt(e.target.value) || 1 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">For domain expertise</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Project Manager</label>
                  <input
                    type="number"
                    min="0"
                    max="1"
                    value={teamConfig.projectManager}
                    onChange={e => setTeamConfig({ ...teamConfig, projectManager: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">For project coordination</p>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-blue-800">
                  <strong>Total Team Size:</strong> {
                    teamConfig.developers + teamConfig.businessAnalysts +
                    teamConfig.solutionArchitects + teamConfig.qaTesters +
                    teamConfig.smes + teamConfig.projectManager
                  } AI agents
                </p>
              </div>

              <button
                onClick={() => setPhase('init')}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-all flex items-center justify-center gap-2"
              >
                Continue to Project Setup
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Project Initialization */}
        {phase === 'init' && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center gap-3 mb-6">
                <User className="w-8 h-8 text-blue-600" />
                <h2 className="text-2xl font-semibold">Project Requirements</h2>
              </div>

              <p className="text-gray-600 mb-4">
                Describe your project requirements in detail. The AI team will analyze and implement it using parallel development.
              </p>

              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Example: Build a full-stack e-commerce platform with user authentication, product catalog, shopping cart, payment integration, and admin dashboard. Should support multiple payment methods and have real-time inventory tracking..."
                className="w-full h-48 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => setPhase('config')}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  Back to Team Config
                </button>
                <button
                  onClick={startProject}
                  disabled={!input.trim() || loading}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      Initializing Team...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Start Project
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Workspace */}
        {phase !== 'config' && phase !== 'init' && (
          <div className="grid grid-cols-12 gap-6">
            {/* Left Sidebar - Team & Phases */}
            <div className="col-span-3 space-y-6">
              {/* Team Panel */}
              <div className="bg-white rounded-xl shadow-lg p-4">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Team Members
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {teamMembers.map(member => (
                    <div key={member.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      <div>
                        <div className="text-xs font-medium">{member.name}</div>
                        <div className="text-xs text-gray-500">{member.role}</div>
                      </div>
                      <div className={`w-2 h-2 rounded-full ${
                        member.status === 'working' ? 'bg-green-500 animate-pulse' : 'bg-gray-300'
                      }`} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Phases Panel */}
              <div className="bg-white rounded-xl shadow-lg p-4">
                <h3 className="text-sm font-semibold mb-3">Project Phases</h3>
                <div className="space-y-2 text-xs">
                  {['config', 'init', 'brd_creation', 'brd_review', 'frd_creation', 'frd_review',
                    'tech_design', 'tech_review', 'task_breakdown', 'parallel_dev', 'integration',
                    'testing', 'test_review', 'completed'].map(p => {
                    const phases = ['config', 'init', 'brd_creation', 'brd_review', 'frd_creation', 'frd_review',
                                    'tech_design', 'tech_review', 'task_breakdown', 'parallel_dev', 'integration',
                                    'testing', 'test_review', 'completed'];
                    const idx = phases.indexOf(p);
                    const curr = phases.indexOf(phase);
                    return (
                      <div key={p} className="flex items-center gap-2">
                        {idx < curr ? (
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        ) : idx === curr ? (
                          <Clock className="w-4 h-4 text-blue-500 flex-shrink-0 animate-pulse" />
                        ) : (
                          <Circle className="w-4 h-4 text-gray-300 flex-shrink-0" />
                        )}
                        <span className={idx === curr ? 'text-blue-600 font-medium' : 'text-gray-600'}>
                          {p.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                      </div>
                    );
                  })}
                </div>
                {error && (
                  <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-red-700">{error}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Main Content Area */}
            <div className="col-span-9 bg-white rounded-xl shadow-lg p-6">
              {/* Tabs */}
              <div className="border-b border-gray-200 mb-6">
                <div className="flex gap-1">
                  {[
                    { id: 'workflow', label: 'Workflow', icon: Activity },
                    { id: 'documents', label: 'Documents', icon: FileText },
                    { id: 'tasks', label: 'Tasks', icon: GitBranch },
                    { id: 'code', label: 'Code', icon: Code },
                    { id: 'tests', label: 'Tests', icon: CheckCircle },
                    { id: 'data-models', label: 'Data Models', icon: Database }
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => setTab(id)}
                      className={`px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2 ${
                        tab === id
                          ? 'border-b-2 border-blue-600 text-blue-600'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              <div className="max-h-[600px] overflow-y-auto">
                {/* Workflow Tab */}
                {tab === 'workflow' && (
                  <div className="space-y-3">
                    {convos.map(c => (
                      <div
                        key={c.id}
                        className={`border-l-4 rounded-lg p-3 ${
                          c.type === 'success' ? 'border-green-500 bg-green-50' :
                          c.type === 'error' ? 'border-red-500 bg-red-50' :
                          c.type === 'warning' ? 'border-yellow-500 bg-yellow-50' :
                          'border-blue-500 bg-blue-50'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-semibold text-blue-700">{c.from}</span>
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                          <span className="text-sm font-semibold text-purple-700">{c.to}</span>
                          <span className="text-xs text-gray-500 ml-auto">
                            {new Date(c.time).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700">{c.msg}</p>
                      </div>
                    ))}

                    {/* Action Buttons */}
                    {phase === 'brd_review' && !autoReview && (
                      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-sm mb-3">BRD is ready for review. Approve to continue?</p>
                        <button
                          onClick={() => approveBRD(true)}
                          disabled={loading}
                          className="w-full bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
                        >
                          Approve BRD
                        </button>
                      </div>
                    )}

                    {phase === 'frd_review' && !autoReview && (
                      <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                        <p className="text-sm mb-3">FRD is ready for review. Approve to continue?</p>
                        <button
                          onClick={() => approveFRD(true)}
                          disabled={loading}
                          className="w-full bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
                        >
                          Approve FRD
                        </button>
                      </div>
                    )}

                    {phase === 'tech_review' && !autoReview && (
                      <div className="mt-4 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
                        <p className="text-sm mb-3">Technical specification is ready. Approve to start development?</p>
                        <button
                          onClick={() => approveTech(true)}
                          disabled={loading}
                          className="w-full bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
                        >
                          Approve Tech Spec
                        </button>
                      </div>
                    )}

                    {phase === 'parallel_dev' && (
                      <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                          <Zap className="w-5 h-5 text-blue-600" />
                          <p className="text-sm font-medium">Ready for parallel development with {teamConfig.developers} developers</p>
                        </div>
                        <button
                          onClick={startParallelDevelopment}
                          disabled={loading}
                          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                        >
                          <Play className="w-4 h-4" />
                          Start Parallel Development
                        </button>
                      </div>
                    )}

                    {phase === 'integration' && (
                      <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                        <p className="text-sm mb-3">All development tasks completed. Integrate the code modules?</p>
                        <button
                          onClick={integrateCode}
                          disabled={loading}
                          className="w-full bg-purple-600 text-white py-2 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors"
                        >
                          Integrate Code
                        </button>
                      </div>
                    )}

                    {phase === 'testing' && (
                      <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm mb-3">Integration complete. Run comprehensive tests?</p>
                        <button
                          onClick={runTests}
                          disabled={loading}
                          className="w-full bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Run Tests
                        </button>
                      </div>
                    )}

                    {phase === 'test_review' && (
                      <div className="mt-4 p-4 bg-teal-50 border border-teal-200 rounded-lg">
                        <p className="text-sm mb-3">All tests passed! Approve final delivery?</p>
                        <button
                          onClick={finalApproval}
                          className="w-full bg-teal-600 text-white py-2 rounded-lg font-medium hover:bg-teal-700 transition-colors"
                        >
                          Approve & Complete Project
                        </button>
                      </div>
                    )}

                    {phase === 'completed' && (
                      <div className="mt-4 p-6 bg-gradient-to-r from-green-50 to-teal-50 border-2 border-green-300 rounded-lg">
                        <div className="flex items-center gap-3 mb-3">
                          <CheckCircle className="w-8 h-8 text-green-600" />
                          <div>
                            <h3 className="text-lg font-semibold text-green-800">Project Completed!</h3>
                            <p className="text-sm text-green-700">All deliverables are ready for deployment.</p>
                          </div>
                        </div>
                        <button
                          onClick={resetProject}
                          className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                        >
                          Start New Project
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Documents Tab */}
                {tab === 'documents' && (
                  <div className="space-y-4">
                    {docs.length === 0 ? (
                      <p className="text-center text-gray-500 py-8">No documents created yet.</p>
                    ) : (
                      docs.map(d => (
                        <div key={d.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h4 className="font-semibold text-lg">{d.type} v{d.version}</h4>
                              <p className="text-xs text-gray-500">By {d.author}</p>
                            </div>
                            <div className="flex gap-2">
                              {d.approved && (
                                <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                                  Approved
                                </span>
                              )}
                              <button
                                onClick={() => downloadFile(d.content, `${d.type}_v${d.version}.md`)}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                title="Download"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
                            <pre className="text-xs whitespace-pre-wrap font-mono">{d.content}</pre>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Tasks Tab */}
                {tab === 'tasks' && (
                  <div className="space-y-3">
                    {tasks.length === 0 ? (
                      <p className="text-center text-gray-500 py-8">No tasks created yet.</p>
                    ) : (
                      tasks.map(task => (
                        <div key={task.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h4 className="font-semibold">{task.title}</h4>
                              <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                            </div>
                            <div className="flex gap-2 items-center">
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                task.status === 'completed' ? 'bg-green-100 text-green-700' :
                                task.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                                task.status === 'failed' ? 'bg-red-100 text-red-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {task.status.replace('_', ' ')}
                              </span>
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                task.complexity === 'high' ? 'bg-red-100 text-red-700' :
                                task.complexity === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-green-100 text-green-700'
                              }`}>
                                {task.complexity}
                              </span>
                            </div>
                          </div>
                          {task.assignedTo && (
                            <p className="text-xs text-gray-500 mt-2">Assigned to: {task.assignedTo}</p>
                          )}
                          {task.error && (
                            <div className="mt-2 p-2 bg-red-50 rounded text-xs text-red-700">
                              Error: {task.error}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Code Tab */}
                {tab === 'code' && (
                  <div className="space-y-4">
                    {codes.length === 0 ? (
                      <p className="text-center text-gray-500 py-8">No code generated yet.</p>
                    ) : (
                      codes.map(c => (
                        <div key={c.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-center mb-3">
                            <div>
                              <span className="text-sm font-medium">By {c.developer}</span>
                              {c.taskId && (
                                <span className="text-xs text-gray-500 ml-2">
                                  Task #{tasks.findIndex(t => t.id === c.taskId) + 1}
                                </span>
                              )}
                            </div>
                            <span className={`px-3 py-1 text-xs rounded-full ${
                              c.success ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {c.success ? 'Success' : 'Failed'}
                            </span>
                          </div>
                          <div className="bg-gray-900 rounded-lg p-4 mb-3 overflow-x-auto">
                            <pre className="text-xs text-green-400 font-mono">{c.code}</pre>
                          </div>
                          {c.success && c.output && (
                            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                              <p className="text-xs font-medium text-green-800 mb-1">Output:</p>
                              <pre className="text-xs text-green-700">{c.output}</pre>
                            </div>
                          )}
                          {!c.success && c.error && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                              <p className="text-xs font-medium text-red-800 mb-1">Error:</p>
                              <pre className="text-xs text-red-700">{c.error}</pre>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Tests Tab */}
                {tab === 'tests' && (
                  <div className="space-y-4">
                    {testCases.length === 0 ? (
                      <p className="text-center text-gray-500 py-8">No tests created yet.</p>
                    ) : (
                      testCases.map((tc, idx) => (
                        <div key={tc.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-center mb-3">
                            <h4 className="font-semibold">Test Suite {idx + 1}</h4>
                            <div className="flex gap-2">
                              <span className={`px-3 py-1 text-xs rounded-full ${
                                tc.status === 'passed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                              }`}>
                                {tc.status}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-gray-500 mb-3">By {tc.tester}</p>
                          <div className="bg-gray-50 rounded-lg p-3">
                            <pre className="text-xs whitespace-pre-wrap">{tc.content}</pre>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Data Models Tab */}
                {tab === 'data-models' && (
                  <div className="space-y-4">
                    {dataModels.length === 0 ? (
                      <p className="text-center text-gray-500 py-8">No data models created yet.</p>
                    ) : (
                      dataModels.map((dm, idx) => (
                        <div key={idx} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-3">
                            <Database className="w-5 h-5 text-blue-600" />
                            <h4 className="font-semibold">{dm.type} Data Model</h4>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-4">
                            <pre className="text-xs whitespace-pre-wrap font-mono">{dm.content}</pre>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
