"use client";
import { useEffect, useRef, useState } from "react";

export default function JourneyVideo({ progress, onError }: { progress: number; onError?: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [mobile, setMobile] = useState<boolean | null>(null);
  const [reduced, setReduced] = useState(false);
  const [load, setLoad] = useState(false);
  const [canPlay, setCanPlay] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { setMobile(mq.matches); setReduced(rm.matches); setCanPlay(false); };
    update();
    mq.addEventListener("change", update);
    rm.addEventListener("change", update);
    const idle = typeof window.requestIdleCallback === "function"
      ? window.requestIdleCallback(() => setLoad(true), { timeout: 1500 })
      : window.setTimeout(() => setLoad(true), 300);
    return () => {
      mq.removeEventListener("change", update);
      rm.removeEventListener("change", update);
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle as number);
      window.clearTimeout(idle as number);
    };
  }, []);

  const poster = mobile ? "/video/poster-mobile.jpg" : "/video/poster-desktop.jpg";
  const src = mobile ? "/video/journey-mobile.mp4" : "/video/journey-desktop.mp4";

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduced || !load) return;
    video.pause();
    if (!Number.isFinite(video.duration) || video.duration <= 0) return;
    const startOffset = 1.2 / video.duration;
    const mapped = startOffset + Math.min(1, Math.max(0, progress)) * (1 - startOffset);
    const target = mapped * (video.duration - 0.05);
    if (Math.abs(video.currentTime - target) > 1 / 48) {
      try { video.currentTime = target; } catch { /* settling */ }
    }
  }, [progress, load, reduced, mobile, canPlay]);

  if (reduced) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="journey-video journey-poster" src={poster} alt="" aria-hidden="true" />;
  }
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {!canPlay && <img className="journey-video journey-poster" src={poster} alt="" aria-hidden="true" />}
      <video
        ref={videoRef}
        className="journey-video"
        src={load && mobile !== null ? src : undefined}
        poster={poster}
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        onCanPlay={() => setCanPlay(true)}
        onLoadedMetadata={() => videoRef.current?.pause()}
        onError={onError}
      />
    </>
  );
}
