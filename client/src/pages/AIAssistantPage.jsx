import React, { useState, useRef, useEffect } from 'react';
import api from '../services/api';
import Layout from '../components/common/Layout';
import { useAuth } from '../context/AuthContext';
import { Bot, Send, User, HelpCircle } from 'lucide-react';

export default function AIAssistantPage() {
  const { isHR } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: isHR
        ? 'Hello HR Manager! I am your Dayflow AI Assistant powered by real-time workforce data. Ask me about employee attention risks, pending leaves, late arrivals, or anomaly summaries.'
        : 'Hello! I am your Dayflow Assistant. You can ask me about your leave status, attendance history, or alerts.'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (textToSend) => {
    const queryText = textToSend || inputMessage;
    if (!queryText.trim() || loading) return;

    const userMsg = { id: Date.now(), sender: 'user', text: queryText.trim() };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');
    setLoading(true);

    try {
      const res = await api.ai.chat(queryText.trim());
      if (res.success) {
        const aiMsg = {
          id: Date.now() + 1,
          sender: 'ai',
          text: res.data.answer,
          intent: res.data.intent
        };
        setMessages((prev) => [...prev, aiMsg]);
      }
    } catch (err) {
      const errorMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: `Error: ${err.message || 'Failed to query AI Assistant.'}`,
        isError: true
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const hrPrompts = [
    'Who needs attention today?',
    'How many pending leaves are there?',
    'Who has frequent late arrivals?',
    'What attendance concerns exist?'
  ];

  const employeePrompts = [
    'What is my attendance?',
    'What are my leave requests?',
    'Do I have any attendance alerts?',
    'Why was I flagged?'
  ];

  const suggestedPrompts = isHR ? hrPrompts : employeePrompts;

  return (
    <Layout>
      <div className="space-y-4 max-w-4xl mx-auto flex flex-col h-[calc(100vh-140px)]">
        {/* Header */}
        <div className="pb-3 border-b border-[#DCE5E1] flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-xl font-bold text-[#17211F] tracking-tight flex items-center gap-2">
              <Bot className="w-5 h-5 text-[#0F5C4D]" /> AI HR Assistant
            </h1>
            <p className="text-xs text-[#66736F] mt-0.5">Ask questions about workforce operations and personal records</p>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#EAF5F2] text-[#0F5C4D] border border-[#DCE5E1] flex items-center gap-1">
            Live DB Connected
          </span>
        </div>

        {/* Suggested Prompt Chips */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="text-[11px] font-semibold text-[#66736F] flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" /> Quick prompts:
          </span>
          {suggestedPrompts.map((p) => (
            <button
              key={p}
              onClick={() => handleSendMessage(p)}
              disabled={loading}
              className="px-3 py-1 rounded-full bg-white border border-[#DCE5E1] text-[#17211F] hover:bg-[#EAF5F2] hover:border-[#DCE5E1] hover:text-[#0F5C4D] text-xs font-medium transition-all shadow-xs"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Chat Stream Viewport */}
        <div className="flex-1 bg-white border border-[#DCE5E1] rounded-xl p-5 overflow-y-auto space-y-4 shadow-xs">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 ${msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                  msg.sender === 'user'
                    ? 'bg-[#0F5C4D] text-white'
                    : 'bg-[#F6F8F7] text-[#0F5C4D] border border-[#DCE5E1]'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[80%] p-4 rounded-xl text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#0F5C4D] text-white rounded-tr-none'
                    : msg.isError
                    ? 'bg-rose-50 border border-rose-200 text-rose-700 rounded-tl-none'
                    : 'bg-[#F6F8F7] border border-[#DCE5E1] text-[#17211F] rounded-tl-none font-sans'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-[#F6F8F7] border border-[#DCE5E1] flex items-center justify-center text-[#0F5C4D] shrink-0">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-[#F6F8F7] border border-[#DCE5E1] px-4 py-3 rounded-xl text-xs text-[#66736F] font-medium">
                Querying database & analyzing operational records...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center space-x-2 shrink-0"
        >
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Ask about attendance, leaves, employees, or anomalies..."
            className="flex-1 px-4 py-3 bg-white border border-[#DCE5E1] rounded-xl text-xs text-[#17211F] placeholder-[#66736F] focus:outline-none focus:border-[#0F5C4D] focus:ring-1 focus:ring-[#0F5C4D] shadow-xs"
          />
          <button
            type="submit"
            disabled={loading || !inputMessage.trim()}
            className="px-5 py-3 rounded-xl bg-[#0F5C4D] hover:bg-[#0A4338] text-white text-xs font-bold shadow-xs transition-all disabled:opacity-50 flex items-center space-x-2"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </Layout>
  );
}
