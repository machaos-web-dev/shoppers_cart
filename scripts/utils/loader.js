// Keeps the loader up until load() succeeds
export function withLoader(load) {
  const loader = document.getElementById('loader');
  const msg = document.getElementById('loaderMsg');
  const retry = document.getElementById('loaderRetry');

  return new Promise((resolve) => {
    const attempt = async () => {
      loader.classList.remove('failed');
      retry.hidden = true;
      msg.textContent = 'Loading products';
      const slow = setTimeout(() => {
        msg.textContent = 'Waking up the store. This can take up to a minute.';
      }, 6000);
      try {
        await load();
        document.body.classList.remove('is-loading');
        loader.remove();
        resolve();
      } catch (err) {
        console.error('Failed to load products:', err);
        loader.classList.add('failed');
        msg.textContent = "Products didn't load. Check your connection and try again.";
        retry.hidden = false;
      } finally {
        clearTimeout(slow);
      }
    };
    retry.addEventListener('click', attempt);
    attempt();
  });
}
