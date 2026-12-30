const dns = require("node:dns");
const net = require("node:net");

// Load .env for entry points that require this file directly. Existing
// process environment variables keep precedence because dotenv does not
// overwrite already-defined variables.
require("dotenv").config();

const resolverSetting = String(process.env.MONGODB_DNS_SERVERS || "").trim();
const resultOrderSetting = String(process.env.MONGODB_DNS_RESULT_ORDER || "")
  .trim()
  .toLowerCase();
const VALID_RESULT_ORDERS = new Set(["verbatim", "ipv4first", "ipv6first"]);

if (resultOrderSetting && !VALID_RESULT_ORDERS.has(resultOrderSetting)) {
  throw new Error(
    "MONGODB_DNS_RESULT_ORDER must be one of: verbatim, ipv4first, ipv6first.",
  );
}

let resolverMessage;

if (!resolverSetting) {
  resolverMessage = "Using the operating-system DNS resolver.";
} else {
  const servers = resolverSetting
    .split(",")
    .map((server) => server.trim())
    .filter(Boolean);

  if (servers.length === 0 || servers.some((server) => net.isIP(server) === 0)) {
    throw new Error(
      "MONGODB_DNS_SERVERS must be a comma-separated list of DNS server IP addresses.",
    );
  }

  // These calls change resolver settings only inside this Node.js process;
  // they do not change Windows or system-wide DNS configuration. Configure
  // both the callback and promise resolver APIs explicitly so the MongoDB
  // driver's dns.promises SRV/TXT lookups always use the same servers.
  dns.setServers(servers);
  dns.promises.setServers(servers);
  resolverMessage = `Using configured resolver(s): ${servers.join(", ")}.`;
}

if (resultOrderSetting) {
  // dns.lookup() powers the driver's connections to the SRV-returned shard
  // hostnames. Setting the process-local order avoids forcing a broken
  // address family when IPv4 and IPv6 paths differ.
  dns.setDefaultResultOrder(resultOrderSetting);
}

const orderMessage = resultOrderSetting
  ? ` Lookup result order: ${resultOrderSetting}.`
  : "";

// When ipv6first is explicitly selected, disable Node's Happy Eyeballs
// fallback for MongoDB connections. Otherwise a slower IPv6/NAT64 handshake
// can let Node start an IPv4 socket in parallel and select a broken IPv4 path.
const mongoNetworkOptions =
  resultOrderSetting === "ipv6first" ? { autoSelectFamily: false } : {};

console.info(`[mongo-dns] ${resolverMessage}${orderMessage}`);

module.exports = { mongoNetworkOptions };
