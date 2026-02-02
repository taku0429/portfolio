import { AdminGate } from "@/app/admin/_components/AdminGate";
import { PostEditor } from "@/app/admin/posts/_components/PostEditor";

export default function NewPostPage() {
  return (
    <AdminGate>
      <PostEditor mode="new" />
    </AdminGate>
  );
}

