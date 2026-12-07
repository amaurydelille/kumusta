import Image from "next/image";

type PhoneProps = { src: string; alt: string; priority?: boolean };

/** An app screenshot inside a CSS iPhone frame. Screens are 1206×2622 captures. */
export function Phone({ src, alt, priority = false }: PhoneProps) {
  return (
    <div className="phone">
      <Image src={src} alt={alt} width={550} height={1196} sizes="(max-width: 520px) 240px, 290px" priority={priority} />
    </div>
  );
}
