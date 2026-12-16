"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Star, Trash2, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The owner's photo editor: add, remove and reorder the photos on /nails and
 * /academy, and pick the big one beside "The Gel-X difference". Signs in the
 * same way as the DM inbox. The list is stored by src/lib/site-photos.ts.
 */

type Shape = "portrait" | "landscape" | "square";
interface Photo {
  src: string;
  alt: string;
  shape: Shape;
  main?: boolean;
}

const MAX_PHOTOS = 40;
const MAX_SIDE = 1800;

const button =
  "inline-flex h-11 items-center justify-center gap-2 px-5 text-2xs font-medium uppercase tracking-[0.16em] transition-colors disabled:cursor-not-allowed disabled:opacity-40";
const darkButton = cn(button, "bg-vynl-black text-white hover:bg-vynl-gray-800");
const lightButton = cn(button, "border border-vynl-black/15 bg-white text-vynl-black hover:border-vynl-black/40");
const iconButton =
  "inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-vynl-black shadow-sm transition-colors hover:bg-white disabled:opacity-30";

function shapeOf(width: number, height: number): Shape {
  const ratio = width / height;
  if (ratio > 1.08) return "landscape";
  if (ratio < 0.92) return "portrait";
  return "square";
}

/** Opens a photo the way the browser shows it (turned the right way up). */
async function decode(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; done: () => void }> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    return { source: bitmap, width: bitmap.width, height: bitmap.height, done: () => bitmap.close() };
  } catch {
    // Some browsers only open certain photos (such as iPhone HEIC) through an <img>.
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
    } catch {
      URL.revokeObjectURL(url);
      throw new Error("unreadable");
    }
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, done: () => URL.revokeObjectURL(url) };
  }
}

/** Shrinks a photo to at most 1800 px on its longest side, as a JPEG. */
async function prepare(file: File): Promise<{ blob: Blob; shape: Shape }> {
  const { source, width, height, done } = await decode(file);
  try {
    const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("unreadable");
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob) throw new Error("unreadable");
    return { blob, shape: shapeOf(width, height) };
  } finally {
    done();
  }
}

function same(a: Photo[], b: Photo[]): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

// ── Sign in ──────────────────────────────────────────────────────────────────

function SignIn({ expired, onSignedIn }: { expired: boolean; onSignedIn: () => void }) {
  const [options, setOptions] = useState<{ passwordEnabled: boolean; emailTo: string } | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/dm/session", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { passwordEnabled?: boolean; emailTo?: string }) =>
        setOptions({ passwordEnabled: Boolean(j.passwordEnabled), emailTo: j.emailTo ?? "your studio email" }),
      )
      .catch(() => setOptions({ passwordEnabled: false, emailTo: "your studio email" }));
  }, []);

  async function emailLink() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/dm/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method: "email", next: "/edit-photos" }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; sentTo?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "The link couldn’t be sent.");
      setSentTo(json.sentTo ?? options?.emailTo ?? "your email");
    } catch (err) {
      setError(err instanceof Error ? err.message : "The link couldn’t be sent.");
    } finally {
      setBusy(false);
    }
  }

  async function withPassword(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/dm/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "That didn’t work. Please try again.");
      setPassword("");
      onSignedIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "That didn’t work. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-5 bg-white p-8 shadow-sm">
      <h2 className="font-display text-2xl text-vynl-black">Sign in to edit your photos</h2>
      {expired && <p className="text-sm text-red-700">That sign-in link has expired. Send a new one.</p>}
      {sentTo ? (
        <p className="text-sm text-vynl-gray-600">
          Sent. Open the email at <strong>{sentTo}</strong> and tap the link. It brings you straight back here.
        </p>
      ) : (
        <>
          <p className="text-sm text-vynl-gray-600">
            We’ll email a sign-in link to {options?.emailTo ?? "your studio email"}. It’s the same sign-in as your DM inbox.
          </p>
          <button type="button" className={cn(darkButton, "w-full")} onClick={emailLink} disabled={busy || !options}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Email me a sign-in link
          </button>
        </>
      )}
      {options?.passwordEnabled && (
        <details className="text-sm">
          <summary className="cursor-pointer text-vynl-gray-500">Use a password instead</summary>
          <form onSubmit={withPassword} className="mt-3 space-y-3">
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-label="Password"
              className="h-11 w-full border border-vynl-black/15 px-3 text-sm outline-none focus:border-vynl-black/50"
            />
            <button type="submit" className={cn(lightButton, "w-full")} disabled={busy || !password}>
              Sign in
            </button>
          </form>
        </details>
      )}
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  );
}

// ── Editor ───────────────────────────────────────────────────────────────────

function Editor({ onSignedOut }: { onSignedOut: () => void }) {
  const [saved, setSaved] = useState<Photo[] | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/site-photos", { cache: "no-store" });
    if (res.status === 401) return onSignedOut();
    const json = (await res.json().catch(() => ({}))) as { photos?: Photo[] };
    const list = json.photos ?? [];
    setSaved(list);
    setPhotos(list);
  }, [onSignedOut]);

  useEffect(() => {
    load().catch(() => setMessage({ kind: "error", text: "Your photos couldn’t be loaded. Refresh to try again." }));
  }, [load]);

  const dirty = saved !== null && !same(saved, photos);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const mainSrc = (photos.find((p) => p.main) ?? photos.find((p) => p.shape === "portrait") ?? photos[0])?.src;

  function move(index: number, by: -1 | 1) {
    setPhotos((list) => {
      const next = [...list];
      const [item] = next.splice(index, 1);
      next.splice(index + by, 0, item);
      return next;
    });
    setMessage(null);
  }

  function remove(index: number) {
    setPhotos((list) => list.filter((_, i) => i !== index));
    setMessage(null);
  }

  function makeMain(index: number) {
    setPhotos((list) =>
      list.map((p, i) => {
        const { main: _ignored, ...rest } = p;
        return i === index ? { ...rest, main: true } : rest;
      }),
    );
    setMessage(null);
  }

  function describe(index: number, alt: string) {
    setPhotos((list) => list.map((p, i) => (i === index ? { ...p, alt } : p)));
  }

  async function addFiles(files: FileList | null) {
    // Copy the list now: the file picker empties it once it's reset.
    const all = files ? Array.from(files) : [];
    if (!all.length) return;
    const room = MAX_PHOTOS - photos.length;
    const chosen = all.slice(0, Math.max(0, room));
    if (chosen.length === 0) {
      setMessage({ kind: "error", text: `You can have up to ${MAX_PHOTOS} photos. Remove some first.` });
      return;
    }
    setMessage(null);
    const added: Photo[] = [];
    const failed: string[] = [];
    setUploading({ done: 0, total: chosen.length });
    for (const file of chosen) {
      try {
        const { blob, shape } = await prepare(file);
        const form = new FormData();
        form.append("file", blob, "photo.jpg");
        const res = await fetch("/api/site-photos/upload", { method: "POST", body: form });
        if (res.status === 401) {
          onSignedOut();
          return;
        }
        const json = (await res.json().catch(() => ({}))) as { ok?: boolean; src?: string; error?: string };
        if (!res.ok || !json.ok || !json.src) throw new Error(json.error);
        added.push({ src: json.src, alt: "", shape });
      } catch {
        failed.push(file.name);
      }
      setUploading((u) => (u ? { ...u, done: u.done + 1 } : u));
    }
    setUploading(null);
    // New photos go first, like the newest work on Instagram.
    if (added.length) setPhotos((list) => [...added, ...list]);
    const skipped = all.length - chosen.length;
    const notes = [
      added.length ? `${added.length} photo${added.length === 1 ? "" : "s"} added at the start. Press Save to put ${added.length === 1 ? "it" : "them"} on the website.` : "",
      failed.length ? `Couldn’t add ${failed.join(", ")}. Try saving ${failed.length === 1 ? "it" : "them"} as a JPEG first.` : "",
      skipped ? `${skipped} left out: the limit is ${MAX_PHOTOS} photos.` : "",
    ].filter(Boolean);
    setMessage({ kind: failed.length || skipped ? "error" : "ok", text: notes.join(" ") });
  }

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/site-photos", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photos }),
      });
      if (res.status === 401) return onSignedOut();
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; photos?: Photo[]; error?: string };
      if (!res.ok || !json.ok || !json.photos) throw new Error(json.error ?? "Your changes couldn’t be saved.");
      setSaved(json.photos);
      setPhotos(json.photos);
      setMessage({ kind: "ok", text: "Saved. Your Nails and Academy pages now show these photos." });
    } catch (err) {
      setMessage({ kind: "error", text: err instanceof Error ? err.message : "Your changes couldn’t be saved." });
    } finally {
      setSaving(false);
    }
  }

  if (saved === null) {
    return (
      <div className="flex justify-center py-24 text-vynl-gray-500">
        {message ? <p className="text-sm text-red-700">{message.text}</p> : <Loader2 className="h-6 w-6 animate-spin" />}
      </div>
    );
  }

  return (
    <div>
      {/* Actions stay in view while scrolling through the photos. */}
      <div className="sticky top-16 z-20 -mx-4 mb-6 border-b border-vynl-black/10 bg-vynl-smoke/95 px-4 py-3 backdrop-blur sm:top-20">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={lightButton} onClick={() => fileInput.current?.click()} disabled={Boolean(uploading) || saving}>
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
            {uploading ? `Adding ${Math.min(uploading.done + 1, uploading.total)} of ${uploading.total}` : "Add photos"}
          </button>
          <button type="button" className={darkButton} onClick={save} disabled={!dirty || saving || Boolean(uploading)}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save changes
          </button>
          {dirty && (
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-2xs uppercase tracking-[0.16em] text-vynl-gray-500 hover:text-vynl-black"
              onClick={() => {
                setPhotos(saved);
                setMessage(null);
              }}
              disabled={saving || Boolean(uploading)}
            >
              <Undo2 className="h-3.5 w-3.5" /> Undo changes
            </button>
          )}
          <span className="ml-auto text-xs text-vynl-gray-500">
            {photos.length} photo{photos.length === 1 ? "" : "s"}
            {dirty ? " · not saved yet" : " · all saved"}
          </span>
        </div>
        {message && (
          <p className={cn("mt-2 text-sm", message.kind === "ok" ? "text-emerald-700" : "text-red-700")} role="status">
            {message.text}
          </p>
        )}
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            void addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      <ol className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo, i) => {
          const isMain = photo.src === mainSrc;
          return (
            <li key={photo.src} className="flex flex-col bg-white shadow-sm">
              <div className="relative aspect-[3/4] overflow-hidden bg-vynl-petal/40">
                {/* eslint-disable-next-line @next/next/no-img-element -- plain preview, no resizing needed */}
                <img src={photo.src} alt={photo.alt} loading="lazy" className="h-full w-full object-cover" />
                <span className="absolute left-2 top-2 rounded-full bg-vynl-black/75 px-2.5 py-0.5 text-2xs text-white">{i + 1}</span>
                {isMain && (
                  <span className="absolute right-2 top-2 rounded-full bg-vynl-champagne px-2.5 py-0.5 text-2xs text-vynl-black">
                    Big photo
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-black/45 to-transparent p-2 pt-8">
                  <div className="flex gap-1">
                    <button type="button" className={iconButton} onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move photo ${i + 1} earlier`} title="Move earlier">
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button type="button" className={iconButton} onClick={() => move(i, 1)} disabled={i === photos.length - 1} aria-label={`Move photo ${i + 1} later`} title="Move later">
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      className={cn(iconButton, isMain && "bg-vynl-champagne hover:bg-vynl-champagne")}
                      onClick={() => makeMain(i)}
                      aria-pressed={isMain}
                      aria-label={`Use photo ${i + 1} as the big photo on the Nails page`}
                      title="Use as the big photo on the Nails page"
                    >
                      <Star className={cn("h-4 w-4", isMain && "fill-current")} />
                    </button>
                    <button
                      type="button"
                      className={iconButton}
                      onClick={() => remove(i)}
                      disabled={photos.length === 1}
                      aria-label={`Remove photo ${i + 1}`}
                      title="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
              <label className="block p-2">
                <span className="sr-only">Describe photo {i + 1}</span>
                <textarea
                  value={photo.alt}
                  onChange={(e) => describe(i, e.target.value)}
                  maxLength={200}
                  rows={3}
                  placeholder="Describe the set (helps Google). Optional."
                  className="w-full resize-none border-0 bg-transparent text-xs leading-snug text-vynl-gray-600 outline-none placeholder:text-vynl-gray-300 focus:bg-vynl-smoke/60"
                />
              </label>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

function EditPhotos() {
  const params = useSearchParams();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  const check = useCallback(() => {
    fetch("/api/dm/session", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { signedIn?: boolean }) => setSignedIn(Boolean(j.signedIn)))
      .catch(() => setSignedIn(false));
  }, []);

  useEffect(check, [check]);

  async function signOut() {
    await fetch("/api/dm/session", { method: "DELETE" }).catch(() => undefined);
    setSignedIn(false);
  }

  return (
    <div className="min-h-screen bg-vynl-smoke pb-24">
      {/* Black top with a soft pink glow, like the rest of the site. */}
      <div className="relative overflow-hidden bg-vynl-black pb-10 pt-28 sm:pt-32">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(60% 80% at 80% 0%, rgba(232,162,180,0.28), transparent 70%)" }}
        />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4">
          <div className="max-w-2xl">
            <p className="text-2xs uppercase tracking-[0.24em] text-vynl-champagne">Your website</p>
            <h1 className="mt-2 font-display text-4xl text-white sm:text-5xl">
              Edit your <span className="italic text-vynl-champagne-light">photos</span>
            </h1>
            {signedIn && (
              <p className="mt-3 text-sm text-white/70">
                These photos fill the gallery on your{" "}
                <a href="/nails" target="_blank" rel="noreferrer" className="text-white underline underline-offset-4">Nails page</a>{" "}
                and the moving strip on your{" "}
                <a href="/academy" target="_blank" rel="noreferrer" className="text-white underline underline-offset-4">Academy page</a>,
                in this order. The ★ photo is the big one beside “The Gel-X difference”. Nothing changes on the website until you press Save.
              </p>
            )}
          </div>
          {signedIn && (
            <button type="button" onClick={signOut} className="text-2xs uppercase tracking-[0.16em] text-white/60 hover:text-white">
              Sign out
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-6">
        {signedIn === null && (
          <div className="flex justify-center py-24 text-vynl-gray-500">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        )}
        {signedIn === false && <SignIn expired={params.get("signin") === "expired"} onSignedIn={check} />}
        {signedIn && <Editor onSignedOut={() => setSignedIn(false)} />}
      </div>
    </div>
  );
}

export default function EditPhotosPage() {
  return (
    <Suspense>
      <EditPhotos />
    </Suspense>
  );
}
