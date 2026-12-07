import { permanentRedirect } from "next/navigation";

export default function UpdatesRedirectPage() {
  permanentRedirect("/blog");
}
