const regionNames: Record<string, string> = {
  "halifax": "Halifax Regional Municipality",
  "halifax-regional-municipality": "Halifax Regional Municipality",
  "cape-breton": "Cape Breton Regional Municipality",
  "cape-breton-island": "Cape Breton Island",
  "south-shore": "South Shore (Lunenburg, Queens)",
  "annapolis-valley": "Annapolis Valley (Kings, Annapolis)",
  "bay-of-fundy-annapolis-valley": "Bay of Fundy & Annapolis Valley",
  "eastern-shore": "Eastern Shore (Guysborough, Antigonish)",
  "northumberland-shore": "Northumberland Shore",
  "yarmouth-acadian-shores": "Yarmouth & Acadian Shores",
};

export function formatRegionName(region?: string) {
  if (!region) return "your region";
  return regionNames[region] || region;
}
