"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const HomeFeatureStrip = dynamic(() => import("@/components/home/HomeFeatureStrip"));
const FeaturedInvitations = dynamic(() => import("@/components/home/FeaturedInvitations"));
const HowItWorks = dynamic(() => import("@/components/home/HowItWorks"));
const CustomDesignCTA = dynamic(() => import("@/components/home/CustomDesignCTA"));

function DeferredBlock({ Component, className }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const observer = new globalThis.IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setReady(true);
      observer.disconnect();
    }, { rootMargin: "250px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={`home-lazy-slot ${className}`}>{ready ? <Component /> : <span aria-hidden="true" />}</div>;
}

export default function HomeDeferredContent() {
  return <>
    <DeferredBlock Component={HomeFeatureStrip} className="home-lazy-slot--occasions" />
    <DeferredBlock Component={FeaturedInvitations} className="home-lazy-slot--collection" />
    <DeferredBlock Component={HowItWorks} className="home-lazy-slot--process" />
    <DeferredBlock Component={CustomDesignCTA} className="home-lazy-slot--custom" />
  </>;
}
