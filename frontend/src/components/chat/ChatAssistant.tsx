'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, MessageSquare, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { sendChatMessage } from '@/lib/api';
import type { Issue, ChatMessage } from '@/types';
import { cn } from '@/lib/utils';

interface ChatAssistantProps {
  issue?: Issue;
  scanId?: string;
  onClose?: () => void;
}

export function ChatAssistant({ issue, scanId, onClose }: ChatAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (issue) {
      return [{
        role: 'assistant',
        content: `Hi! I'm here to help with the **WCAG ${issue.wcagCriterion} - ${issue.wcagName}** violation.\n\n${issue.description}\n\nWhat would you like to know about this issue?`,
      }];
    }
    return [{ role: 'assistant', content: 'Hi! Ask me anything about WCAG accessibility, this scan, or how to fix specific issues.' }];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = { role: 'user', content: text };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput('');
    setLoading(true);

    try {
      const response = await sendChatMessage(text, messages, issue?.id, scanId);
      setMessages([...history, { role: 'assistant', content: response }]);
    } catch {
      setMessages([...history, { role: 'assistant', content: 'I encountered an error. Please try again.' }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const renderMessage = (content: string) => {
    return content.split('\n').map((line, i) => (
      <span key={i}>
        {line.replace(/\*\*(.*?)\*\*/g, '$1')}
        {i < content.split('\n').length - 1 && <br />}
      </span>
    ));
  };

  return (
    <section
      className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden"
      aria-label="AI Chat Assistant"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-primary-50 dark:bg-primary-950">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
            <Bot className="w-4 h-4 text-primary-600 dark:text-primary-400" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">AI Assistant</p>
            {issue && <p className="text-xs text-primary-600 dark:text-primary-400">WCAG {issue.wcagCriterion}</p>}
          </div>
        </div>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close chat">
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3" role="log" aria-live="polite" aria-label="Chat messages">
        {messages.map((msg, i) => (
          <div key={i} className={cn('flex gap-2 max-w-full', msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
            <div className={cn(
              'w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5',
              msg.role === 'user' ? 'bg-primary-100 dark:bg-primary-900' : 'bg-slate-100 dark:bg-slate-800'
            )} aria-hidden="true">
              {msg.role === 'user'
                ? <User className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" />
                : <Bot className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />}
            </div>
            <div className={cn(
              'max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed',
              msg.role === 'user'
                ? 'bg-primary-600 text-white ml-auto'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
            )}>
              {renderMessage(msg.content)}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-2">
            <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0" aria-hidden="true">
              <Bot className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
            </div>
            <div className="bg-slate-100 dark:bg-slate-800 rounded-xl px-3 py-2">
              <Loader2 className="w-4 h-4 animate-spin text-slate-500" aria-label="Generating response" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-slate-700">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about this issue..."
            rows={1}
            className="input-field flex-1 resize-none min-h-[38px] max-h-32"
            aria-label="Type your message"
            disabled={loading}
          />
          <Button
            variant="primary"
            size="sm"
            onClick={handleSend}
            disabled={!input.trim() || loading}
            aria-label="Send message"
            className="h-9 w-9 p-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>
        <p className="text-xs text-slate-400 dark:text-slate-600 mt-1">Enter to send · Shift+Enter for new line</p>
      </div>
    </section>
  );
}
