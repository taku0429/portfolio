import { Reveal } from "@/app/_components/Reveal";
import { ProfileTabs } from "@/app/profile/_components/ProfileTabs";
import { getProfileData } from "@/lib/profile/server";

export default async function ProfilePage() {
  const profile = await getProfileData();
  return (
    <section className="grid gap-6">
      <header className="grid gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="text-sm text-black/60 dark:text-white/60">
          自己紹介と対応できることをまとめています。
        </p>
      </header>

      <Reveal>
        {/* Server fetch -> client UI */}
        <ProfileTabs data={profile} />
      </Reveal>
    </section>
  );
}

