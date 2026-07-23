import React from 'react';
import { motion } from 'framer-motion';
import { Bot, User } from 'lucide-react';

/** Renders **bold** markdown and line breaks. */
function FormattedText({ text }) {
  return (
    <>
      {text.split('\n').map((line, i, arr) => {
        const parts = line.split(/\*\*(.*?)\*\*/g);
        return (
          <span key={i}>
            {parts.map((p, j) =>
              j % 2 === 1 ? <strong key={j} className="font-semibold">{p}</strong> : p
            )}
            {i < arr.length - 1 && <br />}
          </span>
        );
      })}
    </>
  );
}

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'items-end'}`}
    >
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm
        ${isUser ? 'bg-brand-secondary' : 'bg-brand-primary'}`}>
        {isUser ? <User size={15} className="text-white" /> : <Bot size={15} className="text-white" />}
      </div>

      {/* Bubble */}
      <div className={`max-w-[76%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm
        ${isUser
          ? 'bg-[#FFF0E5] text-[#111827] rounded-tr-sm'
          : 'bg-white border border-brand-accent/40 text-brand-dark rounded-bl-sm'
        }`}
      >
        <FormattedText text={message.text} />
        <div className={`text-[10px] mt-1.5 ${isUser ? 'text-[#111827]/50 text-right' : 'text-brand-dark/40'}`}>
          {message.time}
        </div>
      </div>
    </motion.div>
  );
}
