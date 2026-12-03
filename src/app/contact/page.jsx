import ContactForm from "@/components/ContactForm";
import ContactDetails from "@/components/ContactDetails";
import { getSite } from "@/lib/site";

export const metadata = { title: "Contact us" };

export default async function ContactPage({ searchParams }) {
  const { product } = await searchParams;
  const { company } = await getSite();
  const subject = typeof product === "string" ? product.slice(0, 120) : "";

  return (
    <>
      <section className="bg-black text-white">
        <div className="mx-auto max-w-7xl px-5 py-14">
          <h1 className="text-4xl font-extrabold sm:text-5xl">Contact us</h1>
          <p className="mt-3 max-w-xl text-white/70">Questions about a product, an order or distribution? Send us a message, call or email.</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-14 lg:grid-cols-[1.3fr_1fr]">
        <ContactForm product={subject} />
        <aside>
          <h2 className="text-2xl font-bold">{company.name}</h2>
          <div className="mt-6"><ContactDetails company={company} /></div>
        </aside>
      </section>
    </>
  );
}
