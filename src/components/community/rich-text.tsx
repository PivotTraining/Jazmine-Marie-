import { Fragment } from "react";

// Plain text with working links. Members' words are never treated as HTML.
const LINK = /(https?:\/\/[^\s<>"']+[^\s<>"'.,;:!?)\]])/g;

export function RichText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`whitespace-pre-wrap break-words ${className}`}>
      {text.split(LINK).map((part, index) =>
        index % 2 === 1 ? (
          <a key={index} href={part} target="_blank" rel="noopener noreferrer nofollow" className="font-medium text-pink-700 underline underline-offset-2">{part}</a>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        )
      )}
    </div>
  );
}
