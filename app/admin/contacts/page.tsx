import { AdminGate } from "@/app/admin/_components/AdminGate";
import { ContactsList } from "@/app/admin/contacts/_components/ContactsList";

export default function AdminContactsPage() {
  return (
    <AdminGate>
      <ContactsList />
    </AdminGate>
  );
}

