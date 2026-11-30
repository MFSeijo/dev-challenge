// The only code in the app that calls `fetch`. Throwing on a non-OK response
// turns HTTP errors into SWR errors, which is what makes SWR retry them.
export async function fetcher(url: string): Promise<unknown> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request to ${url} failed with status ${response.status}`);
  }

  return response.json();
}
