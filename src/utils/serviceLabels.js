const serviceLabels = {
  PDI: "Pre-Delivery Inspection (PDI)",
  UCI: "Used Car Inspection (UCI)",
  VSH: "Vehicle Service History",
};

export function getServiceLabel(serviceType) {
  return serviceLabels[serviceType] || serviceType;
}

// Older CMS banners can contain abbreviated names in their text.
export function expandServiceNames(text = "") {
  return (text || "")
    .replace(/\b(?:new car )?pre[- ]delivery inspection(?:\s*\(PDI\))?|\bPDI\b/gi, serviceLabels.PDI)
    .replace(/\bused[- ]car inspection(?:\s*\(UCI\))?|\bUCI\b/gi, serviceLabels.UCI);
}
