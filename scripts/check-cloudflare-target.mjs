const worker = "kosmetik-am-marktplatz";
const expectedSubdomain = 'geraldhe21';
const { CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: account } = process.env;

async function result(path) {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  const body = await response.json();
  if (!response.ok || body.success !== true || !body.result) {
    throw new Error(`Cloudflare did not verify ${path} (HTTP ${response.status})`);
  }
  return body.result;
}

async function main() {
  if (!token || !account || !/^[a-f0-9]{32}$/i.test(account)) {
    throw new Error('Missing or invalid Cloudflare deployment credentials.');
  }
  const sub = await result('workers/subdomain');
  if (sub.subdomain !== expectedSubdomain) {
    throw new Error(`Cloudflare account does not own the expected ${expectedSubdomain}.workers.dev subdomain.`);
  }
  await result(`workers/scripts/${worker}/settings`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
