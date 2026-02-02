import { AdminGate } from "@/app/admin/_components/AdminGate";
import { ProfileEditor } from "@/app/admin/profile/_components/ProfileEditor";

export default function AdminProfilePage() {
  return (
    <AdminGate>
      <ProfileEditor />
    </AdminGate>
  );
}

