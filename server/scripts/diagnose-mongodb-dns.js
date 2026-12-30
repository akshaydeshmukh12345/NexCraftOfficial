// Read-only MongoDB SRV/TXT DNS diagnostic. Does not connect to MongoDB,
// authenticate, or print credentials from MONGO_URI.
import "dotenv/config";
import "../.dns-bootstrap.cjs";

import dns from "node:dns";

function classification(error) {
  if (!error) return "Unknown DNS failure";
  switch (error.code) {
    case "ECONNREFUSED":
      return "DNS resolver refused the query (resolver address unreachable or no listener).";
    case "ETIMEOUT":
      return "DNS query timed out.";
    case "ENOTFOUND":
      return "DNS record not found.";
    case "ESERVFAIL":
    case "EREFUSED":
      return "DNS resolver returned a failure response.";
    default:
      return `DNS error ${error.code || "unknown"}: ${error.message}`;
  }
}

async function main() {
  const uri = String(process.env.MONGO_URI || "").trim();
  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error("MONGO_URI is missing or not a valid MongoDB connection string.");
  }

  const scheme = parsed.protocol.replace(/:$/, "").toLowerCase();
  const hostname = parsed.hostname;
  if (!hostname) {
    throw new Error("MONGO_URI does not contain a hostname.");
  }

  console.log(`Process ID: ${process.pid}`);
  console.log(`Node options (execArgv): ${JSON.stringify(process.execArgv)}`);
  console.log(`Resolver servers: ${dns.getServers().join(", ") || "(none)"}`);
  console.log(`Lookup result order: ${dns.getDefaultResultOrder()}`);
  console.log(`Database target host: ${hostname}`);

  if (scheme !== "mongodb+srv") {
    console.log("MONGO_URI is not mongodb+srv://; SRV/TXT lookup is not applicable.");
    return;
  }

  const srvTarget = `_mongodb._tcp.${hostname}`;
  let failed = false;

  try {
    const records = await dns.promises.resolveSrv(srvTarget);
    console.log(`SRV ${srvTarget}: OK (${records.length} record(s))`);
    for (const record of records) {
      console.log(`  ${record.name}:${record.port} (priority ${record.priority}, weight ${record.weight})`);
    }
  } catch (error) {
    failed = true;
    console.error(`SRV ${srvTarget}: FAILED - ${error.code || error.name}: ${error.message}`);
    console.error(`  Classification: ${classification(error)}`);
  }

  try {
    const records = await dns.promises.resolveTxt(hostname);
    console.log(`TXT ${hostname}: OK (${records.length} record(s))`);
    for (const record of records) {
      console.log(`  ${record.join("")}`);
    }
  } catch (error) {
    failed = true;
    console.error(`TXT ${hostname}: FAILED - ${error.code || error.name}: ${error.message}`);
    console.error(`  Classification: ${classification(error)}`);
  }

  if (failed) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(`MongoDB DNS diagnostic failed: ${error.message}`);
  process.exitCode = 1;
});
