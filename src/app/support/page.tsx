"use client";

import React, { useState } from "react";
import Link from "next/link";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import BottomNavWrapper from "@/components/BottomNavWrapper";
import { Button } from "@/components/ui/button";
import { csrfHeaders } from "@/lib/csrf";
import { CHEF4Store, SupportTicketMessage } from "@/lib/CHEF4-store";
import { 
  Sparkles, 
  Send, 
  User, 
  Headphones, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight,
  Clock,
  HelpCircle
} from "lucide-react";

export default function SupportCenterPage() {
  const activeOrder = CHEF4Store.orders[0];
  const [messages, setMessages] = useState<SupportTicketMessage[]>([
    {
      id: "m-1",
      sender: "ai_assistant",
      text: `Hello! I'm your CHEF4 Concierge AI. I can assist with active order ${activeOrder?.orderNumber} (${activeOrder?.merchantName}), courier delivery status, payment receipts, or route you to a human operations specialist. How can I help you today?`,
      timestamp: "Just now",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: SupportTicketMessage = {
      id: "usr-" + Date.now(),
      sender: "customer",
      text: inputText,
      timestamp: "Just now",
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/ai/support", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...csrfHeaders() },
        body: JSON.stringify({ message: userMsg.text }),
      });
      const data = await res.json();
      const aiMsg: SupportTicketMessage = {
        id: "ai-" + Date.now(),
        sender: "ai_assistant",
        text: data?.reply || "Thank you. A human agent will follow up shortly.",
        timestamp: "Just now",
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      setMessages((prev) => [...prev, {
        id: "ai-" + Date.now(),
        sender: "ai_assistant",
        text: "Thank you. A human agent will follow up shortly.",
        timestamp: "Just now",
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col font-sans">
      <Nav cartCount={0} />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-10 w-full">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 bg-[#F1E9DF] text-[#293D32] px-3 py-1 rounded-full text-xs font-semibold mb-2">
            <Headphones className="w-3.5 h-3.5 text-[#E86F45]" />
            <span>24/7 Verified Customer Resolution &amp; Concierge</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#292725] tracking-tight">
            CHEF4 Support Assistant
          </h1>
          <p className="text-xs sm:text-sm text-[#77736D] mt-1">
            Real-time order assistance backed by live operations verification
          </p>
        </div>

        {/* Chat Console */}
        <div className="bg-white rounded-3xl border border-[#E8E0D5] shadow-xs flex flex-col h-[520px] overflow-hidden">
          {/* Active Order Pill Bar */}
          <div className="bg-[#FFF9F0] border-b border-[#E8E0D5] px-6 py-3 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[#77736D]">Linked Order:</span>
              <strong className="text-[#292725]">{activeOrder.orderNumber} ({activeOrder.merchantName})</strong>
            </div>
            <Link href={`/track/${activeOrder.orderNumber}`}>
              <span className="text-xs font-semibold text-[#E86F45] hover:underline">
                View Tracker
              </span>
            </Link>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {messages.map((m) => {
              const isAi = m.sender === "ai_assistant";
              return (
                <div
                  key={m.id}
                  className={`flex items-start gap-3 ${isAi ? "justify-start" : "justify-end"}`}
                >
                  {isAi && (
                    <div className="w-8 h-8 rounded-full bg-[#293D32] text-white flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4 text-[#E86F45]" />
                    </div>
                  )}

                  <div
                    className={`max-w-md p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      isAi
                        ? "bg-[#FFF9F0] border border-[#E8E0D5] text-[#292725]"
                        : "bg-[#293D32] text-white"
                    }`}
                  >
                    <div>{m.text}</div>
                    <div
                      className={`text-[10px] mt-1.5 text-right ${
                        isAi ? "text-[#77736D]" : "text-white/60"
                      }`}
                    >
                      {m.timestamp}
                    </div>
                  </div>

                  {!isAi && (
                    <div className="w-8 h-8 rounded-full bg-[#F1E9DF] text-[#292725] font-bold text-xs flex items-center justify-center shrink-0">
                      TB
                    </div>
                  )}
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-[#77736D] italic">
                <span className="w-4 h-4 border-2 border-[#E86F45] border-t-transparent rounded-full animate-spin" />
                <span>CHEF4 Concierge is checking live telemetry...</span>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSendMessage}
            className="p-4 border-t border-[#E8E0D5] bg-[#FFF9F0]/50 flex items-center gap-3"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask about your delivery ETA, PIN, or report a missing item..."
              className="flex-1 bg-white border border-[#E8E0D5] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#292725] outline-none focus:border-[#E86F45]"
            />
            <Button variant="coral" size="default" className="rounded-xl px-5">
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </main>

      <Footer />

      <BottomNavWrapper />
    </div>
  );
}
