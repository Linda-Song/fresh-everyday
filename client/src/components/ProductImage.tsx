import { useState } from "react";
import { productImage } from "../data/productImage";

type Props = {
  name: string;
  fallback: string;
};

export default function ProductImage({ name, fallback }: Props) {
  const src = productImage(name);
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex h-40 items-center justify-center overflow-hidden rounded-lg bg-[#fdf3d3] text-5xl">
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        fallback
      )}
    </div>
  );
}
