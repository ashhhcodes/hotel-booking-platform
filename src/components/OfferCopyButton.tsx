"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function OfferCopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#E5DFD5] bg-[#FAF8F5] hover:border-[#B08D57] text-xs font-mono uppercase tracking-[0.12em] text-[#1C1B19] rounded-sm transition-colors cursor-pointer"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-[#1B3022]" />
          <span className="text-[#1B3022]">Copied</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5 text-[#B08D57]" />
          <span>Copy Code</span>
        </>
      )}
    </button>
  );
}
