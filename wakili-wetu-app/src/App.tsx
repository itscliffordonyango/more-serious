import React, { useState } from 'react';
import { 
  Scale, 
  Users, 
  FileText, 
  Search, 
  LayoutDashboard, 
  BookOpen, 
  MessageSquare, 
  User, 
  ChevronRight, 
  Gavel, 
  ShieldCheck,
  TrendingUp,
  AlertCircle,
  Menu,
  X,
  Send,
  Loader2,
  History,
  Download,
  Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import Markdown from 'react-markdown';
import { UserRole, ChatMessage, LegalCase } from './types';
import { analyzeLegalQuery } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [role, setRole] = useState<UserRole>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [currentQuery, setCurrentQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Mock data for the dashboard
  const recentCases: LegalCase[] = [
    {
      id: '1',
      title: 'Republic v Director of Public Prosecutions & another',
      citation: '[2023] KEHC 123 (KLR)',
      date: '2023-11-15',
      court: 'High Court of Kenya',
      summary: 'A landmark ruling on the independence of the DPP in criminal proceedings.',
      keyPoints: ['Independence of DPP', 'Constitutional Mandate', 'Judicial Review'],
      tags: ['Criminal Law', 'Constitutional']
    },
    {
      id: '2',
      title: 'Law Society of Kenya v Attorney General',
      citation: '[2024] KESC 45 (KLR)',
      date: '2024-01-20',
      court: 'Supreme Court of Kenya',
      summary: 'Interpretation of Article 10 on national values and principles of governance.',
      keyPoints: ['Public Participation', 'Transparency', 'Rule of Law'],
      tags: ['Public Law', 'Governance']
    }
  ];

  const handleRoleSelect = (selectedRole: UserRole) => {
    setRole(selectedRole);
  };

  const handleSendMessage = async () => {
    if (!currentQuery.trim()) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content: currentQuery,
      timestamp: new Date()
    };

    setChatHistory(prev => [...prev, userMsg]);
    setCurrentQuery('');
    setIsAnalyzing(true);

    try {
      const response = await analyzeLegalQuery(currentQuery, chatHistory);
      const modelMsg: ChatMessage = {
        role: 'model',
        content: response,
        timestamp: new Date()
      };
      setChatHistory(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!role) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-12">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex items-center justify-center w-20 h-20 bg-blue-900 text-white rounded-2xl mb-6 shadow-xl"
            >
              <Scale size={40} />
            </motion.div>
            <h1 className="text-4xl font-serif font-bold text-slate-900 mb-4">Wakili Wetu App</h1>
            <p className="text-slate-600 text-lg max-w-xl mx-auto">
              Your AI-powered gateway to Kenyan law, justice, and policy analysis.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { id: 'lawyer', title: 'Lawyer', icon: Gavel, desc: 'Advanced research, case citations, and document analysis.' },
              { id: 'policy_maker', title: 'Policy Maker', icon: ShieldCheck, desc: 'Impact assessment, legislative tracking, and public interest.' },
              { id: 'citizen', title: 'Citizen', icon: Users, desc: 'Know your rights, simplified legal advice, and public policies.' }
            ].map((item, idx) => (
              <motion.button
                key={item.id}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => handleRoleSelect(item.id as UserRole)}
                className="legal-card p-8 text-left group hover:border-blue-900"
              >
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-50 transition-colors">
                  <item.icon className="text-slate-600 group-hover:text-blue-900" size={24} />
                </div>
                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
                <div className="mt-6 flex items-center text-blue-900 font-medium text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  Get Started <ChevronRight size={16} className="ml-1" />
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-white border-r border-slate-200 flex flex-col sticky top-0 h-screen z-30"
      >
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && (
            <div className="flex items-center gap-2 text-blue-900 font-serif font-bold text-xl">
              <Scale size={24} />
              <span>Wakili Wetu</span>
            </div>
          )}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-500"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'research', label: 'AI Research Lab', icon: Search },
            { id: 'cases', label: 'Case Library', icon: BookOpen },
            { id: 'policies', label: 'Policy Analyzer', icon: TrendingUp },
            { id: 'history', label: 'My Activity', icon: History }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                activeTab === item.id 
                  ? "bg-blue-900 text-white shadow-lg shadow-blue-900/20" 
                  : "text-slate-600 hover:bg-slate-100"
              )}
            >
              <item.icon size={20} />
              {isSidebarOpen && <span className="font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-slate-100 rounded-xl transition-all">
            <User size={20} />
            {isSidebarOpen && (
              <div className="text-left">
                <p className="text-sm font-bold">Ian Karanja</p>
                <p className="text-xs text-slate-400 capitalize">{role.replace('_', ' ')}</p>
              </div>
            )}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-20">
          <h2 className="text-lg font-bold text-slate-800 capitalize">
            {activeTab.replace('_', ' ')}
          </h2>
          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search laws, cases..." 
                className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm w-64 focus:ring-2 focus:ring-blue-900/20 transition-all"
              />
            </div>
            <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full relative">
              <AlertCircle size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        <div className="p-8 flex-1 overflow-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="legal-card p-6 bg-blue-900 text-white">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-white/10 rounded-lg">
                        <FileText size={24} />
                      </div>
                      <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded-full">Active</span>
                    </div>
                    <h4 className="text-2xl font-bold mb-1">12</h4>
                    <p className="text-blue-100 text-sm">Ongoing Research Tasks</p>
                  </div>
                  <div className="legal-card p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-slate-100 rounded-lg">
                        <Gavel size={24} className="text-slate-600" />
                      </div>
                    </div>
                    <h4 className="text-2xl font-bold mb-1">458</h4>
                    <p className="text-slate-500 text-sm">New Rulings This Month</p>
                  </div>
                  <div className="legal-card p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-slate-100 rounded-lg">
                        <TrendingUp size={24} className="text-slate-600" />
                      </div>
                    </div>
                    <h4 className="text-2xl font-bold mb-1">24</h4>
                    <p className="text-slate-500 text-sm">Policy Updates Tracked</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <section>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-serif font-bold">Recent Landmark Rulings</h3>
                      <button className="text-blue-900 text-sm font-medium hover:underline">View All</button>
                    </div>
                    <div className="space-y-4">
                      {recentCases.map(c => (
                        <div key={c.id} className="legal-card p-5 group cursor-pointer">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h4 className="font-bold text-slate-800 group-hover:text-blue-900 transition-colors">{c.title}</h4>
                              <p className="text-xs font-mono text-slate-400 mt-1">{c.citation}</p>
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 px-2 py-1 rounded text-slate-500">
                              {c.court}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 line-clamp-2 mb-4">
                            {c.summary}
                          </p>
                          <div className="flex gap-2">
                            {c.tags.map(tag => (
                              <span key={tag} className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-serif font-bold">Policy Impact Feed</h3>
                      <button className="text-blue-900 text-sm font-medium hover:underline">Analyze New</button>
                    </div>
                    <div className="legal-card p-0">
                      {[
                        { title: 'Finance Act 2024 Amendments', status: 'High Impact', date: '2 days ago', color: 'bg-red-500' },
                        { title: 'Digital Health Act Implementation', status: 'Medium Impact', date: '5 days ago', color: 'bg-amber-500' },
                        { title: 'New Land Registration Rules', status: 'Low Impact', date: '1 week ago', color: 'bg-emerald-500' }
                      ].map((p, idx) => (
                        <div key={idx} className={cn(
                          "p-5 flex items-center justify-between hover:bg-slate-50 transition-colors",
                          idx !== 2 && "border-b border-slate-100"
                        )}>
                          <div>
                            <h4 className="text-sm font-bold text-slate-800">{p.title}</h4>
                            <p className="text-xs text-slate-400 mt-1">{p.date}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={cn("px-2 py-1 rounded text-[10px] font-bold text-white", p.color)}>
                              {p.status}
                            </span>
                            <ChevronRight size={18} className="text-slate-300" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </motion.div>
            )}

            {activeTab === 'research' && (
              <motion.div 
                key="research"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="h-[calc(100vh-12rem)] flex flex-col"
              >
                <div className="flex-1 overflow-auto space-y-6 pb-8">
                  {chatHistory.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto">
                      <div className="w-16 h-16 bg-blue-50 text-blue-900 rounded-2xl flex items-center justify-center mb-6">
                        <Search size={32} />
                      </div>
                      <h3 className="text-2xl font-serif font-bold mb-3">Legal Research Lab</h3>
                      <p className="text-slate-500">
                        Ask about specific cases, constitutional articles, or legal precedents. 
                        Wakili AI will provide summaries, insights, and citations.
                      </p>
                      <div className="grid grid-cols-2 gap-3 mt-8 w-full">
                        {[
                          "Summarize Republic v DPP [2023]",
                          "Explain Article 43 rights",
                          "Recent land dispute rulings",
                          "Impact of Finance Act on SMEs"
                        ].map(q => (
                          <button 
                            key={q}
                            onClick={() => setCurrentQuery(q)}
                            className="text-xs p-3 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition-colors text-left"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    chatHistory.map((msg, idx) => (
                      <div key={idx} className={cn(
                        "flex gap-4 max-w-4xl",
                        msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                      )}>
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                          msg.role === 'user' ? "bg-slate-200 text-slate-600" : "bg-blue-900 text-white"
                        )}>
                          {msg.role === 'user' ? <User size={20} /> : <Scale size={20} />}
                        </div>
                        <div className={cn(
                          "p-5 rounded-2xl shadow-sm max-w-[85%]",
                          msg.role === 'user' ? "bg-white border border-slate-200" : "bg-white border border-blue-100"
                        )}>
                          <div className="prose prose-slate prose-sm max-w-none">
                            <Markdown>{msg.content}</Markdown>
                          </div>
                          <div className="mt-4 flex items-center justify-between text-[10px] text-slate-400 font-medium">
                            <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            {msg.role === 'model' && (
                              <div className="flex gap-3">
                                <button className="hover:text-blue-900 flex items-center gap-1">
                                  <Download size={12} /> Save
                                </button>
                                <button className="hover:text-blue-900 flex items-center gap-1">
                                  <Share2 size={12} /> Share
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  {isAnalyzing && (
                    <div className="flex gap-4 max-w-4xl">
                      <div className="w-10 h-10 bg-blue-900 text-white rounded-xl flex items-center justify-center animate-pulse">
                        <Scale size={20} />
                      </div>
                      <div className="p-5 bg-white border border-blue-100 rounded-2xl shadow-sm flex items-center gap-3">
                        <Loader2 className="animate-spin text-blue-900" size={18} />
                        <span className="text-sm font-medium text-slate-600">Wakili AI is researching...</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-6 border-t border-slate-200">
                  <div className="relative">
                    <textarea
                      value={currentQuery}
                      onChange={(e) => setCurrentQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      placeholder="Ask Wakili AI anything about Kenyan law..."
                      className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 pr-16 focus:ring-4 focus:ring-blue-900/5 focus:border-blue-900 transition-all resize-none min-h-[60px] max-h-32"
                      rows={1}
                    />
                    <button 
                      onClick={handleSendMessage}
                      disabled={!currentQuery.trim() || isAnalyzing}
                      className="absolute right-3 bottom-3 p-3 bg-blue-900 text-white rounded-xl hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-900/20"
                    >
                      <Send size={20} />
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-3 text-center">
                    Wakili AI can make mistakes. Always verify with official legal documents.
                  </p>
                </div>
              </motion.div>
            )}

            {activeTab === 'cases' && (
              <motion.div 
                key="cases"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                  <div>
                    <h3 className="text-2xl font-serif font-bold">Case Library</h3>
                    <p className="text-slate-500">Browse through historical rulings and legislative documents.</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-2">
                      <Download size={16} /> Export List
                    </button>
                    <button className="px-4 py-2 bg-blue-900 text-white rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors flex items-center gap-2">
                      <FileText size={16} /> Add New Case
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                  {['All Courts', 'Constitutional', 'Criminal', 'Civil'].map(filter => (
                    <button key={filter} className="p-3 bg-white border border-slate-200 rounded-xl text-sm font-medium hover:border-blue-900 transition-all text-center">
                      {filter}
                    </button>
                  ))}
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Case Title</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Citation</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Court</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        { title: 'Republic v DPP', citation: '[2023] KEHC 123', court: 'High Court', date: 'Nov 15, 2023', status: 'Final' },
                        { title: 'LSK v Attorney General', citation: '[2024] KESC 45', court: 'Supreme Court', date: 'Jan 20, 2024', status: 'Final' },
                        { title: 'Omtatah v National Assembly', citation: '[2023] KEHC 88', court: 'High Court', date: 'Aug 05, 2023', status: 'Ongoing' },
                        { title: 'Kenyatta v ICC', citation: 'ICC-01/09-02/11', court: 'ICC', date: 'Dec 05, 2014', status: 'Terminated' }
                      ].map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors cursor-pointer group">
                          <td className="px-6 py-4">
                            <span className="text-sm font-bold text-slate-700 group-hover:text-blue-900">{row.title}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-xs font-mono text-slate-400">{row.citation}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-xs font-medium text-slate-600">{row.court}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-xs text-slate-500">{row.date}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                              row.status === 'Final' ? "bg-emerald-50 text-emerald-600" : 
                              row.status === 'Ongoing' ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-500"
                            )}>
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
            {activeTab === 'policies' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="max-w-3xl mx-auto text-center mb-12">
                  <h3 className="text-3xl font-serif font-bold mb-4">Policy Impact Analyzer</h3>
                  <p className="text-slate-500">
                    Upload a policy document or select a recent legislation to see how it affects different stakeholders in Kenya.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="legal-card p-8 border-dashed border-2 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors">
                    <div className="w-16 h-16 bg-blue-50 text-blue-900 rounded-full flex items-center justify-center mb-6">
                      <Download size={32} />
                    </div>
                    <h4 className="text-lg font-bold mb-2">Upload Policy Document</h4>
                    <p className="text-sm text-slate-400 mb-6">PDF, DOCX or TXT (Max 10MB)</p>
                    <button className="px-6 py-2 bg-blue-900 text-white rounded-full font-medium hover:bg-blue-800 transition-colors">
                      Select File
                    </button>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-bold text-slate-800 flex items-center gap-2">
                      <History size={18} className="text-slate-400" />
                      Recent Legislations
                    </h4>
                    {[
                      'Finance Bill 2024',
                      'Digital Health Act',
                      'Social Health Insurance Fund (SHIF)',
                      'Privatization Act 2023'
                    ].map(item => (
                      <button key={item} className="w-full legal-card p-4 text-left flex items-center justify-between hover:border-blue-900 group">
                        <span className="font-medium text-slate-700 group-hover:text-blue-900">{item}</span>
                        <ChevronRight size={18} className="text-slate-300 group-hover:text-blue-900" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="legal-card p-8 bg-white">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                      <TrendingUp size={24} />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold">Analysis Preview: Finance Bill 2024</h4>
                      <p className="text-sm text-slate-500">Generated by Wakili AI Policy Engine</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-100">
                        <h5 className="font-bold text-emerald-900 mb-3 flex items-center gap-2">
                          <ShieldCheck size={18} /> Positive Impacts
                        </h5>
                        <ul className="space-y-2 text-sm text-emerald-800">
                          <li className="flex gap-2">• Increased revenue for infrastructure projects</li>
                          <li className="flex gap-2">• Incentives for local manufacturing</li>
                          <li className="flex gap-2">• Simplified tax compliance for micro-enterprises</li>
                        </ul>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <div className="p-5 bg-red-50 rounded-2xl border border-red-100">
                        <h5 className="font-bold text-red-900 mb-3 flex items-center gap-2">
                          <AlertCircle size={18} /> Negative Impacts
                        </h5>
                        <ul className="space-y-2 text-sm text-red-800">
                          <li className="flex gap-2">• Increased cost of living for low-income earners</li>
                          <li className="flex gap-2">• Higher operational costs for digital businesses</li>
                          <li className="flex gap-2">• Potential reduction in disposable income</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
