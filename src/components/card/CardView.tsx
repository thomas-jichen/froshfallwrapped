"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { copy } from "@config/survey";
import { availableExtras, buildCard, showToQuery, SHOW_NONE, type CardModel, type CardShow } from "@/lib/card";
import { CheckDisc } from "@/components/CheckDisc";
import type { Answers } from "@/lib/answers";
import { CardLayout } from "./CardLayout";
import { Sheet } from "@/components/Sheet";
import { TopBar } from "@/components/TopBar";
import { Button, ButtonLink } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { GoalMeter } from "./GoalMeter";
import { recordShare } from "@/app/card/actions";

const SEEN_KEY = "ffw:share-seen";
const FILE_NAME = "frosh-fall-wrapped.png";

type ImageState = { status: "loading" } | { status: "ready"; file: File; url: string } | { status: "error" };

async function fetchCardImage(show: CardShow, previewAnswers?: Answers): Promise<ImageState> {
  try {
    const query = showToQuery(show);
    const res = previewAnswers
      ? await fetch("/dev/card-image", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ answers: previewAnswers, show }),
        })
      : await fetch(`/api/card${query ? `?${query}` : ""}`, { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const blob = await res.blob();
    return { status: "ready", file: new File([blob], FILE_NAME, { type: "image/png" }), url: URL.createObjectURL(blob) };
  } catch {
    return { status: "error" };
  }
}

/** Scales the 1080×1920 layout to its container; hidden until measured so it never flashes huge. */
function ScaledCard({ model, shapesSrc }: { model: CardModel; shapesSrc: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / 1080));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div
      ref={box}
      className="relative aspect-[9/16] w-full overflow-hidden rounded-frame bg-bg"
      role="img"
      aria-label={[
        `${model.title}: ${model.hero} ${model.heroCaption}`,
        ...model.rows.map((r) => `${r.title}: ${r.value}${r.detail ? `, ${r.detail}` : ""}`),
        ...model.numbers,
        ...model.social,
      ].join(". ")}
    >
      {scale === 0 ? <div className="skeleton absolute inset-0" /> : null}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 origin-top-left"
        style={{ transform: `scale(${scale})`, visibility: scale ? "visible" : "hidden" }}
      >
        <CardLayout model={model} shapesSrc={shapesSrc} fontFamily="var(--font-figtree), sans-serif" />
      </div>
    </div>
  );
}

/** A tap-anywhere row with the survey's check disc. */
function ToggleRow({ on, onChange, label, help }: { on: boolean; onChange: (on: boolean) => void; label: string; help: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="flex min-h-14 w-full items-center gap-4 py-2 text-left active:opacity-60"
    >
      <CheckDisc on={on} />
      <span className="flex min-w-0 flex-col">
        <span className="text-title">{label}</span>
        <span className="text-caption text-fg-2">{help}</span>
      </span>
    </button>
  );
}

export function CardView({
  answers,
  seed,
  shapesSrc,
  shareUrl,
  referralCount,
  classCount,
  canEdit,
  previewAnswers,
}: {
  /** The person's own answers; the card is built from these in the browser so toggles update live. */
  answers: Answers;
  seed: string;
  shapesSrc: string;
  shareUrl: string;
  referralCount: number;
  /** Submitted surveys class-wide, for the "Get us to 500" meter. */
  classCount: number;
  canEdit: boolean;
  /** Dev preview only: render the PNG from these answers instead of the signed-in user's. */
  previewAnswers?: Answers;
}) {
  const router = useRouter();
  const [image, setImage] = useState<ImageState>({ status: "loading" });
  const [shareOpen, setShareOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [attempt, setAttempt] = useState(0);
  const [show, setShow] = useState<CardShow>(SHOW_NONE);
  const extras = useMemo(() => availableExtras(answers), [answers]);
  const model = useMemo(() => buildCard(answers, seed, show), [answers, seed, show]);

  function toggle(key: keyof CardShow, on: boolean) {
    setShow((s) => ({ ...s, [key]: on }));
    // The old PNG no longer matches; block Share/Download until the new one arrives.
    setImage({ status: "loading" });
  }

  // Fetch the PNG up front: iOS only allows navigator.share({files}) inside the tap itself.
  useEffect(() => {
    let alive = true;
    fetchCardImage(show, previewAnswers).then((next) => {
      if (alive) setImage(next);
    });
    return () => {
      alive = false;
    };
  }, [show, previewAnswers, attempt]);

  useEffect(() => () => {
    if (image.status === "ready") URL.revokeObjectURL(image.url);
  }, [image]);

  // The share sheet rises once, on the first visit.
  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(SEEN_KEY) === "1";
    } catch {}
    if (seen) return;
    const t = window.setTimeout(() => {
      setShareOpen(true);
      try {
        localStorage.setItem(SEEN_KEY, "1");
      } catch {}
    }, 800);
    return () => window.clearTimeout(t);
  }, []);

  function download() {
    if (image.status !== "ready") return;
    const a = document.createElement("a");
    a.href = image.url;
    a.download = FILE_NAME;
    a.click();
  }

  // Counted once per tap, for the admin "shares per completer" metric. Preview never counts.
  function countShare() {
    if (!previewAnswers) void recordShare().catch(() => {});
  }

  async function shareCard() {
    if (image.status !== "ready") return;
    countShare();
    const data = { files: [image.file] };
    if (navigator.canShare?.(data)) {
      try {
        await navigator.share(data);
      } catch {}
      return;
    }
    download();
  }

  async function shareLink() {
    countShare();
    if (navigator.share) {
      try {
        await navigator.share({ url: shareUrl, text: copy.share.shareText });
      } catch {}
      return;
    }
    await copyLink(false);
  }

  async function copyLink(count = true) {
    if (count) countShare();
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError(null);
    if (previewAnswers) {
      setDeleted(true);
      setDeleting(false);
      return;
    }
    try {
      const res = await fetch("/api/delete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ confirm: "delete" }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setDeleted(true);
    } catch {
      setDeleteError(copy.deleteFlow.error);
    } finally {
      setDeleting(false);
    }
  }

  const imageBusy = image.status === "loading";
  const host = shareUrl.replace(/^https?:\/\//, "");

  return (
    <div className="min-h-dvh bg-bg">
      <div className="mx-auto max-w-[480px]">
        <TopBar backHref="/" eyebrow={copy.card.eyebrow} />

        <div className="animate-screen-in px-6 pt-4">
          <div className="mx-auto w-full max-w-[calc((100dvh-216px)*9/16)] min-w-[240px]">
            <ScaledCard model={model} shapesSrc={shapesSrc} />
          </div>

          <div className="mt-6 flex items-center gap-2">
            <Button className="flex-1" onClick={shareCard} loading={imageBusy} disabled={image.status === "error"}>
              <Icon name="share" size={20} />
              {copy.card.share}
            </Button>
            <Button
              variant="icon"
              className="size-13"
              onClick={download}
              disabled={image.status !== "ready"}
              aria-label={copy.card.download}
            >
              <Icon name="download" />
            </Button>
          </div>
          {image.status === "error" ? (
            <p role="alert" className="mt-3 text-center text-caption text-fg">
              {copy.card.imageError}{" "}
              <button
                type="button"
                className="font-bold underline underline-offset-2"
                onClick={() => {
                  setImage({ status: "loading" });
                  setAttempt((n) => n + 1);
                }}
              >
                {copy.card.retry}
              </button>
            </p>
          ) : null}

          {extras.friends || extras.situationships ? (
            <fieldset className="mt-8">
              <legend className="text-micro text-fg-2 uppercase">{copy.card.addTitle}</legend>
              <div className="mt-2">
                {extras.friends ? (
                  <ToggleRow
                    on={show.friends}
                    onChange={(on) => toggle("friends", on)}
                    label={copy.card.addFriends}
                    help={copy.card.addFriendsHelp}
                  />
                ) : null}
                {extras.situationships ? (
                  <ToggleRow
                    on={show.situationships}
                    onChange={(on) => toggle("situationships", on)}
                    label={copy.card.addSituationships}
                    help={copy.card.addSituationshipsHelp}
                  />
                ) : null}
              </div>
            </fieldset>
          ) : null}
        </div>

        <section className="mt-16 px-6">
          <h2 className="text-h2">{copy.done.headline}</h2>
          <p className="mt-2 text-body text-fg-2">{copy.done.sub}</p>
        </section>

        <section className="mt-12 px-6">
          <GoalMeter count={classCount} />
          <Button className="mt-6 w-full" onClick={() => setShareOpen(true)}>
            <Icon name="link" size={20} />
            {copy.card.shareLink}
          </Button>
          {referralCount > 0 ? (
            <p className="mt-3 text-center text-caption text-fg-2">{copy.share.counter(referralCount)}</p>
          ) : null}
        </section>

        <section className="safe-bottom mt-12 px-6 pb-8">
          <div className="flex flex-col items-start gap-2">
            {canEdit ? (
              <ButtonLink variant="secondary" className="-ml-4" href={previewAnswers ? "/dev/survey" : "/survey?edit=1"}>
                {copy.card.edit}
              </ButtonLink>
            ) : null}
            <Button variant="secondary" className="-ml-4 text-fg-2" onClick={() => setDeleteOpen(true)}>
              {copy.done.delete}
            </Button>
          </div>
        </section>
      </div>

      <Sheet open={shareOpen} onClose={() => setShareOpen(false)} labelledBy="share-title">
        <h2 id="share-title" className="text-h2">
          {copy.goal.title}
        </h2>
        <div className="mt-2">
          <GoalMeter count={classCount} compact />
        </div>
        <p className="mt-6 truncate rounded-full bg-surface px-6 py-3 text-body tabular" title={shareUrl}>
          {host}
        </p>
        {referralCount > 0 ? <p className="mt-3 px-6 text-caption text-fg-2">{copy.share.counter(referralCount)}</p> : null}
        <div className="mt-6 flex items-center gap-2">
          <Button className="flex-1" onClick={() => void copyLink()} aria-live="polite">
            {copied ? <Icon name="check" size={20} /> : <Icon name="link" size={20} />}
            {copied ? copy.share.copied : copy.share.copy}
          </Button>
          <Button variant="icon" className="size-13" onClick={shareLink} aria-label={copy.share.share}>
            <Icon name="share" />
          </Button>
          <Button
            variant="icon"
            className="size-13"
            onClick={download}
            disabled={image.status !== "ready"}
            aria-label={copy.share.download}
          >
            <Icon name="download" />
          </Button>
        </div>
        <div className="mt-2 flex justify-center pb-2">
          <Button variant="secondary" onClick={() => setShareOpen(false)}>
            {copy.share.close}
          </Button>
        </div>
      </Sheet>

      <Sheet
        open={deleteOpen}
        onClose={() => {
          if (deleted) {
            router.replace("/");
            router.refresh();
          } else setDeleteOpen(false);
        }}
        labelledBy="delete-title"
      >
        {deleted ? (
          <>
            <h2 id="delete-title" className="text-h2">
              {copy.deleteFlow.done}
            </h2>
            <div className="mt-6 pb-2">
              <ButtonLink href="/" className="w-full" onClick={() => router.refresh()}>
                {copy.deleteFlow.leave}
              </ButtonLink>
            </div>
          </>
        ) : (
          <>
            <h2 id="delete-title" className="text-h2">
              {copy.deleteFlow.headline}
            </h2>
            <p className="mt-2 text-body text-fg-2">{copy.deleteFlow.body}</p>
            {deleteError ? (
              <p role="alert" className="mt-3 text-caption text-fg">
                {deleteError}
              </p>
            ) : null}
            <div className="mt-6 flex flex-col gap-2 pb-2">
              <Button onClick={confirmDelete} loading={deleting}>
                {copy.deleteFlow.confirm}
              </Button>
              <Button variant="secondary" onClick={() => setDeleteOpen(false)} disabled={deleting}>
                {copy.deleteFlow.cancel}
              </Button>
            </div>
          </>
        )}
      </Sheet>
    </div>
  );
}
