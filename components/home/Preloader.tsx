"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function Preloader() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setHidden(true), 1400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className={`preloader${hidden ? " hidden" : ""}`} id="preloader" aria-hidden="true">
      <Image
        src="/images/logo.png"
        alt=""
        width={100}
        height={100}
        className="preloader-logo"
        priority
      />
      <div className="preloader-bar">
        <div className="preloader-bar-fill" />
      </div>
    </div>
  );
}
