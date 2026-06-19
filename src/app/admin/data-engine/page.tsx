"use client";

import { useState } from "react";
import {
  Map, MapPin, Building2, Crown, CalendarDays, BookOpen,
  Check, ArrowLeft, ArrowRight, type LucideIcon,
} from "lucide-react";

type Step = "state" | "district" | "towns" | "dynasties" | "timeline" | "wikipedia";

const steps: { id: Step; label: string; icon: LucideIcon; description: string }[] = [
  { id: "state", label: "Select State", icon: Map, description: "Choose the Indian state to import data for" },
  { id: "district", label: "Choose District", icon: MapPin, description: "Narrow down to a specific district" },
  { id: "towns", label: "Import Towns", icon: Building2, description: "Fetch and import towns/villages from the region" },
  { id: "dynasties", label: "Dynasties", icon: Crown, description: "Map historical dynasties to the region" },
  { id: "timeline", label: "Timeline Events", icon: CalendarDays, description: "Add key historical events to the timeline" },
  { id: "wikipedia", label: "Wikipedia Import", icon: BookOpen, description: "Extract documented history from Wikipedia" },
];

const indianStates = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Puducherry", "Jammu & Kashmir", "Ladakh",
];

export default function DataEnginePage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [townQuery, setTownQuery] = useState("");
  const [wikipediaQuery, setWikipediaQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const step = steps[currentStep];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      setResult(null);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setResult(null);
    }
  };

  const handleWikipediaImport = async () => {
    if (!wikipediaQuery.trim()) return;
    setIsLoading(true);
    setResult(null);
    try {
      const res = await fetch(`/api/extract?q=${encodeURIComponent(wikipediaQuery)}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(
        `Extracted from Wikipedia:\n\n**${data.title}**\n\n${(data.extract ?? "").slice(0, 600)}...`
      );
    } catch (err: any) {
      setResult(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="eyebrow">Data</p>
        <h1 className="text-2xl font-serif text-teal-900 mt-1">Data Engine</h1>
        <p className="text-sm text-teal-700/70 mt-1">
          Import and enrich heritage data for Indian towns
        </p>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-0 overflow-x-auto pb-2">
        {steps.map((s, i) => (
          <div key={s.id} className="flex items-center">
            <button
              onClick={() => setCurrentStep(i)}
              className={`flex flex-col items-center p-2 rounded-lg transition-all min-w-[72px] ${
                i === currentStep
                  ? "bg-teal-600 text-white"
                  : i < currentStep
                  ? "bg-green-100 text-green-700"
                  : "bg-teal-50 text-teal-500"
              }`}
            >
              <span className="flex h-6 items-center">
                {i < currentStep ? (
                  <Check className="h-5 w-5" strokeWidth={2} />
                ) : (
                  <s.icon className="h-5 w-5" strokeWidth={1.75} />
                )}
              </span>
              <span className="text-xs font-medium mt-0.5 text-center leading-tight">
                {s.label}
              </span>
            </button>
            {i < steps.length - 1 && (
              <div
                className={`w-6 h-0.5 flex-shrink-0 ${
                  i < currentStep ? "bg-green-300" : "bg-teal-200"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-xl border border-teal-100 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
            <step.icon className="h-6 w-6" strokeWidth={1.75} />
          </span>
          <div>
            <h2 className="font-serif text-teal-900 text-lg">{step.label}</h2>
            <p className="text-sm text-teal-700/60">{step.description}</p>
          </div>
        </div>

        {/* Step: Select State */}
        {step.id === "state" && (
          <div>
            <label className="block text-sm font-medium text-teal-800 mb-2">
              Select Indian State
            </label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full max-w-xs px-3 py-2 border border-teal-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
            >
              <option value="">— Select a state —</option>
              {indianStates.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        )}

        {/* Step: District */}
        {step.id === "district" && (
          <div>
            <p className="text-sm text-teal-700 mb-3">
              Selected state: <strong>{selectedState || "None"}</strong>
            </p>
            <label className="block text-sm font-medium text-teal-800 mb-2">
              District name (optional)
            </label>
            <input
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              placeholder="e.g. Pune, Mysuru, Varanasi..."
              className="w-full max-w-xs px-3 py-2 border border-teal-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
        )}

        {/* Step: Import Towns */}
        {step.id === "towns" && (
          <div>
            <div className="bg-teal-50 rounded-lg p-4 mb-4 text-sm text-teal-800">
              <strong>Ready to import:</strong> Towns and villages in{" "}
              <strong>{selectedDistrict || selectedState || "India"}</strong>
            </div>
            <input
              value={townQuery}
              onChange={(e) => setTownQuery(e.target.value)}
              placeholder="Or enter a specific town name..."
              className="w-full max-w-xs px-3 py-2 border border-teal-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 mb-3"
            />
            <button
              className="px-4 py-2 bg-teal-600 text-white text-sm rounded-lg hover:bg-teal-700 transition-colors"
              onClick={() => setResult("Town import queued. Data will be populated from OpenStreetMap and Census databases.")}
            >
              Import Towns
            </button>
          </div>
        )}

        {/* Step: Dynasties */}
        {step.id === "dynasties" && (
          <div>
            <p className="text-sm text-teal-700 mb-4">
              Map historical dynasties that ruled{" "}
              <strong>{selectedState || "this region"}</strong>.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                "Maurya Empire", "Gupta Empire", "Chola Dynasty",
                "Vijayanagara Empire", "Mughal Empire", "Maratha Confederacy",
                "Rajput Kingdoms", "Pallava Dynasty",
              ].map((dynasty) => (
                <label
                  key={dynasty}
                  className="flex items-center gap-2 p-2 rounded-lg border border-teal-100 hover:bg-teal-50 cursor-pointer"
                >
                  <input type="checkbox" className="accent-teal-600" />
                  <span className="text-sm text-teal-800">{dynasty}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Step: Timeline */}
        {step.id === "timeline" && (
          <div>
            <p className="text-sm text-teal-700 mb-4">
              Add key historical events to the atlas timeline.
            </p>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-teal-700 mb-1">Year</label>
                  <input
                    placeholder="e.g. 1526"
                    className="w-full px-3 py-2 border border-teal-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-teal-700 mb-1">Era</label>
                  <select className="w-full px-3 py-2 border border-teal-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400">
                    <option>Ancient</option>
                    <option>Classical</option>
                    <option>Medieval</option>
                    <option>Mughal</option>
                    <option>Colonial</option>
                    <option>Independence</option>
                    <option>Modern</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-teal-700 mb-1">Event Title</label>
                <input
                  placeholder="e.g. Battle of Panipat"
                  className="w-full px-3 py-2 border border-teal-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-teal-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  placeholder="Brief description of the event..."
                  className="w-full px-3 py-2 border border-teal-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 resize-none"
                />
              </div>
              <button className="px-4 py-2 bg-teal-600 text-white text-sm rounded-lg hover:bg-teal-700 transition-colors">
                Add Event
              </button>
            </div>
          </div>
        )}

        {/* Step: Wikipedia Import */}
        {step.id === "wikipedia" && (
          <div>
            <p className="text-sm text-teal-700 mb-4">
              Extract documented history from Wikipedia articles.
            </p>
            <div className="flex gap-2 mb-4">
              <input
                value={wikipediaQuery}
                onChange={(e) => setWikipediaQuery(e.target.value)}
                placeholder={`History of ${selectedState || "India"}...`}
                className="flex-1 max-w-sm px-3 py-2 border border-teal-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                onKeyDown={(e) => e.key === "Enter" && handleWikipediaImport()}
              />
              <button
                onClick={handleWikipediaImport}
                disabled={isLoading || !wikipediaQuery.trim()}
                className="px-4 py-2 bg-teal-600 text-white text-sm rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Extracting..." : "Extract"}
              </button>
            </div>

            {result && (
              <div className="bg-teal-50 rounded-lg p-4 text-sm text-teal-800 whitespace-pre-wrap font-mono text-xs">
                {result}
              </div>
            )}
          </div>
        )}

        {/* Generic result display */}
        {result && step.id !== "wikipedia" && (
          <div className="mt-4 bg-teal-50 rounded-lg p-4 text-sm text-teal-800">
            {result}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={handleBack}
          disabled={currentStep === 0}
          className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-medium border border-teal-200 text-teal-700 rounded-lg hover:bg-teal-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} /> Back
        </button>
        <button
          onClick={handleNext}
          disabled={currentStep === steps.length - 1}
          className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-medium bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Next <ArrowRight className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
