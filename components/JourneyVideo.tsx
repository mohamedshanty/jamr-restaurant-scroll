"use client";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

export type JourneyVideoHandle = { setProgress: (p: number) => void };

const JourneyVideo = forwardRef<JourneyVideoHandle, { onError?: () => void }>(
  function JourneyVideo({ onError }, ref) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const progressRef = useRef(0);
    const [mobile, setMobile] = useState<boolean | null>(null);
    const [reduced, setReduced] = useState(false);
    const [load, setLoad] = useState(false);
    const [canPlay, setCanPlay] = useState(false);
    const [blobSrc, setBlobSrc] = useState<string | null>(null);

    const pendingRef = useRef<number | null>(null);
    // سيك واحد بكل مرة: لما الفيديو لسا بيدوّر على فريم، بنحفظ آخر هدف وبنطبقه بعد ما يخلص
    const seekTo = (target: number) => {
      const video = videoRef.current;
      if (!video) return;
      if (video.seeking) { pendingRef.current = target; return; }
      if (Math.abs(video.currentTime - target) > 1 / 30) {
        try { video.currentTime = target; } catch { /* settling */ }
      }
    };
    const applyProgress = () => {
      const video = videoRef.current;
      if (!video) return;
      if (!video.paused) video.pause();
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      const p = Math.min(1, Math.max(0, progressRef.current));
      seekTo(p * (video.duration - 0.05));
    };
    const onSeeked = () => {
      const t = pendingRef.current;
      pendingRef.current = null;
      if (t !== null) seekTo(t);
    };

    useImperativeHandle(ref, () => ({
      setProgress: (p: number) => { progressRef.current = p; applyProgress(); },
    }));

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

    // ننزّل الفيديو كامل مرة وحدة ونشغّله من الذاكرة، عشان السكرول ما يستنى النت مع كل فريم
    useEffect(() => {
      if (!load || mobile === null || reduced) return;
      let url: string | null = null;
      let cancelled = false;
      setBlobSrc(null);
      setCanPlay(false);
      fetch(src)
        .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); })
        .then((b) => { if (cancelled) return; url = URL.createObjectURL(b); setBlobSrc(url); })
        .catch(() => { if (!cancelled) setBlobSrc(src); });
      return () => { cancelled = true; if (url) URL.revokeObjectURL(url); };
    }, [load, mobile, reduced, src]);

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
          src={blobSrc ?? undefined}
          poster={poster}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          onCanPlay={() => { setCanPlay(true); applyProgress(); }}
          onLoadedMetadata={applyProgress}
          onSeeked={onSeeked}
          onError={onError}
        />
      </>
    );
  }
);

export default JourneyVideo;
