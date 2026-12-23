import { redirect } from "next/navigation";

// The Cloudflare front Worker serves the business homepage at /.
export default function StoreEntry(){ redirect("/nfc"); }
