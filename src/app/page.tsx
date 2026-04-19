import { getSessionUserId } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Home(): Promise<never> {
  const userId = await getSessionUserId();
  if (!userId) redirect("/auth");
  redirect("/dashboard");
}
