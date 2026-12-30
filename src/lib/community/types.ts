export type RoomKind = "posts" | "chat" | "announcements" | "theme" | "book" | "devotional" | "library";

export interface Person { id: string; name: string; isAdmin: boolean }
export interface Me extends Person { bio: string; joinedAt: string; takesMessages: boolean }

export type EnterState = "signed_out" | "unpaid" | "lapsed" | "blocked" | "guidelines" | "ok";
export interface Entry { state: EnterState; me?: Me }

export interface RoomLink { slug: string; name: string; emoji: string; group: string; description: string; kind: RoomKind; adminsOnly: boolean; unread: number }
export interface Shell { rooms: RoomLink[]; notices: number; messages: number; openReports: number }

export interface CommunityEvent {
  id: number; title: string; description: string; startsAt: string; endsAt: string;
  zoomUrl: string; recordingUrl: string; cancelled: boolean; going: boolean; goingCount: number | null;
}

export interface Post {
  id: number; title: string; body: string; pinned: boolean; createdAt: string; edited: boolean; mine: boolean;
  author: Person; room: { slug: string; name: string; emoji: string; kind: RoomKind };
  hearts: number; hearted: boolean; saved: boolean; comments: number; event: CommunityEvent | null;
}
export interface Comment { id: number; body: string; createdAt: string; mine: boolean; author: Person }
export interface PostWithComments extends Post { commentList: Comment[] }
export interface Feed { pinned: Post[]; posts: Post[]; more: boolean }

export interface ChatMessage {
  id: number; body: string; createdAt: string; mine: boolean; author: Person;
  hearts: number; hearted: boolean; replyTo: { id: number; name: string; body: string } | null;
}
export interface Chat { version: number; messages?: ChatMessage[]; more?: boolean }
export interface PrivateChat extends Chat { person: Person | null; canMessage: boolean }
export interface InboxRow { id: number; person: Person | null; lastAt: string; last: string | null; unread: boolean }
export interface Notice {
  id: number; kind: "comment" | "heart" | "reply" | "announcement"; createdAt: string; unread: boolean;
  actor: Person | null; postId: number | null; text: string; room: string | null;
}
export interface Profile extends Person { bio: string; joinedAt: string; me: boolean; hidden: boolean; canMessage: boolean; posts: Post[] }
export interface SearchResults {
  posts: Post[]; people: Person[]; events: CommunityEvent[];
  resources: { id: number; title: string; url: string }[]; topics: { id: number; title: string }[];
}

export interface Theme { month: string; title: string; intro: string; scripture: string; questions: string }
export interface Book { month: string; title: string; author: string; note: string; readingPlan: string; link: string }
export interface TopicPart {
  id: number; title: string; opensOn: string; scriptureRef: string; scriptureText: string;
  theWord: string; theWork: string; practice: string; journal: string; sources: string;
}
export interface Topic { id: number; title: string; summary: string; startsOn: string; endsOn: string; published: boolean; nextPartOn: string | null; parts: TopicPart[] }
export interface Now { theme: Theme | null; book: Book | null; topic: Topic | null; nextEvent: CommunityEvent | null }

export type ResourceKind = "video" | "audio" | "worksheet" | "link";
export interface Resource { id: number; title: string; description: string; kind: ResourceKind; url: string; createdAt: string }

export interface AdminRoom { slug: string; name: string; emoji: string; group: string; description: string; kind: RoomKind; adminsOnly: boolean; order: number; hidden: boolean }
export interface AdminSetup { themes: Theme[]; books: Book[]; topics: Topic[]; rooms: AdminRoom[] }
export interface AdminMember {
  id: string; name: string; email: string; isAdmin: boolean; joinedAt: string; blocked: boolean; blockedReason: string;
  paid: boolean; status: string | null; me: boolean;
}
export type TargetKind = "post" | "comment" | "message" | "dm";
export interface Report {
  id: number; kind: TargetKind; targetId: number; text: string; reason: string; note: string; createdAt: string;
  author: Person | null; reporter: Person | null;
}
export interface AdminReports {
  open: Report[];
  done: { id: number; kind: TargetKind; targetId: number; text: string; outcome: string; resolvedAt: string }[];
  log: { id: number; action: string; detail: string; createdAt: string; admin: string | null }[];
}

export interface ActionResult { ok: boolean; message?: string; at?: number }
