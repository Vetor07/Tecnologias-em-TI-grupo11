"use client";

import * as React from "react";

type ActiveChatContextValue = {
  activeChatId: string;
  setActiveChatId: (id: string) => void;
};

const ActiveChatContext = React.createContext<ActiveChatContextValue | null>(
  null,
);

export function ActiveChatProvider({
  storageKey,
  children,
}: {
  storageKey: string;
  children: React.ReactNode;
}) {
  const [activeChatId, setActiveChatIdState] = React.useState<string>("");

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setActiveChatIdState(saved);
    } catch {}
  }, [storageKey]);

  const setActiveChatId = React.useCallback(
    (id: string) => {
      setActiveChatIdState(id);
      try {
        localStorage.setItem(storageKey, id);
      } catch {}
    },
    [storageKey],
  );

  const value = React.useMemo(
    () => ({ activeChatId, setActiveChatId }),
    [activeChatId, setActiveChatId],
  );

  return (
    <ActiveChatContext.Provider value={value}>
      {children}
    </ActiveChatContext.Provider>
  );
}

export function useActiveChat() {
  const ctx = React.useContext(ActiveChatContext);
  const [fallbackActiveChatId, setFallbackActiveChatId] = React.useState("");

  if (ctx) return ctx;

  return {
    activeChatId: fallbackActiveChatId,
    setActiveChatId: setFallbackActiveChatId,
  };
}
