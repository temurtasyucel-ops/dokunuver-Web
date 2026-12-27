import { redirect } from "next/navigation";

// The public Worker handles /nfc. Standalone Next.js installations use the same page.
export default function CardInfo() {
  redirect("https://dokunuver.com.tr/nfc");
}
