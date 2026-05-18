import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { onUserChanged } from "../lib/firebase/auth";
import { isFirestoreProfileCreated } from "../app/utils/profileFirestore";

export function RequireProfileOnFirstLogin({
  children,
}: {
  children: React.ReactNode;
}) {
  const location = useLocation();

  const [authChecked, setAuthChecked] = useState(false);
  const [userUid, setUserUid] = useState<string | null>(null);

  const [profileChecked, setProfileChecked] = useState(false);
  const [profileCreated, setProfileCreated] = useState<boolean>(false);

  useEffect(() => {
    const unsub = onUserChanged((user) => {
      setUserUid(user?.uid ?? null);
      setAuthChecked(true);
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    let alive = true;

    async function run() {
      // espera o auth
      if (!authChecked) return;

      // se não está logado, não força criar perfil aqui
      // (se você quiser, crie outro guard para obrigar login)
      if (!userUid) {
        if (!alive) return;
        setProfileCreated(true); // libera
        setProfileChecked(true);
        return;
      }

      try {
        const created = await isFirestoreProfileCreated(userUid);
        if (!alive) return;
        setProfileCreated(created);
      } finally {
        if (!alive) return;
        setProfileChecked(true);
      }
    }

    run();

    return () => {
      alive = false;
    };
  }, [authChecked, userUid]);

  if (!profileChecked) return null;

  const shouldForceProfile = !!userUid && !profileCreated;

  if (shouldForceProfile && location.pathname !== "/interests") {
    return <Navigate to="/interests" replace />;
  }

  return <>{children}</>;
}
