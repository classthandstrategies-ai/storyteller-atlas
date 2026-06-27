import { Suspense } from "react";
import MapClient from "@/components/map/MapClient";

export const metadata = {
  title: "Heritage Map",
};

export default function MapPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[calc(100vh-64px)] items-center justify-center bg-teal-50">
          <div className="flex flex-col items-center gap-3">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-saffron-600 border-t-transparent" />
            <p className="text-sm font-medium text-teal-800">
              Loading heritage map…
            </p>
          </div>
        </div>
      }
    >
      <MapClient />
    </Suspense>
  );
}
