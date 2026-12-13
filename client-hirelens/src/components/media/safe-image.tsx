import type React from "react";
import { useState } from "react";

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  fallbackSrc: string;
  alt: string;
  height: number | string;
  width: number | string;
}

export function SafeImage({
  src,
  fallbackSrc,
  alt,
  height,
  width,
  ...rest
}: SafeImageProps) {
  return (
    <SafeImageInner
      alt={alt}
      fallbackSrc={fallbackSrc}
      height={height}
      key={src}
      src={src}
      width={width}
      {...rest}
    />
  );
}

function SafeImageInner({
  src,
  fallbackSrc,
  alt,
  height,
  width,
  ...rest
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  return (
    <img
      {...rest}
      alt={alt}
      height={height}
      onError={() => setFailed(true)}
      src={failed ? fallbackSrc : src}
      width={width}
    />
  );
}
