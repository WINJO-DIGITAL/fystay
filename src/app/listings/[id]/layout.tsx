import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// The loading.tsx in this folder starts streaming the response before the
// page runs, so a notFound() in the page can no longer change the status
// code: a missing listing answered 200 with the "We can't find that page"
// message. This layout sits above that loading boundary, so deciding here
// lets those requests return a real 404 with the same message.
//
// The rules match the page: a missing listing is a 404 for everyone, and an
// unpublished listing is a 404 unless the viewer is its own host (once they
// have access) or an FYStay admin, who see it as a private preview.
export default async function ListingLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await prisma.listing.findUnique({
    where: { id },
    select: { published: true, hostId: true, hostInvitationId: true },
  });
  if (!listing) notFound();
  if (!listing.published) {
    const session = await auth();
    const isOwnHost = session?.user?.id === listing.hostId && !listing.hostInvitationId;
    if (!isOwnHost && session?.user?.role !== "ADMIN") notFound();
  }
  return children;
}
