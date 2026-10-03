import Button from "@/components/ui/Button";

export default function LivePreviewButton({ template, className = "" }) {
  return (
    <Button
      href={`/demo/${template.id}`}
      target="_blank"
      rel="noopener noreferrer"
      variant="outline"
      className={className}
    >
      View Live Demo
    </Button>
  );
}
