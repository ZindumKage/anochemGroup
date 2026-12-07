import Link from "next/link";
import { FaFacebookF, FaXTwitter, FaYoutube, FaInstagram, FaPinterestP } from "react-icons/fa6";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { getSite } from "@/lib/site";

const SOCIAL_ICONS = [
  { key: "facebook", label: "Facebook", Icon: FaFacebookF },
  { key: "twitter", label: "X (Twitter)", Icon: FaXTwitter },
  { key: "youtube", label: "YouTube", Icon: FaYoutube },
  { key: "instagram", label: "Instagram", Icon: FaInstagram },
  { key: "pinterest", label: "Pinterest", Icon: FaPinterestP },
];

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About us" },
  { href: "/products", label: "Products" },
  { href: "/contact", label: "Contact us" },
];

export default async function Footer() {
  const { company: COMPANY } = await getSite();
  const isUrl = (u) => /^https?:\/\//i.test(u ?? ""); // only real web links become clickable
  const socials = SOCIAL_ICONS.filter((s) => isUrl(COMPANY.socials[s.key]));
  const row = "flex justify-center gap-3 md:justify-start";
  const icon = "mt-1 shrink-0 text-gold";

  return (
    <footer className="bg-black text-white/70">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 text-center md:grid-cols-[1.4fr_1.4fr_0.8fr] md:py-14 md:text-left">
        <section>
          <h2 className="font-display text-xl font-bold text-gold">About us</h2>
          <p className="mx-auto mt-4 max-w-sm leading-relaxed md:mx-0">{COMPANY.about}</p>
          {socials.length > 0 && (
            <ul className="mt-6 flex justify-center gap-3 md:justify-start">
              {socials.map(({ key, label, Icon }) => (
                <li key={key}>
                  <a href={COMPANY.socials[key]} aria-label={label} target="_blank" rel="noopener noreferrer"
                     className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-gold hover:text-black">
                    <Icon size={16} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-gold">Address</h2>
          <ul className="mt-4 space-y-3">
            <li className={row}><MapPin size={18} className={icon} /><span>{COMPANY.address}</span></li>
            <li className={row}><Phone size={18} className={icon} />
              <a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`} className="hover:text-gold">{COMPANY.phone}</a></li>
            <li className={row}><Mail size={18} className={icon} />
              <a href={`mailto:${COMPANY.email}`} className="break-all hover:text-gold">{COMPANY.email}</a></li>
            <li className={row}><Clock size={18} className={icon} /><span>Opening hours: {COMPANY.hours}</span></li>
          </ul>
        </section>

        <nav aria-label="Footer">
          <h2 className="font-display text-xl font-bold text-gold">Useful info</h2>
          <ul className="mt-4 space-y-3">
            {LINKS.map((l) => (
              <li key={l.href}><Link href={l.href} className="hover:text-gold">{l.label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-sm text-white/50">
        &copy; {new Date().getFullYear()} {COMPANY.name}. All rights reserved.
      </div>
    </footer>
  );
}
