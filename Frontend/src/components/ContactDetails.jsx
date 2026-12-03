import { Clock, Mail, MapPin, Phone } from "lucide-react";

export default function ContactDetails({ company }) {
  const row = "flex gap-3";
  const icon = "mt-1 shrink-0 text-gold-deep";
  return (
    <ul className="space-y-4">
      <li className={row}><MapPin size={20} className={icon} /><span>{company.address}</span></li>
      <li className={row}><Phone size={20} className={icon} />
        <a href={`tel:${company.phone.replace(/\s/g, "")}`} className="hover:text-gold-deep">{company.phone}</a></li>
      <li className={row}><Mail size={20} className={icon} />
        <a href={`mailto:${company.email}`} className="break-all hover:text-gold-deep">{company.email}</a></li>
      <li className={row}><Clock size={20} className={icon} /><span>{company.hours}</span></li>
    </ul>
  );
}
