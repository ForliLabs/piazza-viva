import Image from "next/image";

type EventHeroImageProps = {
  imageUrl: string | null | undefined;
  fallbackImage: string;
  imageAlt: string;
  gradient: string;
  sizes: string;
  /** "mobile" renders with lg:hidden, "desktop" renders with hidden lg:block */
  variant: "mobile" | "desktop";
};

export default function EventHeroImage({
  imageUrl,
  fallbackImage,
  imageAlt,
  gradient,
  sizes,
  variant,
}: EventHeroImageProps) {
  const isMobile = variant === "mobile";

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br text-white shadow-lg ${gradient} ${
        isMobile
          ? "rounded-[28px] lg:hidden"
          : "hidden rounded-[36px] p-8 lg:block"
      }`}
      style={isMobile ? { minHeight: "180px" } : undefined}
    >
      <div className="absolute inset-0">
        <Image
          src={imageUrl || fallbackImage}
          alt={imageAlt}
          fill
          sizes={sizes}
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>
      <div className={`relative z-10 ${isMobile ? "p-5" : ""}`}>
        <p className="text-sm uppercase tracking-[0.3em] text-white/70">Atmosfera</p>
        <p className={`font-semibold leading-tight ${isMobile ? "mt-2 text-xl" : "mt-4 text-3xl"}`}>
          {imageAlt}
        </p>
        {!isMobile && (
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/80">
            Un&apos;anteprima visiva per immaginare il momento prima ancora di arrivare sul posto.
          </p>
        )}
      </div>
    </div>
  );
}
