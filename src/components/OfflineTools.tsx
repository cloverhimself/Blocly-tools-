"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

const selected = [
  { slug: "image-resize", name: "Image Resize", description: "Change a picture’s width and height." },
  { slug: "merge-pdf", name: "Merge PDF", description: "Join two or more PDFs into a single file." },
] as const;

type WorkerReply = { ready: boolean; savedAt: number | null; error?: string };
type OfflineContext = {
  supported: boolean | null;
  online: boolean;
  ready: boolean;
  pending: boolean;
  feedback: string;
  prepare(): Promise<void>;
};
const Context = createContext<OfflineContext | null>(null);
const workerURL = "/btools-offline-worker.js";

function waitForActiveWorker(registration: ServiceWorkerRegistration): Promise<ServiceWorker> {
  if (registration.active?.state === "activated") return Promise.resolve(registration.active);
  return new Promise((resolve, reject) => {
    const worker = registration.installing ?? registration.waiting ?? registration.active;
    if (!worker) return reject(new Error("Offline preparation could not start. Please reload and try again."));
    const cleanup = () => {
      clearTimeout(timer);
      worker.removeEventListener("statechange", onUpdate);
    };
    const onUpdate = () => {
      if (worker.state === "activated") {
        cleanup();
        resolve(worker);
      } else if (worker.state === "redundant") {
        cleanup();
        reject(new Error("Offline preparation could not start. Please reload and try again."));
      }
    };
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Offline preparation took too long to start. Please try again."));
    }, 15_000);
    worker.addEventListener("statechange", onUpdate);
    onUpdate();
  });
}

function askWorker(worker: ServiceWorker, prepare: boolean) {
  return new Promise<WorkerReply>((resolve, reject) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => {
      channel.port1.close();
      reject(new Error("This took longer than expected. Come back online and try again."));
    }, prepare ? 90_000 : 10_000);
    channel.port1.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
      clearTimeout(timer);
      channel.port1.close();
      if (data.error) reject(new Error(data.error));
      else resolve(data);
    };
    try {
      worker.postMessage({ type: prepare ? "btools-offline-prepare" : "btools-offline-status" }, [channel.port2]);
    } catch (error) {
      clearTimeout(timer);
      channel.port1.close();
      reject(error);
    }
  });
}

export function OfflineToolsProvider({ children }: { children: ReactNode }) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [online, setOnline] = useState(true);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const preparing = useRef(false);

  const refresh = useCallback(async () => {
    setOnline(navigator.onLine);
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator) || !("caches" in window)) { setSupported(false); return; }
    setSupported(true);
    try {
      const registration = await navigator.serviceWorker.getRegistration("/");
      const active = registration?.active;
      if (active && new URL(active.scriptURL).pathname === workerURL) {
        const status = await askWorker(active, false);
        if (!preparing.current) setReady(status.ready);
      } else if (!preparing.current) {
        setReady(false);
      }
    } catch {
      if (!preparing.current) setReady(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const onVisible = () => { if (!document.hidden) void refresh(); };
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    document.addEventListener("visibilitychange", onVisible);
    navigator.serviceWorker?.addEventListener("controllerchange", refresh);
    return () => {
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
      document.removeEventListener("visibilitychange", onVisible);
      navigator.serviceWorker?.removeEventListener("controllerchange", refresh);
    };
  }, [refresh]);

  const prepare = useCallback(async () => {
    if (!supported || preparing.current || !navigator.onLine) return;
    preparing.current = true;
    setPending(true);
    setFeedback("");
    try {
      const registration = await navigator.serviceWorker.register(workerURL, { scope: "/", updateViaCache: "none" });
      const worker = await waitForActiveWorker(registration);
      const result = await askWorker(worker, true);
      if (!result.ready) throw new Error("The tools could not be confirmed as saved. Please try again.");
      setReady(true);
      setFeedback("Image Resize and Merge PDF are ready to open offline.");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Could not save offline tools. Please try again.");
    } finally {
      preparing.current = false;
      setPending(false);
    }
  }, [supported]);

  return <Context.Provider value={{ supported, online, ready, pending, feedback, prepare }}>{children}</Context.Provider>;
}

export function OfflineToolsLink({ className }: { className?: string }) {
  return <a href="/offline" className={className}>Offline tools</a>;
}

export function OfflineToolStatus({ slug }: { slug: string }) {
  const state = useContext(Context);
  const available = selected.some((tool) => tool.slug === slug);
  return available ? (
    <a href="/offline" className="inline-flex min-h-8 items-center rounded-full border border-[#b7d2ff] bg-[#eff6ff] px-3 text-sm font-medium text-[#164da6] underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
      {state?.ready ? "Ready offline" : "Set up offline use"}
    </a>
  ) : (
    <span className="inline-flex min-h-8 items-center rounded-full border border-[#dce2e9] bg-[#f8fafc] px-3 text-sm font-medium text-[#3d4b60]">
      Internet required to open
    </span>
  );
}

export function OfflineToolsPanel() {
  const state = useContext(Context);
  return (
    <>
      <div className="mt-7 rounded-2xl border border-[#bfd5fb] bg-[#f0f6ff] p-5 sm:p-6">
        <h2 className="text-lg font-bold">{state?.ready ? "Ready on this device" : "Save both tools for offline use"}</h2>
        <p className="mt-2 text-base leading-relaxed text-[#34465f]">
          {state?.ready
            ? "Open either tool below without an internet connection. You can refresh the saved tools when you’re back online."
            : "While you’re online, save these two tools once. You can then open them from this page even without a connection."}
        </p>
        <button
          type="button"
          disabled={!state?.supported || !state.online || state.pending}
          onClick={() => { void state?.prepare(); }}
          className="mt-4 min-h-11 rounded-lg bg-[#1458c9] px-5 py-2.5 font-semibold text-white hover:bg-[#1045a0] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:bg-[#53647d]"
        >
          {state?.pending ? "Saving offline tools…" : state?.ready ? "Refresh saved tools" : "Save offline tools"}
        </button>
        <div className="mt-2 text-sm leading-relaxed text-[#34465f]" role="status" aria-live="polite">
          {state?.feedback || (!state?.online ? "Connect to the internet to save or refresh these tools." : "")}
        </div>
        {state?.supported === false && (
          <p className="mt-2 text-sm text-[#34465f]">If the button stays unavailable, try a regular browser window on the live BTools site.</p>
        )}
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {selected.map(({ slug, name, description }) => (
          <li key={slug}>
            {/* Full document navigation works from the prepared cache without Next's RSC network request. */}
            <a href={`/tools/${slug}`} className="block rounded-xl border border-[#cdd7e5] px-5 py-4 hover:border-[#1458c9] focus-visible:outline-2 focus-visible:outline-offset-2">
              <strong className="block text-lg">{name}</strong>
              <span className="mt-1 block text-[#34465f]">{description}</span>
              <span className="mt-3 block text-sm font-semibold text-[#164da6]">
                {state?.ready ? "Open offline or online" : "Open online · Save for offline use"}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm leading-relaxed text-[#34465f]">
        Other BTools need an internet connection to open. Offline setup saves only the pages and code, not your files. Clearing site data removes the saved tools.
      </p>
    </>
  );
}
