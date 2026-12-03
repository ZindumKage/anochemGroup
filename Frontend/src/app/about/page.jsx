import Link from "next/link";
import { getAbout } from "@/lib/api";
import { getSite } from "@/lib/site";
import { BrandCards } from "@/components/HomeSections";
import ContactDetails from "@/components/ContactDetails";

export async function generateMetadata() {
  const [about, { company }] = await Promise.all([getAbout(), getSite()]);
  return { title: about.seoTitle || about.title, description: about.seoDescription || company.about.slice(0, 155) };
}

export default async function AboutPage() {
  const [about, { company, brands }] = await Promise.all([getAbout(), getSite()]);

  return (
    <>
      <section className="bg-black text-white">
        <div className="mx-auto max-w-4xl px-5 py-16">
          <h1 className="text-4xl font-extrabold sm:text-6xl">{about.title}</h1>
          <p className="mt-6 text-xl leading-relaxed text-white/75">{about.intro || company.about}</p>
        </div>
      </section>

      {about.sections.length > 0 && (
        <section className="mx-auto max-w-4xl space-y-12 px-5 py-16">
          {about.sections.map((s) => (
            <article key={s.heading}>
              <h2 className="text-2xl font-bold sm:text-3xl">{s.heading}</h2>
              {String(s.body ?? "").split(/\n{2,}/).map((p, i) => (
                <p key={i} className="mt-4 text-lg leading-relaxed text-black/70">{p}</p>
              ))}
            </article>
          ))}
        </section>
      )}

      <BrandCards brands={brands} />

      <section className="bg-gold-soft">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Visit or reach us</h2>
            <div className="mt-6"><ContactDetails company={company} /></div>
          </div>
          <Link href="/contact" className="justify-self-start rounded-full bg-black px-8 py-3.5 font-semibold text-white transition hover:bg-gold hover:text-black">
            Send us a message
          </Link>
        </div>
      </section>
    </>
  );
}
