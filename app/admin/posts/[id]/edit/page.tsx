import { AdminGate } from "@/app/admin/_components/AdminGate";
import { PostEditor } from "@/app/admin/posts/_components/PostEditor";

export default function EditPostPage({ params }: { params: { id: string } }) {
  return (
    <AdminGate>
      <PostEditor mode="edit" id={params.id} />
    </AdminGate>
  );
}

