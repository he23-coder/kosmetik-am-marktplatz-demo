const target = 'https://kosmetik-am-marktplatz.geraldhe21.workers.dev/';
const url = process.env.PUBLIC_URL;
if (url !== target) throw new Error('Unexpected public Worker URL.');

async function smoke() {
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const probe = new URL(target);
      probe.searchParams.set('__deploy_smoke', process.env.GITHUB_SHA ?? 'manual');
      const response = await fetch(probe, {
        redirect: 'error',
        signal: AbortSignal.timeout(10000),
      });
      const robots = (response.headers.get('x-robots-tag') ?? '').toLowerCase().split(',').map((part) => part.trim());
      const contentType = response.headers.get('content-type') ?? '';
      if (response.status === 200 && contentType.includes('text/html') && robots.includes('noindex')) {
        await response.body?.cancel();
        return;
      }
      await response.body?.cancel();
    } catch (error) {
      console.warn('Worker probe failed:', error.message);
    }
    if (attempt < 5) await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  throw new Error('Public Worker did not return HTTP 200 HTML with X-Robots-Tag: noindex.');
}

smoke().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
