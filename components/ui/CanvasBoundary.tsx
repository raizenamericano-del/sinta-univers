'use client';

import { Component, type ReactNode } from 'react';

/**
 * Kalau WebGL tidak tersedia (device lama / GPU diblokir), jangan crash:
 * tampilkan langit berbintang CSS sebagai fallback supaya cerita tetap jalan.
 */
export class CanvasBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode },
  { failed: boolean }
> {
  constructor(props: { children: ReactNode; fallback?: ReactNode }) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    if (process.env.NODE_ENV !== 'production') {
      // eslint-disable-next-line no-console
      console.warn('[sinta] render 3D gagal, memakai fallback CSS:', error);
    }
  }

  render() {
    if (this.state.failed) {
      return (
        this.props.fallback ?? (
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#2a1150_0%,#0d0620_48%,#06030d_100%)]" />
            <div className="css-stars absolute inset-0 opacity-80" />
            <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blush/20 blur-[90px]" />
          </div>
        )
      );
    }
    return this.props.children;
  }
}
