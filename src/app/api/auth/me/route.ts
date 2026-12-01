import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { cols } from "@/lib/db";

export async function GET() {
  const user = await currentUser();

  if (!user) {
    return NextResponse.json({ ok: false, user: null }, { status: 401 });
  }

  const { subscriptions, orders } = await cols();
  const [activeSub, orderCount] = await Promise.all([
    subscriptions.findOne({ fanId: user._id }),
    orders.countDocuments({ fanId: user._id }),
  ]);

  const isPlus =
    Boolean(user.isCHEF4PlusMember) ||
    Boolean(activeSub && activeSub.periodEnd > new Date());

  return NextResponse.json({
    ok: true,
    user: {
      id: user._id.toHexString(),
      email: user.email,
      fullName: user.fullName ?? user.name ?? "",
      phone: user.phone ?? "",
      role: user.role,
      country: user.country,
      isCHEF4PlusMember: isPlus,
      savedAddresses: user.savedAddresses ?? [],
      preferences: user.preferences ?? {
        emailNotifications: true,
        smsNotifications: false,
        pushNotifications: true,
      },
      orderCount,
      createdAt: user.createdAt,
    },
  });
}
