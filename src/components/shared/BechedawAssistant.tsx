
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bot,
  X,
  Send,
  Sparkles,
  MessageCircle,
  Loader2,
  ShoppingBag,
} from "lucide-react";

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  condition: string;
  location: string;
  description: string;
  image: string;
}

interface AssistantResponse {
  success: boolean;
  message?: string;
  data?: {
    reply: string;
    products: Product[];
  };
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const WELCOME_MESSAGE =
  "Hello! 👋 Welcome to Bechedaw. I'm your AI shopping assistant. Ask me about products, buying, selling or marketplace help!";

const suggestions = [
  "Show me available products",
  "How can I sell on Bechedaw?",
  "কীভাবে product কিনব?",
];

export default function BechedawAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "model",
      text: WELCOME_MESSAGE,
    },
  ]);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastFailedMessage, setLastFailedMessage] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading, products, error]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const sendMessage = async (text?: string) => {
    const userMessage = (text ?? message).trim();

    if (!userMessage || loading) return;

    // Exclude the initial welcome message from Gemini history.
    const previousMessages = messages
      .slice(1)
      .slice(-8);

    setMessages((current) => [
      ...current,
      {
        role: "user",
        text: userMessage,
      },
    ]);

    setMessage("");
    setError("");
    setProducts([]);
    setLoading(true);
    setLastFailedMessage("");

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 50000);

    try {
      const response = await fetch(
        `${API_URL}/api/assistant/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          signal: controller.signal,
          body: JSON.stringify({
            message: userMessage,
            history: previousMessages,
          }),
        },
      );

      const responseText = await response.text();

      let result: AssistantResponse;

      try {
        result = JSON.parse(responseText) as AssistantResponse;
      } catch {
        throw new Error(
          "Server returned an invalid response. Please try again later.",
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            `Assistant request failed (${response.status}). Please try again.`,
        );
      }

      if (!result.data?.reply) {
        throw new Error(
          "The AI assistant returned an empty response. Please try again.",
        );
      }

      setMessages((current) => [
        ...current,
        {
          role: "model",
          text: result.data!.reply,
        },
      ]);

      setProducts(result.data.products || []);
      setLastFailedMessage("");
    } catch (err) {
      setLastFailedMessage(userMessage);

      if (err instanceof Error && err.name === "AbortError") {
        setError(
          "Request timed out or was cancelled. Please try again.",
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.",
        );
      }
    } finally {
      clearTimeout(timeoutId);
      abortControllerRef.current = null;
      setLoading(false);
    }
  };

  const retryMessage = () => {
    if (lastFailedMessage && !loading) {
      sendMessage(lastFailedMessage);
    }
  };

  const resetChat = () => {
    abortControllerRef.current?.abort();

    setMessages([
      {
        role: "model",
        text: WELCOME_MESSAGE,
      },
    ]);

    setProducts([]);
    setMessage("");
    setError("");
    setLastFailedMessage("");
    setLoading(false);
  };

  return (
    <>
      {/* Floating button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Bechedaw AI Assistant"
          className="fixed bottom-6 right-6 z-[90] flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xl transition hover:scale-105 hover:bg-emerald-700"
        >
          <MessageCircle size={25} />

          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-orange-500 text-[10px]">
            AI
          </span>
        </button>
      )}

      {/* Chat window */}
      {isOpen && (
        <section className="fixed bottom-5 right-5 z-[100] flex h-[min(650px,calc(100dvh-40px))] w-[min(400px,calc(100vw-40px))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-emerald-700 px-4 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
                <Bot size={24} />
              </div>

              <div>
                <h2 className="font-semibold">
                  Bechedaw Assistant
                </h2>

                <p className="flex items-center gap-1 text-xs text-emerald-100">
                  <span className="h-2 w-2 rounded-full bg-green-300" />
                  Powered by Gemini AI
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetChat}
                disabled={loading}
                title="New conversation"
                aria-label="Start new conversation"
                className="rounded-lg px-2 py-2 text-xs transition hover:bg-white/15 disabled:opacity-50"
              >
                New
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close assistant"
                className="rounded-lg p-2 transition hover:bg-white/15"
              >
                <X size={21} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Sparkles
                size={14}
                className="text-emerald-600"
              />
              Ask about products, shopping and selling.
            </div>

            {messages.map((item, index) => (
              <div
                key={`${index}-${item.role}`}
                className={`flex ${
                  item.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-6 ${
                    item.role === "user"
                      ? "rounded-br-sm bg-emerald-600 text-white"
                      : "rounded-bl-sm border border-slate-200 bg-white text-slate-700 shadow-sm"
                  }`}
                >
                  {item.text}
                </div>
              </div>
            ))}

            {/* Loading */}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
                  <Loader2
                    size={16}
                    className="animate-spin text-emerald-600"
                  />
                  Thinking...
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                <p>{error}</p>

                {lastFailedMessage && (
                  <button
                    type="button"
                    onClick={retryMessage}
                    disabled={loading}
                    className="mt-2 font-semibold underline disabled:opacity-50"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}

            {/* Real marketplace products */}
            {products.length > 0 && (
              <div className="space-y-2">
                <p className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <ShoppingBag
                    size={15}
                    className="text-emerald-600"
                  />
                  Matching marketplace listings
                </p>

                {products.map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.id}`}
                    onClick={() => setIsOpen(false)}
                    className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-emerald-300 hover:shadow-sm"
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-16 w-16 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                        <ShoppingBag size={23} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-semibold text-slate-800">
                        {product.name}
                      </p>

                      <p className="mt-1 text-sm font-bold text-emerald-700">
                        ৳
                        {Number(product.price).toLocaleString("en-BD")}
                      </p>

                      <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                        {product.category} · {product.condition}
                      </p>

                      <p className="line-clamp-1 text-xs text-slate-400">
                        {product.location}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Suggestions */}
            {messages.length === 1 && (
              <div className="space-y-2 pt-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => sendMessage(suggestion)}
                    disabled={loading}
                    className="block w-full rounded-xl border border-emerald-100 bg-white px-3 py-2 text-left text-xs text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              ref={inputRef}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask me anything..."
              maxLength={1000}
              disabled={loading}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-100"
            />

            <button
              type="submit"
              disabled={!message.trim() || loading}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <Loader2
                  size={19}
                  className="animate-spin"
                />
              ) : (
                <Send size={18} />
              )}
            </button>
          </form>
        </section>
      )}
    </>
  );
}
