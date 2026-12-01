import { FaWhatsapp } from "react-icons/fa6";
import { getSite } from "@/lib/site";

export default async function WhatsAppButton() {
  const { company } = await getSite();
  const number = (company.whatsapp || company.phone).replace(/\D/g, "");
  return (
    <a href={`https://wa.me/${number}`} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
       className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 font-semibold text-black shadow-lg transition hover:scale-105">
      <FaWhatsapp size={22} /><span className="hidden sm:inline">Chat with us</span>
    </a>
  );
}
