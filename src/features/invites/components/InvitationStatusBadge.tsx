import { Badge } from "@/components/ui/badge";
import { InviteStatus } from "@/services/api";

export function InvitationStatusBadge({ status }: { status: InviteStatus }) {
  let variant: "default" | "secondary" | "destructive" | "outline" = "outline";

  switch (status) {
    case 'PENDING':
      variant = 'secondary';
      break;
    case 'ACCEPTED':
      variant = 'default';
      break;
    case 'EXPIRED':
      variant = 'outline';
      break;
    case 'REVOKED':
      variant = 'destructive';
      break;
  }

  return <Badge variant={variant}>{status}</Badge>;
}
