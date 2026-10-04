import Image from "next/image";

export default function TemplatePreview({ template }) {
  return (
    <div className="mx-auto w-full max-w-[21rem] overflow-hidden rounded-2xl bg-linen p-2 shadow-[0_14px_32px_rgba(108,28,55,.1)] sm:max-w-xs sm:p-3 lg:max-w-none">
      <Image
        src={template.thumbnail}
        alt={template.previewAlt}
        width={760}
        height={980}
        priority
        className="aspect-[4/5] h-auto w-full rounded-md object-cover"
        sizes="(min-width: 1024px) 38vw, (min-width: 640px) 20rem, (max-width: 639px) 21rem, 17rem"
      />
    </div>
  );
}
