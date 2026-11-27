"use client";
import { useState } from "react";
import Image from "next/image";

export default function ProductGallery({ images = [], name, start = 0 }) {
  const [i, setI] = useState(start);
  if (!images.length) return <div className="aspect-square rounded-2xl bg-paper" />;
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-paper">
        <Image src={images[i].url} alt={name} fill priority sizes="(min-width:1024px) 45vw, 100vw" className="object-contain p-6" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((img, n) => (
            <button key={img.url} onClick={() => setI(n)} aria-label={`Show image ${n + 1}`} aria-current={n === i}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-paper ring-2 ${n === i ? "ring-gold" : "ring-transparent"}`}>
              <Image src={img.url} alt="" fill sizes="80px" className="object-contain p-1" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
