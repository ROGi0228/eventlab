import { Hero } from "@/components/sections/Hero";
import { UpcomingEvents } from "@/components/sections/UpcomingEvents";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Gallery } from "@/components/sections/Gallery";
// import { WhyUs } from "@/components/sections/WhyUs";
import { CtaBanner } from "@/components/sections/CtaBanner";

export default function Home() {
  return (
    <main className="flex-1 bg-bg">
      <Hero />
      <UpcomingEvents />
      <HowItWorks />
      <Gallery />
      {/* <WhyUs /> */}
      <CtaBanner />
    </main>
  );
}
