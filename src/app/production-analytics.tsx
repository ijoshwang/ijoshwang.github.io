"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { useSyncExternalStore } from "react";
import { GA_MEASUREMENT_ID, isProductionAnalyticsHost } from "@/domain/site-config";

const subscribe = () => () => {};
const getServerSnapshot = () => false;
const getClientSnapshot = () => isProductionAnalyticsHost(window.location.hostname);

export function ProductionAnalytics() {
  const enabled = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  return enabled ? <GoogleAnalytics gaId={GA_MEASUREMENT_ID} /> : null;
}
