"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCheck,
  Inbox,
  Loader2,
  MessageSquare,
  Search,
  Send,
  ShieldAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Message = {
  id: string;
  body: string;
  senderId: string;
  senderName?: string;
  createdAt: string;
  pending?: boolean;
};

type Thread = {
  id: string;
  participantName: string;
  participantEmail?: string;
  requirementTitle?: string;
  unreadCount: number;
  contactBlocked?: boolean;
  contactShieldReason?: string;
  lastMessage?: {
    body: string;
    createdAt: string;
  };
  messages: Message[];
};

type ApiRecord = Record<string, unknown>;

const asRecord = (value: unknown): ApiRecord =>
  value && typeof value === "object" ? (value as ApiRecord) : {};

const asString = (value: unknown, fallback = "") =>
  typeof value === "string" ? value : fallback;

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

const formatTime = (dateString?: string) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const normalizeThreads = (data: unknown): Thread[] => {
  const container = asRecord(data);
  const rows = Array.isArray(data)
    ? data
    : Array.isArray(container.data)
      ? container.data
      : Array.isArray(container.threads)
        ? container.threads
        : [];

  return rows.map((item) => {
    const thread = asRecord(item);
    const participant = asRecord(thread.participant);
    const buyerProfile = asRecord(participant.buyerProfile);
    const supplierProfile = asRecord(participant.supplierProfile);
    const lastMessage = asRecord(thread.lastMessage);

    return {
      id: asString(thread.id),
      participantName:
        asString(thread.participantName) ||
        asString(buyerProfile.companyName) ||
        asString(supplierProfile.companyName) ||
        asString(participant.email) ||
        "Conversation",
      participantEmail: asString(thread.participantEmail, asString(participant.email)),
      requirementTitle: asString(thread.requirementTitle, asString(asRecord(thread.requirement).title)),
      unreadCount: Number(thread.unreadCount || 0),
      contactBlocked: Boolean(thread.contactBlocked || thread.contactShielded),
      contactShieldReason:
        asString(thread.contactShieldReason) ||
        "Contact details are protected until the platform allows this conversation.",
      lastMessage:
        Object.keys(lastMessage).length > 0
          ? {
              body: asString(lastMessage.body),
              createdAt: asString(lastMessage.createdAt),
            }
          : undefined,
      messages: Array.isArray(thread.messages)
        ? thread.messages.map((messageItem) => {
            const message = asRecord(messageItem);
            const sender = asRecord(message.sender);
            return {
              id: asString(message.id),
              body: asString(message.body, asString(message.content)),
              senderId: asString(message.senderId),
              senderName: asString(message.senderName, asString(sender.email)),
              createdAt: asString(message.createdAt, new Date().toISOString()),
            };
          })
        : [],
    };
  });
};

export default function MessagesPage() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [apiReady, setApiReady] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const selectedThread = threads.find((thread) => thread.id === selectedId) || null;

  const filteredThreads = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return threads;

    return threads.filter((thread) =>
      [thread.participantName, thread.participantEmail, thread.requirementTitle, thread.lastMessage?.body]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(needle))
    );
  }, [query, threads]);

  useEffect(() => {
    let isMounted = true;

    const loadInbox = async (initial = false) => {
      try {
        if (initial) setLoading(true);
        const response = await fetch("/api/messages/inbox", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        });

        if (response.status === 404 || response.status === 405) {
          if (!isMounted) return;
          setApiReady(false);
          setThreads([]);
          return;
        }

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.error || "Failed to load messages");
        }

        if (!isMounted) return;
        const nextThreads = normalizeThreads(data);
        setApiReady(true);
        setThreads(nextThreads);
        setSelectedId((prev) => prev || nextThreads[0]?.id || "");
      } catch (err: unknown) {
        if (isMounted) setError(getErrorMessage(err, "Failed to load messages"));
      } finally {
        if (isMounted && initial) setLoading(false);
      }
    };

    loadInbox(true);
    const interval = window.setInterval(() => loadInbox(false), 10000);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, []);

  const openThread = (thread: Thread) => {
    setSelectedId(thread.id);
    setThreads((prev) =>
      prev.map((item) => (item.id === thread.id ? { ...item, unreadCount: 0 } : item))
    );
  };

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedThread || selectedThread.contactBlocked || !message.trim()) return;

    const body = message.trim();
    const optimisticMessage: Message = {
      id: `local-${Date.now()}`,
      body,
      senderId: "me",
      senderName: "You",
      createdAt: new Date().toISOString(),
      pending: true,
    };

    setMessage("");
    setSending(true);
    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === selectedThread.id
          ? {
              ...thread,
              lastMessage: { body, createdAt: optimisticMessage.createdAt },
              messages: [...thread.messages, optimisticMessage],
            }
          : thread
      )
    );

    try {
      const response = await fetch(`/api/messages/threads/${selectedThread.id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
        body: JSON.stringify({ body }),
      });

      if (response.status === 404 || response.status === 405) return;

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Failed to send message");
      }

      const savedMessage = data.message || data;
      setThreads((prev) =>
        prev.map((thread) =>
          thread.id === selectedThread.id
            ? {
                ...thread,
                messages: thread.messages.map((item) =>
                  item.id === optimisticMessage.id
                    ? {
                        id: savedMessage.id || item.id,
                        body: savedMessage.body || body,
                        senderId: savedMessage.senderId || "me",
                        senderName: savedMessage.senderName || "You",
                        createdAt: savedMessage.createdAt || item.createdAt,
                      }
                    : item
                ),
              }
            : thread
        )
      );
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to send message"));
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="enterprise-page">
        <div className="grid h-[calc(100vh-8rem)] gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
          <div className="animate-pulse rounded-xl bg-slate-200" />
          <div className="animate-pulse rounded-xl bg-slate-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="enterprise-page">
      <div className="enterprise-container">
        <div className="rounded-lg border border-slate-200 bg-white/95 p-5 shadow-sm shadow-slate-300/40">
          <p className="page-kicker">Relationship desk</p>
          <h1 className="page-title mt-2">Messages</h1>
          <p className="page-subtitle">
            Manage buyer and supplier conversations from one focused inbox.
          </p>
        </div>

        {!apiReady && (
          <Card className="rounded-lg border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Messaging APIs are not connected yet. The interface is ready for `/api/messages/inbox`.
          </Card>
        )}

        {error && (
          <Card className="rounded-lg border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </Card>
        )}

        <div className="grid min-h-[calc(100vh-12rem)] gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
          <Card className="enterprise-card p-0">
            <div className="border-b border-slate-100 p-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search conversations"
                  className="premium-field h-10 pl-9"
                />
              </div>
            </div>

            <div className="max-h-[520px] overflow-y-auto">
              {filteredThreads.length === 0 ? (
                <div className="p-8 text-center">
                  <Inbox className="mx-auto h-10 w-10 text-slate-300" />
                  <h2 className="mt-4 font-semibold text-slate-950">No conversations</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Threads will appear here when the message inbox endpoint starts returning data.
                  </p>
                </div>
              ) : (
                filteredThreads.map((thread) => (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => openThread(thread)}
                    className={`w-full border-b border-slate-100 p-4 text-left transition hover:bg-slate-50 ${
                      selectedId === thread.id ? "bg-[#eef4ff] ring-1 ring-inset ring-blue-100" : "bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative rounded-lg bg-slate-100 p-2 text-slate-600">
                        <MessageSquare className="h-5 w-5" />
                        {thread.unreadCount > 0 && (
                          <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-[#2454d6]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate font-semibold text-slate-950">
                            {thread.participantName}
                          </p>
                          <span className="shrink-0 text-xs text-slate-500">
                            {formatTime(thread.lastMessage?.createdAt)}
                          </span>
                        </div>
                        {thread.requirementTitle && (
                          <p className="mt-1 truncate text-xs text-slate-500">
                            {thread.requirementTitle}
                          </p>
                        )}
                        <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                          {thread.lastMessage?.body || "No messages yet"}
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </Card>

          <Card className="enterprise-card p-0">
            {!selectedThread ? (
              <div className="flex min-h-[420px] items-center justify-center p-8 text-center">
                <div>
                  <MessageSquare className="mx-auto h-12 w-12 text-slate-300" />
                  <h2 className="mt-4 text-lg font-semibold text-slate-950">Select a conversation</h2>
                  <p className="mt-2 text-sm text-slate-600">
                    Choose a thread from the inbox to open the chat.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex min-h-[560px] flex-col">
                <div className="border-b border-slate-100 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-semibold text-slate-950">
                        {selectedThread.participantName}
                      </h2>
                      <p className="truncate text-sm text-slate-600">
                        {selectedThread.participantEmail || selectedThread.requirementTitle || "Conversation"}
                      </p>
                    </div>
                    {selectedThread.contactBlocked ? (
                      <Badge className="bg-amber-100 text-amber-800">
                        <ShieldAlert className="h-3 w-3" />
                        Contact shield
                      </Badge>
                    ) : (
                      <Badge className="bg-emerald-100 text-emerald-800">
                        <CheckCheck className="h-3 w-3" />
                        Open
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
                  {selectedThread.messages.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-center">
                      <div>
                        <MessageSquare className="mx-auto h-10 w-10 text-slate-300" />
                        <p className="mt-3 text-sm text-slate-600">No messages in this thread yet.</p>
                      </div>
                    </div>
                  ) : (
                    selectedThread.messages.map((item) => {
                      const isMine = item.senderId === "me" || item.senderName === "You";
                      return (
                        <div
                          key={item.id}
                          className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[82%] rounded-lg px-4 py-3 text-sm shadow-sm sm:max-w-[68%] ${
                              isMine
                                ? "bg-[#2454d6] text-white"
                                : "border border-slate-200 bg-white text-slate-800"
                            }`}
                          >
                            <p className="leading-6">{item.body}</p>
                            <p className={`mt-2 text-[11px] ${isMine ? "text-blue-100" : "text-slate-400"}`}>
                              {formatTime(item.createdAt)}
                              {item.pending ? " - pending" : ""}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {selectedThread.contactBlocked && (
                  <div className="border-t border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                    <div className="flex gap-3">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <p>{selectedThread.contactShieldReason}</p>
                    </div>
                  </div>
                )}

                <form onSubmit={sendMessage} className="border-t border-slate-100 p-4">
                  <div className="flex gap-2">
                    <Input
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      disabled={selectedThread.contactBlocked}
                      placeholder={
                        selectedThread.contactBlocked
                          ? "Contact shield is active"
                          : "Write a message"
                      }
                      className="premium-field h-11"
                    />
                    <Button
                      type="submit"
                      disabled={selectedThread.contactBlocked || sending || !message.trim()}
                      className="h-11 text-white"
                    >
                      {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                      Send
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
