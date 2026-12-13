import { isIPv4, isIPv6 } from "node:net";
import { isLocalEnv } from "./app-env";
import { getEnv } from "./runtime-config.util";

const METADATA_HOSTNAMES: ReadonlySet<string> = new Set([
  "localhost",
  "metadata.google.internal",
  "metadata.google",
  "instance-data",
  "instance-data-compute",
]);

const DECIMAL_REGEX = /^\d+$/;
const HEX_REGEX = /^0x[0-9a-f]+$/i;
const OCTAL_REGEX = /^0[0-7]+$/;
const LEADING_ZERO_NUMERIC_REGEX = /^0[0-9]+$/;
const OCTAL_DIGITS_REGEX = /^[0-7]+$/;

function octetsFromNumericIp(host: string): number[] | null {
  let num: number | null = null;
  if (DECIMAL_REGEX.test(host)) {
    num = Number(host);
  } else if (HEX_REGEX.test(host)) {
    num = Number.parseInt(host, 16);
  } else if (OCTAL_REGEX.test(host) && host.length > 1) {
    num = Number.parseInt(host, 8);
  }
  const MAX_IPV4 = 256 ** 4 - 1;
  if (num === null || !Number.isInteger(num) || num < 0 || num > MAX_IPV4) {
    return null;
  }

  return [
    Math.floor(num / 256 ** 3) % 256,
    Math.floor(num / 256 ** 2) % 256,
    Math.floor(num / 256) % 256,
    num % 256,
  ];
}

function isBlockedIpv4(octets: number[]): boolean {
  const [a, b] = octets;
  return (
    a === 127 ||
    a === 10 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 169 && b === 254) ||
    a === 0
  );
}

function decodeIpPart(part: string): number | null {
  let n: number | null = null;
  if (HEX_REGEX.test(part)) {
    n = Number.parseInt(part, 16);
  } else if (LEADING_ZERO_NUMERIC_REGEX.test(part) && part.length > 1) {
    n = OCTAL_DIGITS_REGEX.test(part.slice(1))
      ? Number.parseInt(part, 8)
      : Number.NaN;
  } else if (DECIMAL_REGEX.test(part)) {
    n = Number(part);
  }
  return n !== null && Number.isInteger(n) && n >= 0 && n <= 255 ? n : null;
}

function hostnameOctets(hostname: string): number[] | null {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (host.startsWith("::ffff:")) {
    const tail = host.slice("::ffff:".length);
    if (isIPv4(tail)) {
      return tail.split(".").map(Number);
    }
    return null;
  }
  if (isIPv6(host)) {
    return host === "::1" ? [127, 0, 0, 1] : null;
  }

  const dotted = host.split(".");
  if (dotted.length === 4) {
    const decoded = dotted.map(decodeIpPart);
    if (decoded.every((n): n is number => n !== null)) {
      return decoded;
    }
  }
  if (isIPv4(host)) {
    return host.split(".").map(Number);
  }
  return octetsFromNumericIp(host);
}

function isBlockedFetchHostname(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (METADATA_HOSTNAMES.has(host)) {
    return true;
  }
  const octets = hostnameOctets(host);
  return octets !== null && isBlockedIpv4(octets);
}

export function isSafeFetchUrl(url: string | null | undefined): boolean {
  if (!(url && URL.canParse(url))) {
    return false;
  }
  const parsed = new URL(url);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return false;
  }
  if (isBlockedFetchHostname(parsed.hostname)) {
    if (isLocalEnv && getEnv("ALLOW_PRIVATE_FETCH_IN_LOCAL") === "1") {
      return true;
    }
    return false;
  }
  return true;
}
