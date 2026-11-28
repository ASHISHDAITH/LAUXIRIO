"use client";

import { useEffect, useState } from "react";
import { business } from "@/config/business";

export default function Preloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 850);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;
  return (
    <div className="preloader" aria-hidden="true">
      <span>{business.name}</span>
      <i />
    </div>
  );
}
