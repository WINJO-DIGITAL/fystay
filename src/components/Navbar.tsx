import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { UserMenu } from "@/components/UserMenu";
import { GuestMenu } from "@/components/GuestMenu";
import { NavbarChrome } from "@/components/NavbarChrome";
import { HeaderBar } from "@/components/HeaderBar";

export async function Navbar() {
  const session = await auth();
  const unreadMessageCount = session?.user
    ? await prisma.message.count({
        where: {
          senderId: { not: session.user.id },
          readAt: null,
          conversation: { OR: [{ guestId: session.user.id }, { hostId: session.user.id }] },
        },
      })
    : 0;

  return (
    <NavbarChrome>
      <HeaderBar
        account={
          <nav aria-label="Account" className="flex items-center gap-5">
            {/* Where a would-be host starts, in plain sight from a tablet up
                (it's also in the account menu and the footer). Hosts and
                admins already have their dashboard in the menu. */}
            {(!session?.user || session.user.role === "GUEST") && (
              <Link
                href="/host"
                className="focus-ring hidden rounded-sm text-sm font-medium text-stone-700 underline-offset-4 hover:text-brand-700 hover:underline md:block"
              >
                List your property
              </Link>
            )}
            {session?.user ? (
              <UserMenu
                name={session.user.name ?? "Account"}
                role={session.user.role}
                unreadMessageCount={unreadMessageCount}
              />
            ) : (
              <GuestMenu />
            )}
          </nav>
        }
      />
    </NavbarChrome>
  );
}
