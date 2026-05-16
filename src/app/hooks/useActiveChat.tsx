"use client";

import * as React from "react";

type ActiveChatContextValue = {
  activeChatId: string;
  setActiveChatId: (id: string) => void;

  activeChatTitle: string;
  setActiveChatTitle: (title: string) => void;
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
  const [activeChatTitle, setActiveChatTitleState] = React.useState<string>("");

  React.useEffect(() => {
    try {
      const savedId = localStorage.getItem(`${storageKey}:id`);
      const savedTitle = localStorage.getItem(`${storageKey}:title`);

      if (savedId) setActiveChatIdState(savedId);
      if (savedTitle) setActiveChatTitleState(savedTitle);
    } catch {}
  }, [storageKey]);

  const setActiveChatId = React.useCallback(
    (id: string) => {
      setActiveChatIdState(id);

      try {
        localStorage.setItem(`${storageKey}:id`, id);
      } catch {}
    },
    [storageKey],
  );

  const setActiveChatTitle = React.useCallback(
    (title: string) => {
      setActiveChatTitleState(title);

      try {
        localStorage.setItem(`${storageKey}:title`, title);
      } catch {}
    },
    [storageKey],
  );

  const value = React.useMemo(
    () => ({
      activeChatId,
      setActiveChatId,

      activeChatTitle,
      setActiveChatTitle,
    }),
    [activeChatId, setActiveChatId, activeChatTitle, setActiveChatTitle],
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

  const [fallbackActiveChatTitle, setFallbackActiveChatTitle] =
    React.useState("");

  if (ctx) return ctx;

  return {
    activeChatId: fallbackActiveChatId,
    setActiveChatId: setFallbackActiveChatId,

    activeChatTitle: fallbackActiveChatTitle,
    setActiveChatTitle: setFallbackActiveChatTitle,
  };
}
