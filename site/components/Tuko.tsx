import Image from "next/image";

export type TukoPose = "welcomewave" | "listening" | "curious" | "generation" | "correct";

type TukoProps = { pose: TukoPose; className?: string; size?: number; priority?: boolean };

/** Decorative Tuko artwork (transparent WebP, 560px). */
export function Tuko({ pose, className, size = 280, priority = false }: TukoProps) {
  return (
    <Image
      className={className}
      src={`/assets/tuko/${pose}.webp`}
      alt=""
      width={size}
      height={size}
      sizes={`${size}px`}
      priority={priority}
    />
  );
}
