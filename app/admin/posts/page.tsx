import { AdminGate } from "@/app/admin/_components/AdminGate";
import { PostsList } from "@/app/admin/posts/_components/PostsList";

export default function AdminPostsPage() {
  return (
    <AdminGate>
      <PostsList />
    </AdminGate>
  );
}

