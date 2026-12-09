"use client";

import { useState } from "react";
import Icon from "./Icons";

// Shows a product image. If the link is broken it shows a grey placeholder instead.
export default function ProductImage({ src, alt, className = "" }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-zinc-100 text-zinc-300 ${className}`}>
        <Icon name="box" className="h-8 w-8" />
      </div>
    );
  }

  return (
    // Product images come from any website, so a normal <img> is used instead of next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} onError={() => setFailed(true)} className={`object-cover ${className}`} />
  );
}
