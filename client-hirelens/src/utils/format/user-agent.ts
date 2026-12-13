const BROWSERS: { name: string; pattern: RegExp }[] = [
  { name: "Edge", pattern: /Edg(?:A|iOS)?\/(\d+)/ },
  { name: "Opera", pattern: /OPR\/(\d+)/ },
  { name: "Samsung Internet", pattern: /SamsungBrowser\/(\d+)/ },
  { name: "Firefox", pattern: /(?:Firefox|FxiOS)\/(\d+)/ },
  { name: "Chrome", pattern: /(?:CriOS|Chrome)\/(\d+)/ },
  { name: "Safari", pattern: /Version\/(\d+(?:\.\d+)?).*Safari\// },
];

const OPERATING_SYSTEMS: { name: string; pattern: RegExp }[] = [
  { name: "iOS", pattern: /iPhone|iPod/ },
  { name: "iPadOS", pattern: /iPad/ },
  { name: "Android", pattern: /Android/ },
  { name: "Windows", pattern: /Windows NT/ },
  { name: "ChromeOS", pattern: /CrOS/ },
  { name: "macOS", pattern: /Macintosh|Mac OS X/ },
  { name: "Linux", pattern: /Linux/ },
];

const TABLET_PATTERN = /iPad|Tablet/;
const MOBILE_PATTERN = /Mobi|iPhone|iPod/;
const ANDROID_PATTERN = /Android/;

function browserOf(userAgent: string): string | null {
  for (const browser of BROWSERS) {
    const match = browser.pattern.exec(userAgent);
    if (match) {
      return `${browser.name} ${match[1]}`;
    }
  }
  return null;
}

function operatingSystemOf(userAgent: string): string | null {
  const found = OPERATING_SYSTEMS.find((os) => os.pattern.test(userAgent));
  return found ? found.name : null;
}

function deviceTypeOf(userAgent: string): string {
  if (TABLET_PATTERN.test(userAgent)) {
    return "Tablet";
  }
  if (MOBILE_PATTERN.test(userAgent)) {
    return "Mobile";
  }
  if (ANDROID_PATTERN.test(userAgent)) {
    return "Tablet";
  }
  return "Desktop";
}

export function formatUserAgentLabel(userAgent: string): string {
  if (!userAgent) {
    return "—";
  }
  const browser = browserOf(userAgent) ?? "Unknown browser";
  const operatingSystem = operatingSystemOf(userAgent) ?? "Unknown OS";
  return `${browser} · ${operatingSystem} · ${deviceTypeOf(userAgent)}`;
}

export function formatDeviceShortId(deviceId: string): string {
  return deviceId ? `Device ${deviceId.slice(0, 4)}` : "—";
}
