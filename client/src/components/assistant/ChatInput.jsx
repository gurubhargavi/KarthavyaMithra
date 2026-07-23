import React, { useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

export default function ChatInput({
  value,
  onChange,
  onSend,
  disabled,
  placeholder = "Ask me anything..."
}) {
  const ref = useRef(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();

      if (!disabled && value.trim()) {
        onSend();
      }
    }
  };

  const autoResize = (e) => {
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
  };

  return (
    <div className="flex items-end gap-3 p-4 bg-white border-t border-gray-200">

      <textarea
        ref={ref}
        value={value}
        disabled={disabled}
        rows={1}
        placeholder={placeholder}
        onChange={(e) => {
          onChange(e.target.value);
          autoResize(e);
        }}
        onKeyDown={handleKey}
        className="
          ai-assistant-textarea
          flex-1
          resize-none
          rounded-2xl
          border
          border-gray-300
          bg-white
          px-4
          py-3
          text-sm
          leading-6
          text-gray-900
          placeholder:text-gray-400
          outline-none
          transition-all
          focus:border-[#C96A28]
          focus:ring-2
          focus:ring-[#C96A28]/20
          disabled:opacity-50
          disabled:cursor-not-allowed
        "
        style={{
          minHeight: "46px",
          maxHeight: "120px",
          overflowY: "auto",
          color: "#111827",
          backgroundColor: "#FFFFFF",
          WebkitTextFillColor: "#111827",
          WebkitTextStroke: "0px transparent",
          caretColor: "#C96A28"
        }}
      />

      <button
        onClick={onSend}
        disabled={disabled || !value.trim()}
        aria-label="Send Message"
        className="
          w-11
          h-11
          rounded-2xl
          bg-[#C96A28]
          text-white
          flex
          items-center
          justify-center
          shadow-md
          transition-all
          hover:bg-[#B65A1D]
          hover:scale-105
          active:scale-95
          disabled:opacity-40
          disabled:cursor-not-allowed
          flex-shrink-0
        "
      >
        <Send size={18} strokeWidth={2.5} />
      </button>

    </div>
  );
}
