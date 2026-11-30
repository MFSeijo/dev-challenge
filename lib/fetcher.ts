// A request with no full answer by then is abandoned and fails, so SWR retries
// it like any other error. About twice what the full list needs on the
// slowest connections Chrome reports. See assumptions.md.
const REQUEST_TIMEOUT_MS = 20_000;

// The only code in the app that calls `fetch`. Throwing on a non-OK response
// turns HTTP errors into SWR errors, which is what makes SWR retry them.
export async function fetcher(url: string): Promise<unknown> {
  // The signal also covers reading the body, not only waiting for the headers.
  const response = await fetch(url, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`Request to ${url} failed with status ${response.status}`);
  }

  return response.json();
}
