import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OfflineNotice } from "@/components/offline-notice";
import { useOnlineStatus } from "@/hooks/use-online-status";

const OFFLINE_TEXT =
  "You are offline. The posts will refresh on their own when your connection comes back.";

// Hydrated roots are unmounted after each test, so their online and offline
// listeners do not outlive it.
const roots: Root[] = [];

afterEach(() => {
  act(() => {
    for (const root of roots.splice(0)) root.unmount();
  });
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

function setBrowserOnline(online: boolean) {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(online);
}

function goOffline() {
  setBrowserOnline(false);
  act(() => {
    window.dispatchEvent(new Event("offline"));
  });
}

function goOnline() {
  setBrowserOnline(true);
  act(() => {
    window.dispatchEvent(new Event("online"));
  });
}

// Renders `app` to HTML as the server would, then hydrates that HTML in a
// browser that is offline. Returns what hydration reported and the result.
async function hydrateWhileOffline(app: ReactNode) {
  const container = document.createElement("div");
  container.innerHTML = renderToString(app);
  document.body.append(container);
  setBrowserOnline(false);
  const onRecoverableError = vi.fn();

  await act(async () => {
    roots.push(hydrateRoot(container, app, { onRecoverableError }));
  });

  return { onRecoverableError, text: container.textContent };
}

function NoticeFromHook() {
  return <OfflineNotice offline={!useOnlineStatus()} />;
}

// Control: what the hook avoids. Reading navigator during render gives the
// server and the browser different HTML.
function NoticeFromNavigator() {
  return <OfflineNotice offline={!navigator.onLine} />;
}

describe("useOnlineStatus", () => {
  it("follows the browser's offline and online events", () => {
    const { result } = renderHook(() => useOnlineStatus());
    expect(result.current).toBe(true);

    goOffline();
    expect(result.current).toBe(false);

    goOnline();
    expect(result.current).toBe(true);
  });

  it("hydrates the server's HTML without a mismatch, then shows the offline notice", async () => {
    const { onRecoverableError, text } = await hydrateWhileOffline(
      <NoticeFromHook />,
    );

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(text).toBe(OFFLINE_TEXT);
  });

  it("would report a mismatch if navigator.onLine were read during render (control)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    const { onRecoverableError } = await hydrateWhileOffline(
      <NoticeFromNavigator />,
    );

    expect(onRecoverableError).toHaveBeenCalled();
  });
});
