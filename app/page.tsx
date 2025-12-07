"use client";

import Demo from "@/components/Demo";
import FileUpload from "@/components/FileUpload";
import { SparklesIcon } from "@/components/MyIcons";
import { DemoModes } from "@/types";
import { useState } from "react";

export default function Home() {
  const [demoMode, setDemoMode] = useState<DemoModes>("idle");
  return (
    <div className="flex flex-col items-center justify-center font-sans">
      <header className="top-0 left-0 p-4 w-full flex items-center gap-2">
        <SparklesIcon className="w-6 h-6 text-emerald-500" />
        <span className="font-bold text-xl text-slate-700">FinSavvy AI</span>
      </header>
      {demoMode == "idle" && (
        <div className="w-full">
          <FileUpload />
        </div>
      )}
      <Demo demoMode={demoMode} setDemoMode={setDemoMode} />
    </div>
  );
}
