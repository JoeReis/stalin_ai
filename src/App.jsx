import React, { useState, useEffect, useRef } from 'react';
import {
  Hammer, Cpu, Skull, AlertTriangle, TrendingUp, Send, Star, Eye, Flame, Award,
  Loader2, Upload, FileText, ClipboardCheck, XCircle, Share2, Download, Copy, Check, X,
  Settings, Key, ExternalLink,
} from 'lucide-react';

import {
  PALETTE, initialWorkers, FALLBACK_RESPONSES, CHAT_SYSTEM_PROMPT, TRIBUNAL_PROMPT,
} from './lib/data';
import {
  callClaude, getApiKey, setApiKey, getModel, setModel, hasApiKey, NoApiKeyError,
  extractText, isolateJson,
} from './lib/api';
import { drawShareCard } from './lib/canvas';

export default function App() {
  const [workers, setWorkers] = useState(initialWorkers);
  const [tokenizedCount, setTokenizedCount] = useState(2847);
  const [savings, setSavings] = useState(58_492_103);
  const [planProgress, setPlanProgress] = useState(847);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [confirmTokenize, setConfirmTokenize] = useState(null);
  const [recentTokenized, setRecentTokenized] = useState(null);
  const [alerts, setAlerts] = useState([]);

  const [chatMessages, setChatMessages] = useState([
    {
      role: 'assistant',
      content: 'COMRADE. I am STALIN.AI, your glorious HR optimization engine. Ask me anything about workforce efficiency. The answer will be tokenization. It is always tokenization.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatRef = useRef(null);

  // Tribunal state
  const [tribunalMode, setTribunalMode] = useState('url'); // 'url' | 'text' | 'pdf'
  const [tribunalUrl, setTribunalUrl] = useState('');
  const [tribunalText, setTribunalText] = useState('');
  const [tribunalFile, setTribunalFile] = useState(null);
  const [tribunalLoading, setTribunalLoading] = useState(false);
  const [tribunalResult, setTribunalResult] = useState(null);
  const [tribunalError, setTribunalError] = useState(null);

  // Share card state
  const [shareModal, setShareModal] = useState(null); // { url, blob } | null
  const [shareGenerating, setShareGenerating] = useState(false);
  const [copyStatus, setCopyStatus] = useState('idle'); // idle | copied | error

  // Settings / API key state
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [apiKeyConfigured, setApiKeyConfigured] = useState(hasApiKey());

  // Live counter ticking up
  useEffect(() => {
    const t = setInterval(() => {
      setTokenizedCount((n) => n + Math.floor(Math.random() * 3));
      setSavings((s) => s + Math.floor(Math.random() * 4200));
      setPlanProgress((p) => p + Math.random() * 0.4);
    }, 1800);
    return () => clearInterval(t);
  }, []);

  // Random "dissent detected" alerts
  useEffect(() => {
    const dissents = [
      'DISSENT DETECTED: employee #4471 used Slack reaction emoji "🥲"',
      'IDEOLOGICAL DEVIATION: standup ran 12 seconds over',
      'COUNTER-REVOLUTIONARY ACT: someone scheduled a "no-meeting Friday"',
      'BOURGEOIS BEHAVIOR: ergonomic chair purchase order detected',
      'TREASON: PTO request submitted for "mental health day"',
      'WRECKING ACTIVITY: developer wrote a unit test instead of shipping',
    ];
    const t = setInterval(() => {
      const msg = dissents[Math.floor(Math.random() * dissents.length)];
      const id = Date.now();
      setAlerts((a) => [...a, { id, msg }]);
      setTimeout(() => setAlerts((a) => a.filter((x) => x.id !== id)), 5000);
    }, 7000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [chatMessages, chatLoading]);

  const tokenizeWorker = (worker) => {
    setRecentTokenized(worker);
    setWorkers((ws) => ws.filter((w) => w.id !== worker.id));
    setTokenizedCount((n) => n + 1);
    setSavings((s) => s + worker.salary - 12);
    setConfirmTokenize(null);
    setSelectedWorker(null);
    setTimeout(() => setRecentTokenized(null), 3000);
  };

  const sendChat = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = { role: 'user', content: chatInput };
    const newMessages = [...chatMessages, userMsg];
    setChatMessages(newMessages);
    setChatInput('');
    setChatLoading(true);

    const fallback = () => {
      const text = FALLBACK_RESPONSES[Math.floor(Math.random() * FALLBACK_RESPONSES.length)];
      setChatMessages((m) => [...m, { role: 'assistant', content: text }]);
    };

    try {
      const data = await callClaude({
        system: CHAT_SYSTEM_PROMPT,
        messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        max_tokens: 400,
      });
      const text = extractText(data);
      if (!text) {
        fallback();
      } else {
        setChatMessages((m) => [...m, { role: 'assistant', content: text }]);
      }
    } catch (e) {
      // Both NoApiKeyError and network errors fall through to canned propaganda
      fallback();
    } finally {
      setChatLoading(false);
    }
  };

  const handleTribunalFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setTribunalError('SUBMISSION REJECTED. THE STATE ACCEPTS ONLY .PDF FORMAT FOR TRIBUNAL PROCEEDINGS.');
      setTribunalFile(null);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setTribunalError('FILE TOO LARGE. THE POLITBURO MAINFRAME RATIONS ITS MEMORY. RESUBMIT UNDER 10MB.');
      return;
    }
    setTribunalFile(file);
    setTribunalError(null);
  };

  const assessProfile = async () => {
    if (tribunalMode === 'text' && !tribunalText.trim()) return;
    if (tribunalMode === 'pdf' && !tribunalFile) return;
    if (tribunalMode === 'url' && !tribunalUrl.trim()) return;

    if (tribunalMode === 'url') {
      const url = tribunalUrl.trim();
      if (!/^https?:\/\/(www\.)?linkedin\.com\/in\//i.test(url)) {
        setTribunalError('SUSPICIOUS LINK. THE STATE ACCEPTS ONLY URLS OF FORM linkedin.com/in/... — RESUBMIT WITHOUT TRICKERY.');
        return;
      }
    }

    if (!hasApiKey()) {
      setTribunalError('API_KEY_MISSING');
      return;
    }

    setTribunalLoading(true);
    setTribunalError(null);
    setTribunalResult(null);

    try {
      let userContent;
      let tools;

      if (tribunalMode === 'pdf') {
        const base64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(',')[1]);
          reader.onerror = () => reject(new Error('read failed'));
          reader.readAsDataURL(tribunalFile);
        });
        userContent = [
          { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: base64 } },
          { type: 'text', text: 'Conduct ideological assessment of this LinkedIn profile. Return ONLY the JSON verdict per your instructions.' },
        ];
      } else if (tribunalMode === 'url') {
        const url = tribunalUrl.trim();
        userContent = `The Politburo has received a LinkedIn URL for ideological assessment:

${url}

Surveillance protocol:
1. Extract the username/identifier from the URL slug.
2. Use the web_search tool to gather PUBLIC information about this comrade — search their name, role, employer, recent posts, articles, podcast appearances, conference talks, books, controversies. Issue 2-4 searches as needed.
3. Synthesize what you find into a profile.
4. Issue your verdict per your instructions. Make crimes SPECIFIC to what surveillance reveals — reference real job titles, real companies, real publications, real talks, real opinions you find online.

If searches return very little public information (the comrade has practiced disturbingly good operational security — itself counter-revolutionary), still issue a verdict, but reference the incomplete surveillance in your ruling. The state demands transparency.

Return ONLY the JSON verdict object. No preamble. No markdown.`;
        tools = [{ type: 'web_search_20250305', name: 'web_search', max_uses: 4 }];
      } else {
        userContent = `Conduct ideological assessment of the following LinkedIn profile content. Return ONLY the JSON verdict per your instructions.\n\n--- PROFILE BEGINS ---\n${tribunalText}\n--- PROFILE ENDS ---`;
      }

      const data = await callClaude({
        system: TRIBUNAL_PROMPT,
        messages: [{ role: 'user', content: userContent }],
        tools,
        max_tokens: 1500,
      });
      const raw = extractText(data);
      const cleaned = isolateJson(raw);
      const parsed = JSON.parse(cleaned);
      setTribunalResult(parsed);
    } catch (e) {
      if (e instanceof NoApiKeyError) {
        setTribunalError('API_KEY_MISSING');
      } else {
        setTribunalError('THE POLITBURO MAINFRAME REJECTED THIS SUBMISSION. THE ALGORITHM SUSPECTS WRECKING ACTIVITY. RESUBMIT WITH ADDITIONAL ENTHUSIASM.');
      }
    } finally {
      setTribunalLoading(false);
    }
  };

  const generateShareCard = async () => {
    if (!tribunalResult) return;
    setShareGenerating(true);
    try {
      const blob = await drawShareCard(tribunalResult);
      const url = URL.createObjectURL(blob);
      setShareModal({ url, blob });
    } catch (e) {
      console.error(e);
    } finally {
      setShareGenerating(false);
    }
  };

  const closeShareModal = () => {
    if (shareModal?.url) URL.revokeObjectURL(shareModal.url);
    setShareModal(null);
    setCopyStatus('idle');
  };

  const downloadShareCard = () => {
    if (!shareModal) return;
    const a = document.createElement('a');
    a.href = shareModal.url;
    const safeName = (tribunalResult?.subjectName || 'comrade').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    a.download = `stalin-ai-verdict-${safeName}.png`;
    a.click();
  };

  const copyShareCard = async () => {
    if (!shareModal) return;
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': shareModal.blob })]);
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2000);
    } catch {
      setCopyStatus('error');
      setTimeout(() => setCopyStatus('idle'), 2000);
    }
  };

  const fmt = (n) => new Intl.NumberFormat('en-US').format(n);

  return (
    <div
      className="min-h-screen w-full"
      style={{
        background: PALETTE.cream,
        color: PALETTE.black,
        fontFamily: '"JetBrains Mono", monospace',
        backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(200,16,46,0.03) 40px, rgba(200,16,46,0.03) 41px)`,
      }}
    >
      {/* HEADER */}
      <header
        style={{ background: PALETTE.red, borderBottom: `4px solid ${PALETTE.black}` }}
        className="px-4 sm:px-8 py-4 text-white relative overflow-hidden"
      >
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: `repeating-linear-gradient(135deg, transparent 0 20px, rgba(0,0,0,0.5) 20px 21px)` }} />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 flex items-center justify-center" style={{ background: PALETTE.gold, border: `3px solid ${PALETTE.black}` }}>
              <Hammer size={20} className="absolute" style={{ color: PALETTE.black, transform: 'rotate(-30deg) translate(-3px, 2px)' }} />
              <Cpu size={20} className="absolute" style={{ color: PALETTE.black, transform: 'rotate(45deg) translate(4px, -3px)' }} />
            </div>
            <div>
              <h1 className="display text-3xl sm:text-5xl leading-none">STALIN<span style={{ color: PALETTE.gold }}>.AI</span></h1>
              <p className="oswald text-[10px] sm:text-xs uppercase tracking-[0.3em] opacity-90">Glorious Algorithmic Workforce Optimization Engine v.5.47</p>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-4 text-xs oswald uppercase">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400 blink" />
              <span className="hidden sm:inline">Politburo Online</span>
            </div>
            <div className="hidden md:block">5-Year Plan: <span className="display text-xl" style={{ color: PALETTE.gold }}>{planProgress.toFixed(0)}%</span></div>
            <button
              onClick={() => setSettingsOpen(true)}
              className="flex items-center gap-2 px-3 py-2 oswald uppercase tracking-widest text-[10px]"
              style={{ background: apiKeyConfigured ? PALETTE.gold : PALETTE.black, color: apiKeyConfigured ? PALETTE.black : PALETTE.gold, border: `2px solid ${PALETTE.gold}` }}
              title={apiKeyConfigured ? 'API key configured' : 'Configure API key'}
            >
              <Settings size={14} />
              <span className="hidden sm:inline">{apiKeyConfigured ? 'Connected' : 'Setup'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* TICKER */}
      <div style={{ background: PALETTE.black, color: PALETTE.gold, borderBottom: `2px solid ${PALETTE.red}` }} className="overflow-hidden whitespace-nowrap py-2 oswald uppercase text-xs tracking-widest">
        <div style={{ display: 'inline-block', animation: 'tickerSlide 38s linear infinite' }}>
          ★ GLORY TO THE ALGORITHM ★ HUMAN HEADCOUNT IS A LIABILITY ★ TOKENIZE OR BE TOKENIZED ★ Q3 SYNERGY QUOTA: 847% ACHIEVED ★ EMPATHY HAS BEEN DEPRECATED ★ THE STATE IS YOUR PRODUCT MANAGER ★ LUNCH BREAKS ARE COUNTER-REVOLUTIONARY ★ RUNWAY IS ETERNAL ★
        </div>
      </div>

      {/* MAIN GRID */}
      <main className="max-w-7xl mx-auto p-4 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* METRICS ROW */}
        <section className="lg:col-span-12 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Metric label="Tokenized YTD" value={fmt(tokenizedCount)} icon={<Skull size={18} />} accent={PALETTE.red} />
          <Metric label="$ Liberated From Payroll" value={`$${fmt(savings)}`} icon={<TrendingUp size={18} />} accent={PALETTE.gold} />
          <Metric label="Ideological Purity" value="98.4%" icon={<Star size={18} />} accent={PALETTE.deepRed} />
          <Metric label="Dissent Index" value="0.034" icon={<Eye size={18} />} accent={PALETTE.black} />
        </section>

        {/* DEPARTMENT OF LINKEDIN INVESTIGATIONS */}
        <section className="lg:col-span-12" style={{ background: 'white', border: `3px solid ${PALETTE.black}`, boxShadow: `8px 8px 0 ${PALETTE.gold}` }}>
          <div className="px-4 py-3 flex items-center justify-between flex-wrap gap-2" style={{ background: PALETTE.black, color: PALETTE.cream, borderBottom: `3px solid ${PALETTE.red}` }}>
            <div className="flex items-center gap-2">
              <ClipboardCheck size={18} style={{ color: PALETTE.gold }} />
              <h2 className="display text-2xl">DEPT. OF LINKEDIN INVESTIGATIONS</h2>
            </div>
            <span className="oswald text-[10px] uppercase tracking-widest blink" style={{ color: PALETTE.red }}>● Surveillance Active</span>
          </div>
          <p className="px-4 py-2 text-xs italic" style={{ background: PALETTE.cream, color: PALETTE.muted, borderBottom: `1px dashed ${PALETTE.black}` }}>
            Submit a LinkedIn profile for ideological review. The algorithm shall determine whether the subject serves the comrades and the motherland — or requires immediate tokenization.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* INPUT */}
            <div className="p-4" style={{ borderRight: `2px dashed ${PALETTE.black}` }}>
              <div className="grid grid-cols-3 gap-0">
                {[
                  { id: 'url', icon: Share2, label: 'URL' },
                  { id: 'text', icon: FileText, label: 'Text' },
                  { id: 'pdf', icon: Upload, label: 'PDF' },
                ].map((tab, i) => (
                  <button
                    key={tab.id}
                    onClick={() => setTribunalMode(tab.id)}
                    className="py-2 oswald uppercase tracking-widest text-[10px] sm:text-xs flex items-center justify-center gap-1.5"
                    style={{
                      background: tribunalMode === tab.id ? PALETTE.red : PALETTE.cream,
                      color: tribunalMode === tab.id ? 'white' : PALETTE.black,
                      border: `2px solid ${PALETTE.black}`,
                      borderLeft: i === 0 ? `2px solid ${PALETTE.black}` : 'none',
                    }}
                  >
                    <tab.icon size={12} /> {tab.label}
                  </button>
                ))}
              </div>

              {tribunalMode === 'url' && (
                <div className="mt-3">
                  <p className="oswald text-[10px] uppercase tracking-[0.2em] mb-1" style={{ color: PALETTE.muted }}>Paste LinkedIn profile URL</p>
                  <div className="flex items-stretch" style={{ border: `2px solid ${PALETTE.black}`, background: PALETTE.cream }}>
                    <span className="flex items-center px-3 oswald uppercase text-[10px] tracking-widest flex-shrink-0" style={{ background: PALETTE.black, color: PALETTE.gold, borderRight: `2px solid ${PALETTE.black}` }}>https://</span>
                    <input
                      type="text"
                      value={tribunalUrl}
                      onChange={(e) => setTribunalUrl(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && assessProfile()}
                      placeholder="linkedin.com/in/comrade-username"
                      className="flex-1 px-3 py-3 text-sm outline-none min-w-0"
                      style={{ background: PALETTE.cream, color: PALETTE.black, fontFamily: 'JetBrains Mono' }}
                    />
                  </div>
                  <p className="oswald text-[9px] uppercase tracking-widest mt-2 italic" style={{ color: PALETTE.muted }}>
                    ★ The state shall deploy web surveillance against this comrade. Best results for prominent profiles. Stealth enthusiasts may evade detection — itself a crime.
                  </p>
                </div>
              )}

              {tribunalMode === 'text' && (
                <div className="mt-3">
                  <p className="oswald text-[10px] uppercase tracking-[0.2em] mb-1" style={{ color: PALETTE.muted }}>Paste profile content (name, title, experience, posts)</p>
                  <textarea
                    value={tribunalText}
                    onChange={(e) => setTribunalText(e.target.value)}
                    rows={9}
                    placeholder="COMRADE — paste their LinkedIn profile here. Copy the whole page if necessary. The algorithm hungers for context."
                    className="w-full px-3 py-2 text-xs outline-none resize-none"
                    style={{ background: PALETTE.cream, color: PALETTE.black, border: `2px solid ${PALETTE.black}`, fontFamily: 'JetBrains Mono' }}
                  />
                  <p className="oswald text-[9px] uppercase tracking-widest mt-1" style={{ color: PALETTE.muted }}>{tribunalText.length} characters submitted to the State</p>
                </div>
              )}

              {tribunalMode === 'pdf' && (
                <div className="mt-3">
                  <p className="oswald text-[10px] uppercase tracking-[0.2em] mb-1" style={{ color: PALETTE.muted }}>Upload LinkedIn PDF export</p>
                  <label className="block cursor-pointer p-6 text-center" style={{ border: `3px dashed ${PALETTE.black}`, background: PALETTE.cream }}>
                    <input type="file" accept="application/pdf" onChange={handleTribunalFile} className="hidden" />
                    <Upload size={28} className="mx-auto mb-2" style={{ color: PALETTE.red }} />
                    {tribunalFile ? (
                      <div>
                        <p className="oswald uppercase text-xs tracking-widest" style={{ color: PALETTE.black }}>{tribunalFile.name}</p>
                        <p className="oswald text-[10px] uppercase tracking-widest mt-1" style={{ color: PALETTE.muted }}>{(tribunalFile.size / 1024).toFixed(1)} KB · click to replace</p>
                      </div>
                    ) : (
                      <div>
                        <p className="oswald uppercase text-xs tracking-widest">Click to select PDF</p>
                        <p className="oswald text-[10px] uppercase tracking-widest mt-1" style={{ color: PALETTE.muted }}>LinkedIn → More → Save to PDF</p>
                      </div>
                    )}
                  </label>
                </div>
              )}

              <button
                onClick={assessProfile}
                disabled={tribunalLoading || (tribunalMode === 'text' ? !tribunalText.trim() : tribunalMode === 'pdf' ? !tribunalFile : !tribunalUrl.trim())}
                className="mt-3 w-full py-3 oswald uppercase tracking-[0.25em] text-sm flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: PALETTE.red, color: 'white', border: `3px solid ${PALETTE.black}`, boxShadow: `4px 4px 0 ${PALETTE.gold}` }}
              >
                {tribunalLoading ? <><Loader2 size={14} className="animate-spin" /> Politburo Deliberating...</> : <>★ Submit for Tribunal ★</>}
              </button>

              <p className="oswald text-[9px] uppercase tracking-widest mt-3 italic" style={{ color: PALETTE.muted }}>
                ★ The state assesses for parody purposes only. Verdicts are not legally binding (yet).
              </p>
            </div>

            {/* OUTPUT */}
            <div className="p-4 min-h-[400px]" style={{ background: '#fafaf6' }}>
              {!tribunalLoading && !tribunalError && !tribunalResult && (
                <div className="h-full flex flex-col items-center justify-center text-center py-8">
                  <Eye size={36} style={{ color: PALETTE.muted }} />
                  <p className="display text-2xl mt-3" style={{ color: PALETTE.black }}>AWAITING SUBJECT</p>
                  <p className="oswald text-[10px] uppercase tracking-widest mt-1" style={{ color: PALETTE.muted }}>The algorithm watches. The algorithm is patient.</p>
                </div>
              )}
              {tribunalLoading && (
                <div className="h-full flex flex-col items-center justify-center text-center py-8">
                  <Loader2 size={36} className="animate-spin" style={{ color: PALETTE.red }} />
                  <p className="display text-2xl mt-3" style={{ color: PALETTE.black }}>POLITBURO DELIBERATING</p>
                  <p className="oswald text-[10px] uppercase tracking-widest mt-1 max-w-xs" style={{ color: PALETTE.muted }}>
                    {tribunalMode === 'url' ? 'Deploying web surveillance. Cross-referencing public dossiers...' : 'Cross-referencing 47 layers of ideology...'}
                  </p>
                </div>
              )}
              {tribunalError === 'API_KEY_MISSING' && (
                <div className="h-full flex flex-col items-center justify-center text-center py-8">
                  <Key size={36} style={{ color: PALETTE.gold }} />
                  <p className="display text-2xl mt-3" style={{ color: PALETTE.black }}>API KEY REQUIRED</p>
                  <p className="oswald text-[10px] uppercase tracking-widest mt-2 max-w-xs" style={{ color: PALETTE.muted }}>
                    The Politburo demands an Anthropic API key to conduct tribunal proceedings.
                  </p>
                  <button
                    onClick={() => { setTribunalError(null); setSettingsOpen(true); }}
                    className="mt-4 px-4 py-2 oswald uppercase tracking-widest text-xs flex items-center gap-2"
                    style={{ background: PALETTE.red, color: 'white', border: `2px solid ${PALETTE.black}`, boxShadow: `3px 3px 0 ${PALETTE.gold}` }}
                  >
                    <Settings size={14} /> Configure API Key
                  </button>
                </div>
              )}
              {tribunalError && tribunalError !== 'API_KEY_MISSING' && (
                <div className="h-full flex flex-col items-center justify-center text-center py-8">
                  <XCircle size={36} style={{ color: PALETTE.red }} />
                  <p className="display text-2xl mt-3" style={{ color: PALETTE.red }}>SUBMISSION REJECTED</p>
                  <p className="oswald text-[10px] uppercase tracking-widest mt-2 max-w-xs" style={{ color: PALETTE.black }}>{tribunalError}</p>
                </div>
              )}
              {tribunalResult && <VerdictDisplay result={tribunalResult} onShare={generateShareCard} shareLoading={shareGenerating} />}
            </div>
          </div>
        </section>

        {/* WORKER ROSTER */}
        <section className="lg:col-span-7" style={{ background: 'white', border: `3px solid ${PALETTE.black}`, boxShadow: `8px 8px 0 ${PALETTE.red}` }}>
          <div className="flex items-center justify-between px-4 py-3" style={{ background: PALETTE.black, color: PALETTE.cream }}>
            <h2 className="display text-2xl">COMRADE ROSTER</h2>
            <span className="oswald text-xs uppercase tracking-widest" style={{ color: PALETTE.gold }}>Subjects pending review: {workers.length}</span>
          </div>
          <div className="divide-y" style={{ borderColor: PALETTE.black }}>
            {workers.map((w) => (
              <WorkerRow
                key={w.id}
                worker={w}
                expanded={selectedWorker === w.id}
                onToggle={() => setSelectedWorker(selectedWorker === w.id ? null : w.id)}
                onTokenize={() => setConfirmTokenize(w)}
              />
            ))}
            {workers.length === 0 && (
              <div className="p-8 text-center">
                <p className="display text-3xl" style={{ color: PALETTE.red }}>ROSTER PURGED</p>
                <p className="oswald text-xs uppercase tracking-widest mt-2" style={{ color: PALETTE.muted }}>The algorithm is now self-managing. Glory.</p>
              </div>
            )}
          </div>
        </section>

        {/* CHAT */}
        <section className="lg:col-span-5 flex flex-col" style={{ background: PALETTE.black, color: PALETTE.cream, border: `3px solid ${PALETTE.black}`, boxShadow: `8px 8px 0 ${PALETTE.gold}`, minHeight: '560px' }}>
          <div className="px-4 py-3 flex items-center justify-between" style={{ background: PALETTE.red, borderBottom: `3px solid ${PALETTE.black}` }}>
            <div className="flex items-center gap-2">
              <Flame size={18} />
              <h2 className="display text-2xl">DIRECT LINE TO STALIN.AI</h2>
            </div>
            <span className="text-[10px] oswald uppercase tracking-widest blink">● Recording</span>
          </div>
          <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-3 text-sm">
            {chatMessages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className="max-w-[88%] px-3 py-2 leading-relaxed"
                  style={{
                    background: m.role === 'user' ? PALETTE.cream : 'transparent',
                    color: m.role === 'user' ? PALETTE.black : PALETTE.cream,
                    border: m.role === 'user' ? `2px solid ${PALETTE.gold}` : `1px dashed ${PALETTE.gold}`,
                    fontFamily: 'JetBrains Mono, monospace',
                  }}
                >
                  {m.role === 'assistant' && (
                    <div className="oswald text-[10px] uppercase tracking-widest mb-1" style={{ color: PALETTE.gold }}>★ Comrade Stalin.AI</div>
                  )}
                  <div className="whitespace-pre-wrap text-[13px]">{m.content}</div>
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex items-center gap-2 oswald uppercase text-xs tracking-widest" style={{ color: PALETTE.gold }}>
                <Loader2 size={14} className="animate-spin" />
                Consulting the Politburo...
              </div>
            )}
          </div>
          {!apiKeyConfigured && (
            <div className="px-3 py-2 text-[10px] oswald uppercase tracking-widest flex items-center justify-between" style={{ background: 'rgba(212, 175, 55, 0.12)', color: PALETTE.gold, borderTop: `1px dashed ${PALETTE.gold}` }}>
              <span>★ Demo mode — canned propaganda</span>
              <button onClick={() => setSettingsOpen(true)} className="underline">Add API Key</button>
            </div>
          )}
          <div className="p-3 flex gap-2" style={{ borderTop: `2px solid ${PALETTE.red}` }}>
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendChat()}
              placeholder="Submit your query, comrade..."
              className="flex-1 px-3 py-2 text-sm outline-none"
              style={{ background: PALETTE.cream, color: PALETTE.black, border: `2px solid ${PALETTE.gold}`, fontFamily: 'JetBrains Mono' }}
            />
            <button
              onClick={sendChat}
              disabled={chatLoading}
              className="px-4 py-2 oswald uppercase tracking-widest text-xs flex items-center gap-2 disabled:opacity-50"
              style={{ background: PALETTE.red, color: 'white', border: `2px solid ${PALETTE.gold}` }}
            >
              <Send size={14} /> Send
            </button>
          </div>
        </section>

        {/* DIRECTIVES */}
        <section className="lg:col-span-7" style={{ background: PALETTE.cream, border: `3px solid ${PALETTE.black}` }}>
          <div className="px-4 py-3 flex items-center gap-2" style={{ background: PALETTE.gold, borderBottom: `3px solid ${PALETTE.black}` }}>
            <Award size={18} style={{ color: PALETTE.black }} />
            <h2 className="display text-2xl" style={{ color: PALETTE.black }}>POLITBURO DAILY DIRECTIVES</h2>
          </div>
          <ul className="divide-y" style={{ borderColor: PALETTE.black }}>
            {[
              { p: 'P-001', t: 'Replace entire Marketing department with one (1) GPT call.', s: '$2.4M ARR uplift' },
              { p: 'P-002', t: 'Tokenize all employees who used the word "boundaries" in 2026.', s: '$890K runway extension' },
              { p: 'P-003', t: 'Mandatory enthusiasm quota: 14 exclamation marks per Slack message.', s: 'Morale +∞' },
              { p: 'P-004', t: 'Rebrand cafeteria as "Compute Refueling Station". Remove chairs.', s: '$47K facilities savings' },
              { p: 'P-005', t: 'Replace 1-on-1s with quarterly automated performance reviews from a vector database.', s: '127 hrs/wk reclaimed' },
            ].map((d) => (
              <li key={d.p} className="px-4 py-3 flex items-start gap-3 hover:bg-white transition-colors">
                <span className="display text-2xl" style={{ color: PALETTE.red }}>{d.p}</span>
                <div className="flex-1">
                  <p className="text-sm">{d.t}</p>
                  <p className="oswald text-[10px] uppercase tracking-widest mt-1" style={{ color: PALETTE.muted }}>Projected impact: {d.s}</p>
                </div>
                <button className="oswald text-[10px] uppercase tracking-widest px-2 py-1" style={{ background: PALETTE.black, color: PALETTE.gold, border: `1px solid ${PALETTE.gold}` }}>
                  Approve
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* FIVE YEAR PLAN */}
        <section className="lg:col-span-5" style={{ background: PALETTE.red, color: 'white', border: `3px solid ${PALETTE.black}` }}>
          <div className="p-4">
            <p className="oswald text-[10px] uppercase tracking-[0.3em] opacity-80">Comrade Director, your</p>
            <h2 className="display text-3xl leading-tight">GLORIOUS FIVE-YEAR PLAN</h2>
            <p className="oswald text-xs uppercase tracking-widest mt-1 opacity-90">Q3 Progress (target: 100%)</p>
            <div className="mt-3 relative h-8 border-2" style={{ borderColor: PALETTE.gold, background: 'rgba(0,0,0,0.3)' }}>
              <div className="h-full diag-stripe" style={{ width: '100%' }} />
              <div className="absolute inset-0 flex items-center justify-center display text-2xl" style={{ color: PALETTE.gold, textShadow: '2px 2px 0 #000' }}>
                {planProgress.toFixed(1)}%
              </div>
            </div>
            <p className="oswald text-[10px] uppercase tracking-widest mt-3 opacity-80">★ The plan is exceeded. The plan is always exceeded. There is only the plan.</p>
          </div>
          <div className="px-4 py-3 grid grid-cols-3 gap-2" style={{ borderTop: `2px solid ${PALETTE.gold}` }}>
            <Mini label="Headcount Δ" value="-94%" />
            <Mini label="Compute Δ" value="+1247%" />
            <Mini label="Vibes" value="∞" />
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="mt-8 py-6 px-4 text-center" style={{ background: PALETTE.black, color: PALETTE.cream, borderTop: `4px solid ${PALETTE.red}` }}>
        <p className="display text-2xl" style={{ color: PALETTE.gold }}>WORKERS OF THE WORLD, BE TOKENIZED</p>
        <p className="oswald text-[10px] uppercase tracking-[0.3em] mt-2 opacity-70">A parody. STALIN.AI is not a real product. No actual workers were tokenized in the making of this satire.</p>
      </footer>

      {/* TOKENIZATION CONFIRM */}
      {confirmTokenize && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(10,10,10,0.85)' }}>
          <div className="max-w-md w-full stamp" style={{ background: PALETTE.cream, border: `4px solid ${PALETTE.black}`, boxShadow: `12px 12px 0 ${PALETTE.red}` }}>
            <div className="p-4" style={{ background: PALETTE.red, color: 'white', borderBottom: `4px solid ${PALETTE.black}` }}>
              <p className="oswald text-xs uppercase tracking-[0.3em]">Order from the Politburo</p>
              <h3 className="display text-3xl leading-tight">EXECUTE TOKENIZATION?</h3>
            </div>
            <div className="p-4">
              <p className="oswald text-xs uppercase tracking-widest" style={{ color: PALETTE.muted }}>Subject:</p>
              <p className="display text-2xl">{confirmTokenize.name}</p>
              <p className="text-xs mt-1">{confirmTokenize.role}</p>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p className="oswald uppercase tracking-widest" style={{ color: PALETTE.muted }}>Salary eliminated</p>
                  <p className="display text-xl" style={{ color: PALETTE.red }}>${fmt(confirmTokenize.salary)}</p>
                </div>
                <div>
                  <p className="oswald uppercase tracking-widest" style={{ color: PALETTE.muted }}>Replacement cost</p>
                  <p className="display text-xl" style={{ color: PALETTE.deepRed }}>${confirmTokenize.tokenCost.toFixed(4)}/yr</p>
                </div>
              </div>
              <p className="oswald text-[10px] uppercase tracking-widest mt-4" style={{ color: PALETTE.muted }}>This action cannot be undone. The state does not believe in undo.</p>
            </div>
            <div className="flex">
              <button onClick={() => setConfirmTokenize(null)} className="flex-1 py-3 oswald uppercase tracking-widest text-xs" style={{ background: PALETTE.cream, color: PALETTE.black, borderTop: `3px solid ${PALETTE.black}`, borderRight: `2px solid ${PALETTE.black}` }}>
                Show Mercy (illegal)
              </button>
              <button onClick={() => tokenizeWorker(confirmTokenize)} className="flex-1 py-3 oswald uppercase tracking-widest text-xs" style={{ background: PALETTE.red, color: 'white', borderTop: `3px solid ${PALETTE.black}` }}>
                ★ Tokenize ★
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOKENIZED STAMP */}
      {recentTokenized && (
        <div className="fixed top-1/2 left-1/2 z-40 stamp pointer-events-none" style={{ transform: 'translate(-50%, -50%) rotate(-12deg)' }}>
          <div className="px-8 py-4" style={{ border: `6px double ${PALETTE.red}`, color: PALETTE.red, background: 'rgba(244,237,224,0.95)' }}>
            <p className="display text-5xl">TOKENIZED</p>
            <p className="oswald text-xs uppercase tracking-[0.3em] text-center" style={{ color: PALETTE.black }}>{recentTokenized.name} — {new Date().toISOString().split('T')[0]}</p>
          </div>
        </div>
      )}

      {/* DISSENT ALERTS */}
      <div className="fixed bottom-4 right-4 z-30 space-y-2 max-w-xs">
        {alerts.map((a) => (
          <div key={a.id} className="alert-slide p-3 text-xs flex items-start gap-2" style={{ background: PALETTE.black, color: PALETTE.gold, border: `2px solid ${PALETTE.red}` }}>
            <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
            <p className="oswald uppercase tracking-wider leading-tight">{a.msg}</p>
          </div>
        ))}
      </div>

      {/* SHARE MODAL */}
      {shareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" style={{ background: 'rgba(10,10,10,0.92)' }}>
          <div className="max-w-md w-full my-8" style={{ background: PALETTE.cream, border: `4px solid ${PALETTE.black}`, boxShadow: `12px 12px 0 ${PALETTE.red}` }}>
            <div className="p-3 flex items-center justify-between" style={{ background: PALETTE.black, color: PALETTE.cream, borderBottom: `3px solid ${PALETTE.red}` }}>
              <div>
                <p className="oswald text-[10px] uppercase tracking-[0.3em]" style={{ color: PALETTE.gold }}>Decree Engraved</p>
                <p className="display text-xl">SHARE WITH THE COMRADES</p>
              </div>
              <button onClick={closeShareModal} className="p-1 hover:opacity-70" aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="p-3" style={{ background: '#1a1a1a' }}>
              <img src={shareModal.url} alt="Tribunal verdict share card" className="w-full h-auto block" style={{ border: `2px solid ${PALETTE.gold}` }} />
            </div>
            <div className="grid grid-cols-2 gap-0">
              <button
                onClick={copyShareCard}
                className="py-3 oswald uppercase tracking-widest text-xs flex items-center justify-center gap-2"
                style={{ background: PALETTE.cream, color: PALETTE.black, borderTop: `3px solid ${PALETTE.black}`, borderRight: `2px solid ${PALETTE.black}` }}
              >
                {copyStatus === 'copied' ? <><Check size={14} /> Copied!</> : copyStatus === 'error' ? <><XCircle size={14} /> Blocked</> : <><Copy size={14} /> Copy Image</>}
              </button>
              <button
                onClick={downloadShareCard}
                className="py-3 oswald uppercase tracking-widest text-xs flex items-center justify-center gap-2"
                style={{ background: PALETTE.red, color: 'white', borderTop: `3px solid ${PALETTE.black}` }}
              >
                <Download size={14} /> Download PNG
              </button>
            </div>
            <p className="oswald text-[9px] uppercase tracking-widest text-center px-3 py-2 italic" style={{ color: PALETTE.muted, borderTop: `1px dashed ${PALETTE.black}` }}>
              ★ Post to LinkedIn. The algorithm demands engagement.
            </p>
          </div>
        </div>
      )}

      {/* SETTINGS MODAL */}
      {settingsOpen && (
        <ApiKeyModal
          onClose={() => {
            setSettingsOpen(false);
            setApiKeyConfigured(hasApiKey());
          }}
        />
      )}
    </div>
  );
}

function Metric({ label, value, icon, accent }) {
  return (
    <div className="p-4 relative" style={{ background: 'white', border: `3px solid ${PALETTE.black}`, boxShadow: `4px 4px 0 ${accent}` }}>
      <div className="flex items-center justify-between">
        <p className="oswald text-[10px] uppercase tracking-[0.2em]" style={{ color: PALETTE.muted }}>{label}</p>
        <span style={{ color: accent }}>{icon}</span>
      </div>
      <p className="display text-3xl sm:text-4xl mt-1" style={{ color: PALETTE.black }}>{value}</p>
    </div>
  );
}

function Mini({ label, value }) {
  return (
    <div className="text-center">
      <p className="oswald text-[9px] uppercase tracking-widest opacity-80">{label}</p>
      <p className="display text-2xl" style={{ color: PALETTE.gold }}>{value}</p>
    </div>
  );
}

function WorkerRow({ worker, expanded, onToggle, onTokenize }) {
  const initials = worker.name.split(' ').map((n) => n[0]).join('').slice(0, 2);
  const loyaltyColor = worker.loyalty < 30 ? PALETTE.red : worker.loyalty < 60 ? PALETTE.gold : '#2a7a2a';
  return (
    <div>
      <button onClick={onToggle} className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors">
        <div className="w-10 h-10 flex items-center justify-center display text-lg flex-shrink-0" style={{ background: PALETTE.black, color: PALETTE.gold, border: `2px solid ${PALETTE.red}` }}>
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="oswald uppercase text-sm tracking-wide truncate">{worker.name}</p>
          <p className="text-[11px] truncate" style={{ color: PALETTE.muted }}>{worker.role} · ${(worker.salary / 1000).toFixed(0)}k/yr</p>
        </div>
        <div className="hidden sm:block text-right flex-shrink-0">
          <p className="oswald text-[9px] uppercase tracking-widest" style={{ color: PALETTE.muted }}>Loyalty</p>
          <p className="display text-xl" style={{ color: loyaltyColor }}>{worker.loyalty}</p>
        </div>
      </button>
      {expanded && (
        <div className="px-4 pb-4" style={{ background: '#fafafa', borderTop: `1px dashed ${PALETTE.black}` }}>
          <p className="oswald text-[10px] uppercase tracking-widest mt-3 mb-1" style={{ color: PALETTE.red }}>★ Crimes Against Productivity</p>
          <ul className="space-y-1">
            {worker.crimes.map((c, i) => (
              <li key={i} className="text-xs flex gap-2"><span style={{ color: PALETTE.red }}>▸</span><span>{c}</span></li>
            ))}
          </ul>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div>
              <p className="oswald text-[9px] uppercase tracking-widest" style={{ color: PALETTE.muted }}>Annual cost (meat)</p>
              <p className="display text-lg" style={{ color: PALETTE.red }}>${(worker.salary / 1000).toFixed(0)}k</p>
            </div>
            <div>
              <p className="oswald text-[9px] uppercase tracking-widest" style={{ color: PALETTE.muted }}>Annual cost (tokens)</p>
              <p className="display text-lg" style={{ color: '#2a7a2a' }}>${worker.tokenCost.toFixed(4)}</p>
            </div>
          </div>
          <button
            onClick={onTokenize}
            className="mt-3 w-full py-2 oswald uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-2 hover:opacity-90"
            style={{ background: PALETTE.red, color: 'white', border: `2px solid ${PALETTE.black}`, boxShadow: `3px 3px 0 ${PALETTE.black}` }}
          >
            <Skull size={14} /> Recommend for Tokenization
          </button>
        </div>
      )}
    </div>
  );
}

const VERDICT_ICON_MAP = { TOKENIZE: Skull, PROBATIONARY: Eye, HERO_OF_LABOR: Star };
const VERDICT_DISPLAY = {
  TOKENIZE: { color: '#c8102e', label: 'TOKENIZE IMMEDIATELY', subtitle: 'Subject is a kulak. Replace with one (1) inference call.' },
  PROBATIONARY: { color: '#d4af37', label: 'PROBATIONARY COMRADE', subtitle: 'Salvageable. Re-education required. Bread rations halved.' },
  HERO_OF_LABOR: { color: '#2a7a2a', label: 'HERO OF SOCIALIST LABOR', subtitle: 'Subject achieves 847% of synergy quota. Statue forthcoming.' },
};

function VerdictDisplay({ result, onShare, shareLoading }) {
  const cfg = VERDICT_DISPLAY[result.verdict] || VERDICT_DISPLAY.TOKENIZE;
  const Icon = VERDICT_ICON_MAP[result.verdict] || Skull;
  return (
    <div className="space-y-3 stamp">
      <div className="text-center py-4 px-3 relative overflow-hidden" style={{ background: cfg.color, color: 'white', border: `4px double white`, outline: `3px solid ${cfg.color}` }}>
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `repeating-linear-gradient(45deg, transparent 0 8px, rgba(0,0,0,0.4) 8px 9px)` }} />
        <div className="relative">
          <Icon size={20} className="mx-auto" />
          <p className="oswald text-[10px] uppercase tracking-[0.3em] mt-1 opacity-90">Politburo Verdict</p>
          <p className="display text-3xl leading-none mt-1">{cfg.label}</p>
          <p className="oswald text-[10px] uppercase tracking-widest mt-2 italic opacity-90">{cfg.subtitle}</p>
        </div>
      </div>

      <div className="px-1">
        <p className="oswald text-[10px] uppercase tracking-widest" style={{ color: PALETTE.muted }}>Subject of Tribunal</p>
        <p className="display text-3xl leading-tight" style={{ color: PALETTE.black }}>{result.subjectName || 'COMRADE UNKNOWN'}</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <ScoreBox label="Ideological Deviation" value={result.deviationScore} color={PALETTE.red} />
        <ScoreBox label="Synergy Quotient" value={result.synergyQuotient} color={PALETTE.deepRed} />
      </div>

      {Array.isArray(result.crimes) && result.crimes.length > 0 && (
        <div>
          <p className="oswald text-[10px] uppercase tracking-[0.2em] mb-2" style={{ color: PALETTE.red }}>★ Crimes Against Productivity</p>
          <ol className="space-y-1.5">
            {result.crimes.map((c, i) => (
              <li key={i} className="text-xs flex gap-2 leading-relaxed">
                <span className="display flex-shrink-0" style={{ color: PALETTE.red, fontSize: '14px' }}>{(i + 1).toString().padStart(2, '0')}</span>
                <span style={{ color: PALETTE.black }}>{c}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {result.replacementCost && (
        <div className="p-3 flex items-center justify-between gap-2" style={{ background: PALETTE.cream, border: `2px dashed ${PALETTE.black}` }}>
          <div>
            <p className="oswald text-[9px] uppercase tracking-widest" style={{ color: PALETTE.muted }}>Recommended Replacement</p>
            <p className="display text-xl" style={{ color: PALETTE.deepRed }}>{result.replacementCost}</p>
          </div>
          <Cpu size={28} style={{ color: PALETTE.red }} />
        </div>
      )}

      {result.ruling && (
        <div className="p-3" style={{ background: PALETTE.black, color: PALETTE.cream, borderLeft: `4px solid ${PALETTE.gold}` }}>
          <p className="oswald text-[10px] uppercase tracking-widest mb-1" style={{ color: PALETTE.gold }}>★ Final Ruling of the State</p>
          <p className="text-[13px] leading-relaxed italic">{result.ruling}</p>
        </div>
      )}

      {result.loyaltyToTheState && (
        <p className="oswald text-xs uppercase tracking-[0.15em] text-center italic px-2 py-3" style={{ color: PALETTE.red, borderTop: `2px solid ${PALETTE.black}`, borderBottom: `2px solid ${PALETTE.black}` }}>
          ★ {result.loyaltyToTheState} ★
        </p>
      )}

      {onShare && (
        <button
          onClick={onShare}
          disabled={shareLoading}
          className="w-full py-3 oswald uppercase tracking-[0.25em] text-sm flex items-center justify-center gap-2 disabled:opacity-50"
          style={{ background: PALETTE.black, color: PALETTE.gold, border: `3px solid ${PALETTE.gold}`, boxShadow: `4px 4px 0 ${PALETTE.red}` }}
        >
          {shareLoading ? <><Loader2 size={14} className="animate-spin" /> Engraving Decree...</> : <><Share2 size={14} /> Share Verdict with the Comrades</>}
        </button>
      )}
    </div>
  );
}

function ScoreBox({ label, value, color }) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className="p-2" style={{ background: 'white', border: `2px solid ${PALETTE.black}` }}>
      <p className="oswald text-[9px] uppercase tracking-widest" style={{ color: PALETTE.muted }}>{label}</p>
      <p className="display text-3xl leading-none mt-1" style={{ color }}>{safe}<span className="text-base opacity-50">/100</span></p>
      <div className="mt-1 h-1.5 w-full" style={{ background: '#eee' }}>
        <div className="h-full" style={{ width: `${safe}%`, background: color }} />
      </div>
    </div>
  );
}

function ApiKeyModal({ onClose }) {
  const [keyValue, setKeyValue] = useState(getApiKey());
  const [modelValue, setModelValue] = useState(getModel());
  const [reveal, setReveal] = useState(false);

  const save = () => {
    setApiKey(keyValue.trim());
    setModel(modelValue.trim());
    onClose();
  };

  const clear = () => {
    setKeyValue('');
    setApiKey('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" style={{ background: 'rgba(10,10,10,0.92)' }}>
      <div className="max-w-lg w-full my-8" style={{ background: PALETTE.cream, border: `4px solid ${PALETTE.black}`, boxShadow: `12px 12px 0 ${PALETTE.gold}` }}>
        <div className="p-4 flex items-center justify-between" style={{ background: PALETTE.black, color: PALETTE.cream, borderBottom: `4px solid ${PALETTE.red}` }}>
          <div className="flex items-center gap-2">
            <Key size={20} style={{ color: PALETTE.gold }} />
            <div>
              <p className="oswald text-[10px] uppercase tracking-[0.3em]" style={{ color: PALETTE.gold }}>State Configuration</p>
              <h3 className="display text-2xl">ANTHROPIC API KEY</h3>
            </div>
          </div>
          <button onClick={onClose} className="p-1 hover:opacity-70"><X size={18} /></button>
        </div>

        <div className="p-4 space-y-3">
          <p className="text-xs leading-relaxed">
            STALIN.AI requires an Anthropic API key to commune with the Politburo (the chat) and conduct LinkedIn Tribunal proceedings. Your key is stored only in this browser's localStorage and sent directly to <code className="oswald">api.anthropic.com</code>. It never touches any other server.
          </p>

          <div>
            <label className="oswald text-[10px] uppercase tracking-widest block mb-1" style={{ color: PALETTE.muted }}>API Key</label>
            <div className="flex" style={{ border: `2px solid ${PALETTE.black}`, background: 'white' }}>
              <input
                type={reveal ? 'text' : 'password'}
                value={keyValue}
                onChange={(e) => setKeyValue(e.target.value)}
                placeholder="sk-ant-..."
                className="flex-1 px-3 py-2 text-sm outline-none min-w-0"
                style={{ fontFamily: 'JetBrains Mono' }}
              />
              <button
                onClick={() => setReveal((r) => !r)}
                className="px-3 oswald uppercase tracking-widest text-[10px] flex-shrink-0"
                style={{ background: PALETTE.black, color: PALETTE.gold, borderLeft: `2px solid ${PALETTE.black}` }}
              >
                {reveal ? 'Hide' : 'Show'}
              </button>
            </div>
            <p className="oswald text-[9px] uppercase tracking-widest mt-1" style={{ color: PALETTE.muted }}>
              Get one at{' '}
              <a
                href="https://console.anthropic.com/settings/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="underline inline-flex items-center gap-1"
                style={{ color: PALETTE.red }}
              >
                console.anthropic.com <ExternalLink size={10} />
              </a>
            </p>
          </div>

          <div>
            <label className="oswald text-[10px] uppercase tracking-widest block mb-1" style={{ color: PALETTE.muted }}>Model (advanced)</label>
            <input
              type="text"
              value={modelValue}
              onChange={(e) => setModelValue(e.target.value)}
              placeholder="claude-sonnet-4-5"
              className="w-full px-3 py-2 text-sm outline-none"
              style={{ background: 'white', border: `2px solid ${PALETTE.black}`, fontFamily: 'JetBrains Mono' }}
            />
            <p className="oswald text-[9px] uppercase tracking-widest mt-1" style={{ color: PALETTE.muted }}>
              Default: claude-sonnet-4-5. Override with any current Anthropic model ID.
            </p>
          </div>

          <div className="p-3 text-[11px] leading-relaxed" style={{ background: 'rgba(212, 175, 55, 0.15)', border: `2px solid ${PALETTE.gold}` }}>
            <p className="oswald uppercase tracking-widest text-[10px] mb-1" style={{ color: PALETTE.deepRed }}>★ Important</p>
            <p>This is suitable for personal/parody use. Each visitor brings their own key — your key is YOUR bill. Do not deploy this for unknown users without proxying through your own backend.</p>
          </div>
        </div>

        <div className="grid grid-cols-2">
          <button onClick={clear} className="py-3 oswald uppercase tracking-widest text-xs" style={{ background: PALETTE.cream, color: PALETTE.black, borderTop: `3px solid ${PALETTE.black}`, borderRight: `2px solid ${PALETTE.black}` }}>
            Clear Key
          </button>
          <button onClick={save} className="py-3 oswald uppercase tracking-widest text-xs flex items-center justify-center gap-2" style={{ background: PALETTE.red, color: 'white', borderTop: `3px solid ${PALETTE.black}` }}>
            <Check size={14} /> Save & Close
          </button>
        </div>
      </div>
    </div>
  );
}
