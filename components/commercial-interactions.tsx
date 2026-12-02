'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { emitCommercialEvent, type CommercialEvent } from '@/lib/commercial-events';

type ClientEvent = Parameters<typeof emitCommercialEvent>[0];
type DemoPlacement = Extract<CommercialEvent, { name: 'demo_click' }>['placement'];

export function DemoLink({ placement, ...props }: Omit<ComponentProps<typeof Link>, 'href'> & { placement: DemoPlacement }) {
  return <Link {...props} href="/demo" onClick={() => emitCommercialEvent({ name: 'demo_click', placement })} />;
}

export function PurchaseLink({ href }: { href: string }) {
  return (
    <a className="button button-primary" href={href} onClick={() => emitCommercialEvent({ name: 'purchase_click' })}>
      Comprar FinanceMortgage
    </a>
  );
}

export function TrackPage({ name }: { name: 'landing_view' | 'activation_start' }) {
  const tracked = useRef(false);
  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    emitCommercialEvent({ name });
  }, [name]);
  return null;
}

export function TrackVisibility({ id, event }: { id: string; event: ClientEvent }) {
  const tracked = useRef(false);
  useEffect(() => {
    const element = document.getElementById(id);
    if (!element || tracked.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || tracked.current) return;
      tracked.current = true;
      emitCommercialEvent(event);
      observer.disconnect();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [id, event]);
  return null;
}

export function ScrollReveals() {
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('reveal-visible');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.15 });

    document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  return null;
}

export function DemoVideo({
  sources,
  poster,
  controls = true,
  fallback
}: {
  sources: { src: string; type: string }[];
  poster: string;
  controls?: boolean;
  fallback: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const video = useRef<HTMLVideoElement>(null);
  const tracked = useRef(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReducedMotion(preference.matches);
      if (preference.matches) video.current?.pause();
    };
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const player = video.current;
    if (reducedMotion || !player) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void player.play().catch(() => {});
      else player.pause();
    }, { threshold: 0.25 });
    observer.observe(player);
    return () => observer.disconnect();
  }, [reducedMotion]);

  if (!sources.length || failed) return fallback;

  return (
    <video
      ref={video}
      className="demo-video"
      aria-label="Video de demostración de FinanceMortgage"
      poster={poster}
      muted
      loop
      playsInline
      controls={controls || reducedMotion}
      preload="none"
      onError={() => setFailed(true)}
      onPlay={() => {
        if (tracked.current) return;
        tracked.current = true;
        emitCommercialEvent({ name: 'video_play' });
      }}
    >
      {sources.map(({ src, type }, index) => (
        <source key={src} src={src} type={type} onError={index === sources.length - 1 ? () => setFailed(true) : undefined} />
      ))}
    </video>
  );
}
