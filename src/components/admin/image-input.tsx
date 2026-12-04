import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { mediaPathFor, mediaUrl, validateImage, type MediaFolder } from "@/lib/media";
import { cn } from "@/lib/utils";

export function ImageInput({
  value,
  onChange,
  folder,
  aspect = "aspect-square",
}: {
  value: string;
  onChange: (url: string) => void;
  folder: MediaFolder;
  aspect?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function upload(file: File) {
    const err = validateImage(file);
    if (err) return void toast.error(err);
    const path = mediaPathFor(folder, crypto.randomUUID(), file.type);
    if (!path) return;
    setUploading(true);
    const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type });
    setUploading(false);
    if (error) return void toast.error("No se pudo subir la imagen");
    onChange(mediaUrl(path));
  }

  return (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={() => ref.current?.click()}
        className={cn("relative w-28 shrink-0 overflow-hidden rounded-lg border border-dashed bg-surface hover:border-primary", aspect)}
        aria-label="Subir imagen"
      >
        {value ? (
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full flex-col items-center justify-center gap-1 text-xs text-muted-foreground">
            <ImagePlus className="h-6 w-6" /> Subir
          </span>
        )}
        {uploading && (
          <span className="absolute inset-0 flex items-center justify-center bg-background/70"><Loader2 className="h-6 w-6 animate-spin" /></span>
        )}
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Button type="button" variant="surface" size="sm" onClick={() => ref.current?.click()} disabled={uploading}>
          <ImagePlus /> {value ? "Cambiar imagen" : "Subir desde el equipo"}
        </Button>
        <Input placeholder="…o pegá un enlace de imagen" value={value} onChange={(e) => onChange(e.target.value)} />
        {value && (
          <Button type="button" variant="ghost" size="sm" className="self-start text-destructive" onClick={() => onChange("")}>
            <Trash2 /> Quitar imagen
          </Button>
        )}
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void upload(f);
        }}
      />
    </div>
  );
}
