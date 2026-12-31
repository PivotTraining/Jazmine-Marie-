import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Avatar, Name } from "@/components/community/avatar";
import { ChatRoom } from "@/components/community/chat-room";
import { ClearThread } from "@/components/community/clear";
import { call } from "@/lib/community/db";
import { CommunityError } from "@/lib/community/errors";
import { requireCommunity } from "@/lib/community/session";
import type { PrivateChat } from "@/lib/community/types";

export const metadata = { title: "Messages" };

export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireCommunity(`/community/messages/${id}`);
  if (!/^\d{1,15}$/.test(id)) notFound();
  let chat: PrivateChat;
  try {
    chat = await call<PrivateChat>("community_dm", { p_thread: Number(id), p_version: null, p_before: null });
  } catch (error) {
    if (error instanceof CommunityError && error.code === "not_found") notFound();
    throw error;
  }
  const name = chat.person?.name ?? "Someone who left";
  return (
    <>
      <ClearThread id={Number(id)} />
      <ChatRoom key={id} source={{ thread: Number(id) }} name={name} first={chat} isAdmin={me.isAdmin} canSend={chat.canMessage}
        header={
          <header className="flex min-h-20 shrink-0 items-center gap-3 border-b border-berry-100 px-4 sm:px-8">
            <Link href="/community/messages" aria-label="All messages" className="-ml-2 flex h-11 w-11 items-center justify-center rounded-lg hover:bg-berry-50"><ArrowLeft className="h-5 w-5" /></Link>
            {chat.person ? <><Avatar person={chat.person} /><h1 className="text-xl"><Name person={chat.person} /></h1></> : <h1 className="text-xl font-semibold">{name}</h1>}
          </header>
        } />
    </>
  );
}
