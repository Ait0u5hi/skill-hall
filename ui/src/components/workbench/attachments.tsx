// @wb-kit name=wb-attachments title="Attachments" deps=lucide-react ui=attachment,button kit=wb-log
import { FileText, Image as ImageIcon, LoaderCircle, TriangleAlert, X } from "lucide-react";
import {
  Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentGroup, AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { cn } from "@/lib/utils";
import { logAction } from "./log";

/** A file on its way into a chat or already in one. `state` follows shadcn's Attachment (Jun 2026). */
export type ChatFile = {
  id: string; name: string;
  /** Bytes; said as "18 KB". */
  size?: number;
  /** A preview for an image (an object URL or the uploaded URL); without it the file shows an icon. */
  url?: string;
  kind?: "image" | "file";
  state?: "uploading" | "processing" | "error" | "done";
  /** Why it failed, in words. */
  error?: string;
};

const units = ["B", "KB", "MB", "GB"];
/** 18_200 -> "18 KB"; whole units under 10 keep one decimal ("2.4 MB"). */
export function formatBytes(n: number) {
  let i = 0;
  while (n >= 1000 && i < units.length - 1) { n /= 1000; i++; }
  return `${i === 0 || n >= 10 ? Math.round(n) : n.toFixed(1)} ${units[i]}`;
}

/** Files from a file input or a drop as ChatFiles, with image previews as object URLs (a CSP needs `img-src blob:`;
 *  apps/workbench and the starter templates allow it). Revoke them when the
 *  file leaves: `URL.revokeObjectURL(file.url)`. */
export function filesFrom(list: FileList | File[]): ChatFile[] {
  return Array.from(list).map((f, i) => {
    const image = f.type.startsWith("image/");
    return { id: `${Date.now()}-${i}-${f.name}`, name: f.name, size: f.size, kind: image ? "image" : "file",
      url: image ? URL.createObjectURL(f) : undefined, state: "done" };
  });
}

function describe(f: ChatFile) {
  if (f.state === "error") return f.error ? `Couldn’t upload: ${f.error}` : "Couldn’t upload";
  if (f.state === "uploading") return "Uploading…";
  if (f.state === "processing") return "Reading…";
  return f.size != null ? formatBytes(f.size) : f.kind === "image" ? "Image" : "File";
}

/**
 * A row of files on shadcn's Attachment: an image shows its thumbnail, anything else an icon; the line under the name
 * says the size or the state in words (uploading, reading, couldn't upload and why), so state never rests on the
 * shimmer or the red border alone. With `onRemove` each file has a named remove button (logs chat.file.remove). The
 * row scrolls sideways rather than growing the composer; `wrap` stacks it instead.
 */
export function Attachments({ files, onRemove, size = "sm", wrap, className }: {
  files: ChatFile[]; onRemove?: (file: ChatFile) => void; size?: "default" | "sm" | "xs";
  /** Wrap onto more rows instead of scrolling sideways (a message's files, a list of uploads). */
  wrap?: boolean; className?: string;
}) {
  if (!files.length) return null;
  return (
    <AttachmentGroup role="list" aria-label="Attached files" className={cn("max-w-full gap-2 pb-1", wrap && "flex-wrap overflow-visible", className)}>
      {files.map((f) => (
        <Attachment key={f.id} role="listitem" state={f.state ?? "done"} size={size} className="max-w-60 rounded-xl"
          aria-busy={f.state === "uploading" || f.state === "processing" || undefined}>
          <AttachmentMedia variant={f.url ? "image" : "icon"}>
            {f.url ? <img src={f.url} alt="" />
              : f.state === "error" ? <TriangleAlert />
              : f.state === "uploading" || f.state === "processing" ? <LoaderCircle className="animate-spin motion-reduce:animate-none" />
              : f.kind === "image" ? <ImageIcon /> : <FileText />}
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle title={f.name}>{f.name}</AttachmentTitle>
            {/* A failure's reason wraps instead of truncating: it is the one line the reader must see whole. */}
            <AttachmentDescription className={cn("wb-num", f.state === "error" && "whitespace-normal")} title={describe(f)}>{describe(f)}</AttachmentDescription>
          </AttachmentContent>
          {onRemove && (
            <AttachmentActions>
              <AttachmentAction size="icon-sm" aria-label={`Remove ${f.name}`}
                onClick={() => { logAction("chat.file.remove", { name: f.name }); onRemove(f); }}>
                <X />
              </AttachmentAction>
            </AttachmentActions>
          )}
        </Attachment>
      ))}
    </AttachmentGroup>
  );
}
