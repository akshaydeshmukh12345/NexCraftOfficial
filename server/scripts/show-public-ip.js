// Read-only public IPv4 diagnostic. Performs outbound HTTPS GET requests only.
const ENDPOINTS = [
  { url: "https://api.ipify.org?format=json", parse: (body) => JSON.parse(body).ip },
  { url: "https://ipv4.icanhazip.com", parse: (body) => body.trim() },
  { url: "https://api.ipv4.ident.me", parse: (body) => body.trim() },
];

const IPV4_PATTERN = /^(?:\d{1,3}\.){3}\d{1,3}$/;

async function fetchIPv4(endpoint) {
  const response = await fetch(endpoint.url, {
    signal: AbortSignal.timeout(8000),
    headers: { accept: "application/json, text/plain" },
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const ip = String(endpoint.parse(await response.text())).trim();
  if (!IPV4_PATTERN.test(ip)) {
    throw new Error("response was not a valid IPv4 address");
  }
  return ip;
}

async function main() {
  const failures = [];
  for (const endpoint of ENDPOINTS) {
    try {
      const ip = await fetchIPv4(endpoint);
      console.log(`Public IPv4: ${ip}`);
      return;
    } catch (error) {
      failures.push(`${new URL(endpoint.url).host}: ${error.message}`);
    }
  }
  console.error(`Unable to determine public IPv4: ${failures.join("; ")}`);
  process.exitCode = 1;
}

main().catch((error) => {
  console.error(`Public IPv4 diagnostic failed: ${error.message}`);
  process.exitCode = 1;
});
