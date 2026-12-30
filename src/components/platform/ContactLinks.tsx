import { Mail, MessageCircle, Phone } from "lucide-react";

import { telLink, whatsAppLink } from "@/lib/contact";

/** Ways to reach someone, each opening the right app. */
export default function ContactLinks({ email, name, phone }: { email: string; name: string; phone?: string }) {
  return (
    <span className="contact-links">
      <a aria-label={`Email ${name}`} className="btn btn-small btn-outline" href={`mailto:${email}`}><Mail aria-hidden="true" size={17} /> Email</a>
      {phone && <a aria-label={`WhatsApp ${name}`} className="btn btn-small btn-outline" href={whatsAppLink(phone)} rel="noreferrer" target="_blank"><MessageCircle aria-hidden="true" size={17} /> WhatsApp</a>}
      {phone && <a aria-label={`Call ${name}`} className="btn btn-small btn-outline" href={telLink(phone)}><Phone aria-hidden="true" size={17} /> Call</a>}
    </span>
  );
}
