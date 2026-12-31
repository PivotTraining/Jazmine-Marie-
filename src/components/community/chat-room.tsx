"use client";

import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, CornerUpLeft, Heart, Send, X } from "lucide-react";
import type { Chat, ChatMessage } from "@/lib/community/types";
import { Avatar, Name } from "./avatar";
import { ItemMenu } from "./item-menu";
import { RichText } from "./rich-text";

const FAST = 3000;
const SLOW = 15000;
const QUIET_AFTER = 3 * 60000;

const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const dayOf = (iso: string) => {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
};

/**
 * HER Lounge, and private messages between two members. It asks for new messages every 3 seconds while people are
 * talking, slows down when the room goes quiet, and stops when the tab is hidden.
 */
export function ChatRoom({ source, name, header, first, isAdmin, canSend = true }: {
  source: { room: string } | { thread: number }; name: string; header: React.ReactNode; first: Chat; isAdmin: boolean; canSend?: boolean;
}) {
  const isRoom = "room" in source;
  const address = "room" in source ? `room=${encodeURIComponent(source.room)}` : `thread=${source.thread}`;
  const [older, setOlder] = useState<ChatMessage[]>([]);
  const [recent, setRecent] = useState<ChatMessage[]>(first.messages ?? []);
  const [more, setMore] = useState(Boolean(first.more));
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [closed, setClosed] = useState(false);
  const [below, setBelow] = useState(false);
  const [ready, setReady] = useState(false);

  const version = useRef(first.version);
  const lastNews = useRef(0);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const atBottom = useRef(true);
  const keepPlace = useRef<number | null>(null);

  // Times are in her own zone, so they're only drawn once the page is running in her browser.
  useEffect(() => setReady(true), []);

  const take = useCallback((chat: Chat) => {
    version.current = chat.version;
    if (!chat.messages) return;
    lastNews.current = Date.now();
    if (chat.more) setMore(true);
    const oldest = chat.messages[0]?.id ?? Infinity;
    setRecent((before) => {
      // Messages that scrolled out of the newest 50 while she was here stay on screen.
      const pushedOut = before.filter((message) => message.id < oldest);
      if (pushedOut.length) setOlder((kept) => [...kept, ...pushedOut.filter((message) => !kept.some((k) => k.id === message.id))]);
      return chat.messages!;
    });
  }, []);

  const refresh = useCallback(async () => {
    const response = await fetch(`/api/community/chat?${address}&version=${version.current}`, { cache: "no-store" });
    if (response.status === 403) { setClosed(true); return; }
    if (!response.ok) throw new Error("chat");
    take(await response.json());
    setNotice((now) => (now.startsWith("Trying to reconnect") ? "" : now));
  }, [address, take]);

  useEffect(() => {
    if (closed) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    lastNews.current = Date.now();
    const next = () => {
      if (stopped || document.hidden) return;
      timer = setTimeout(async () => {
        try { await refresh(); } catch { setNotice("Trying to reconnect…"); }
        next();
      }, Date.now() - lastNews.current > QUIET_AFTER ? SLOW : FAST);
    };
    const wake = () => {
      clearTimeout(timer);
      if (document.hidden) return;
      lastNews.current = Date.now();
      refresh().catch(() => undefined).finally(next);
    };
    next();
    document.addEventListener("visibilitychange", wake);
    return () => { stopped = true; clearTimeout(timer); document.removeEventListener("visibilitychange", wake); };
  }, [refresh, closed]);

  // Taking a message down can pull an older one back into the newest 50, so never show it twice.
  const messages = [...older.filter((message) => !recent.length || message.id < recent[0].id), ...recent];
  const newest = recent[recent.length - 1]?.id;
  const toBottom = () => { if (list.current) list.current.scrollTop = list.current.scrollHeight; };

  useLayoutEffect(() => {
    if (keepPlace.current !== null && list.current) {
      list.current.scrollTop = list.current.scrollHeight - keepPlace.current;
      keepPlace.current = null;
    } else if (atBottom.current) toBottom();
    else if (newest) setBelow(true);
  }, [newest, older.length, ready]);

  const onScroll = () => {
    const box = list.current;
    if (!box) return;
    atBottom.current = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    if (atBottom.current) setBelow(false);
  };

  const loadOlder = async () => {
    const firstId = messages[0]?.id;
    if (!firstId) return;
    try {
      const response = await fetch(`/api/community/chat?${address}&before=${firstId}`, { cache: "no-store" });
      if (!response.ok) throw new Error("chat");
      const chat: Chat = await response.json();
      keepPlace.current = list.current ? list.current.scrollHeight - list.current.scrollTop : null;
      setOlder((kept) => [...(chat.messages ?? []), ...kept]);
      setMore(Boolean(chat.more));
    } catch { setNotice("Older messages didn't load. Try again."); }
  };

  const post = async (body: Record<string, unknown>) => {
    const response = await fetch("/api/community/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...source, ...body }) });
    const answer = await response.json().catch(() => null);
    if (!response.ok) {
      if (answer?.closed) setClosed(true);
      throw new Error(answer?.error ?? "That didn't send. Try again.");
    }
    take(answer);
  };

  const send = async () => {
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    setNotice("");
    atBottom.current = true;
    try {
      await post({ body, replyTo: replyTo?.id ?? null });
      setDraft("");
      setReplyTo(null);
    } catch (error) {
      setNotice(error instanceof TypeError ? "You're offline. Your message is still in the box." : (error as Error).message);
    } finally {
      setSending(false);
      input.current?.focus();
    }
  };

  const heart = (message: ChatMessage) => {
    const change = (rows: ChatMessage[]) => rows.map((row) => row.id === message.id ? { ...row, hearted: !row.hearted, hearts: row.hearts + (row.hearted ? -1 : 1) } : row);
    setRecent(change);
    setOlder(change);
    post({ heart: message.id }).catch((error: Error) => { setRecent(change); setOlder(change); setNotice(error.message); });
  };

  // After she takes a message down or hides someone, load the room again from scratch.
  const reload = () => {
    version.current = -1;
    setOlder([]);
    setMore(true);
    refresh().catch(() => undefined);
  };

  let lastDay = "";
  let lastMessage: ChatMessage | null = null;

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      {header}

      <div className="relative min-h-0 flex-1">
        <div ref={list} onScroll={onScroll} className="h-full overflow-y-auto overscroll-contain px-3 py-4 sm:px-6" role="log" aria-label={isRoom ? `Messages in ${name}` : `Messages with ${name}`}>
          <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-end">
            {more && <button type="button" onClick={loadOlder} className="btn btn-line btn-small mx-auto mb-4">Show older messages</button>}
            {messages.length === 0 && <p className="py-16 text-center text-lg font-medium text-berry-700">{isRoom ? "Nobody has said anything yet. Say hey." : "Just the two of you in here."}</p>}
            {messages.map((message) => {
              const day = ready ? dayOf(message.createdAt) : "";
              const newDay = ready && day !== lastDay;
              lastDay = day;
              const together = !newDay && !message.replyTo && lastMessage?.author.id === message.author.id
                && new Date(message.createdAt).getTime() - new Date(lastMessage.createdAt).getTime() < 5 * 60000;
              lastMessage = message;
              return (
                <Fragment key={message.id}>
                  {newDay && <p className="my-4 text-center text-sm text-berry-500">{day}</p>}
                  <div className={`group grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 rounded-lg px-2 lg:grid-cols-[2.5rem_minmax(0,1fr)_auto] lg:hover:bg-berry-50 ${together ? "py-0.5" : "mt-3 pt-1.5 lg:mt-2 lg:pb-1.5"}`}>
                    <div>{!together && <Avatar person={message.author} />}</div>
                    <div className="min-w-0">
                      {!together && <p className="flex flex-wrap items-baseline gap-x-2"><Name person={message.author} /><span className="text-[0.8rem] text-berry-500">{ready ? clock(message.createdAt) : ""}</span></p>}
                      {message.replyTo && (
                        <p className="mb-1 mt-0.5 line-clamp-2 border-l-2 border-berry-300 pl-2.5 text-sm text-berry-600"><span className="font-semibold">{message.replyTo.name}</span> {message.replyTo.body}</p>
                      )}
                      <RichText text={message.body} className="leading-relaxed text-berry-900" />
                      {message.hearts > 0 && (
                        <button type="button" onClick={() => heart(message)} aria-pressed={message.hearted} aria-label={`${message.hearts} hearts`} className={`mt-1 hidden items-center gap-1.5 py-1 text-sm lg:inline-flex ${message.hearted ? "text-pink-600" : "text-berry-600"}`}>
                          <Heart className={`h-3.5 w-3.5 ${message.hearted ? "fill-pink-600 text-pink-600" : ""}`} />{message.hearts}
                        </button>
                      )}
                    </div>
                    <div className="col-start-2 -ml-3 flex items-start lg:col-start-3 lg:row-start-1 lg:ml-0 lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
                      {isRoom && (
                        <button type="button" onClick={() => heart(message)} aria-pressed={message.hearted} aria-label={message.hearts ? `Heart this message, ${message.hearts} so far` : "Heart this message"} className={`flex h-11 min-w-11 items-center gap-1.5 rounded-lg pl-3 text-sm hover:bg-white lg:h-9 lg:min-w-9 lg:justify-center lg:pl-0 ${message.hearted ? "text-pink-600" : "text-berry-500"}`}>
                          <Heart strokeWidth={1.75} className={`h-4.5 w-4.5 ${message.hearted ? "fill-pink-600" : ""}`} />{message.hearts > 0 && <span className="lg:hidden">{message.hearts}</span>}
                        </button>
                      )}
                      <button type="button" onClick={() => { setReplyTo(message); input.current?.focus(); }} aria-label={`Reply to ${message.author.name}`} className="flex h-11 w-11 lg:h-9 lg:w-9 items-center justify-center rounded-lg text-berry-500 hover:bg-white"><CornerUpLeft strokeWidth={1.75} className="h-4.5 w-4.5" /></button>
                      <div className="ml-auto lg:ml-0"><ItemMenu kind={isRoom ? "message" : "dm"} id={message.id} author={message.author} mine={message.mine} isAdmin={isAdmin} onChanged={reload} /></div>
                    </div>
                  </div>
                </Fragment>
              );
            })}
          </div>
        </div>
        {below && <button type="button" onClick={() => { toBottom(); setBelow(false); }} className="btn btn-dark btn-small absolute bottom-3 left-1/2 -translate-x-1/2"><ArrowDown className="h-4 w-4" />New messages</button>}
      </div>

      <div className="shrink-0 border-t border-berry-200 px-3 py-3 sm:px-6">
        <div className="mx-auto max-w-3xl">
          {!canSend ? (
            <p className="py-2 font-medium">She isn&apos;t taking messages right now.</p>
          ) : closed ? (
            <p className="py-2 font-medium">This chat is closed to you right now. <a href="/community" className="text-pink-700 underline underline-offset-2">See why</a></p>
          ) : (
            <>
              {replyTo && (
                <p className="mb-2 flex items-center gap-2 text-sm text-berry-700"><span className="min-w-0 flex-1 truncate">Replying to <b>{replyTo.author.name}</b>: {replyTo.body}</span>
                  <button type="button" onClick={() => setReplyTo(null)} aria-label="Stop replying" className="rounded-lg p-1.5 hover:bg-berry-50"><X className="h-4 w-4" /></button></p>
              )}
              <form onSubmit={(event) => { event.preventDefault(); void send(); }} className="flex items-end gap-2">
                <textarea ref={input} value={draft} rows={1} maxLength={2000} aria-label={`Message ${name}`} placeholder={`Message ${name}`} className="field !resize-none max-h-40 min-h-12 flex-1 [field-sizing:content]"
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    // Enter sends on a computer. On a phone it makes a new line, like texting.
                    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && window.matchMedia("(pointer: fine)").matches) { event.preventDefault(); void send(); }
                  }} />
                <button type="submit" disabled={sending || !draft.trim()} aria-label="Send" className="btn btn-pink h-12 w-12 shrink-0 !p-0"><Send className="h-5 w-5" /></button>
              </form>
              <p role="status" className={`text-sm font-medium text-pink-700 ${notice ? "mt-2" : ""}`}>{notice}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
