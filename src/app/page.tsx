import ClientShell from "@/components/ClientShell";
import Nav from "@/components/sections/Nav";
import Hero from "@/components/sections/Hero";
import Services from "@/components/sections/Services";
import Work from "@/components/sections/Work";
import Process from "@/components/sections/Process";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <div id="sb-root" className="relative">
      <ClientShell />
      <Nav />
      <main>
        <Hero />
        <Work />
        <Services />
        <Process />
        <Contact />
      </main>
    </div>
  );
}
