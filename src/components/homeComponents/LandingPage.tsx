"use client";
import StarVendors from "@/components/homeComponents/StarVendors";
import Pricing from "@/components/homeComponents/Pricing";
import MainButton from "@/components/commonComponents/MainButton";
import Navbar from "@/components/commonComponents/Navbar";
import HowItWorks from "@/components/homeComponents/HowItWorks";
import RotatingService from "@/components/homeComponents/RotatingService";
import Image from "next/image";
import { useEffect } from "react";
import { useServiceStore } from "@/store/serviceStore";
import { ROUTES } from "@/config/routes";
import { useT } from "@/i18n";

export default function LandingPage() {
  const t = useT();
  useEffect(() => {
    useServiceStore.getState().deleteAllService();
  }, []);

  return (
    <main>
      <Navbar />
      <div
        id="mainContainer"
        className="relative isolate flex flex-col justify-center items-center mx-auto min-h-screen py-24 text-center text-white"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 overflow-hidden"
        >
          <Image
            src="/bgImage/backgroundimage.webp"
            alt=""
            fill
            priority
            className="object-cover scale-105 blur-sm brightness-30"
            sizes="100vw"
          />
        </div>

        {/* No entrance fade: the headline and button must show before (or without) scripts (TASK-99). */}
        <div
          className="relative z-10 flex flex-col xl:w-1/2 items-center mx-auto text-center text-white"
        >
          <h1 className="libre-font text-[clamp(1.5rem,7vw,2.25rem)] xl:text-[54px] leading-tight mb-8 font-light tracking-tighter">
            {/* Screen readers get one plain sentence; the rotating words are visual only (WCAG 1.3.1). */}
            <span className="sr-only">{`${t.landing.heroBefore} ${t.landing.heroService} ${t.landing.heroAfter}`}</span>
            <span aria-hidden="true">
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                {t.landing.heroBefore} <RotatingService />
              </span>
              <span className="block">{t.landing.heroAfter}</span>
            </span>
          </h1>
          <p className="text-[20px] w-3/4 leading-7 mb-8 font-light tracking-tight">
            {t.landing.heroText}
          </p>
          <div className="flex flex-row gap-2 mb-2">
            {/* Light on the dark photo, so it reads as the main action rather than a disabled one (TASK-99). */}
            <MainButton href={ROUTES.login} className="border-white bg-(--background) text-(--positive-tertiary) hover:bg-white focus-visible:outline-white">
              {t.landing.startPlanning}
            </MainButton>
          </div>
          <p>{t.landing.heroMeta}</p>
        </div>
      </div>
      <StarVendors />
      <HowItWorks />
      <Pricing />
    </main>
  );
}
