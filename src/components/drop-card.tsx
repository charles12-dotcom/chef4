import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface DropCardProps {
  title: string;
  remaining: number;
  capacity: number;
  deliveryWindow: string;
  price: number;
  image?: string;
  className?: string;
}

export function DropCard({
  title,
  remaining,
  capacity,
  deliveryWindow,
  price,
  image,
  className,
}: DropCardProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-white shadow-lg",
        className,
      )}
    >
      {image && (
        <div className="relative h-40">
          <img
            src={image}
            alt={title}
            className="h-full w-full object-cover"
          />
          <div className="absolute left-3 top-3">
            <Badge variant="primary">Live drop</Badge>
          </div>
        </div>
      )}
      <div className="p-5">
        <h3 className="text-lg font-bold text-foreground">{title}</h3>
        <div className="mt-3 flex items-center gap-2 font-mono text-sm text-muted-foreground">
          <span>{remaining} of {capacity} left</span>
          <span aria-hidden>·</span>
          <span>{deliveryWindow}</span>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xl font-black text-foreground">${price}</span>
          <Button size="sm">Book</Button>
        </div>
      </div>
    </div>
  );
}

export default DropCard;