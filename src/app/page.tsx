// app/page.tsx

import BorderButton from "./components/atoms/BorderButton";
import FullButton from "./components/atoms/FullButton";

export default function Home() {
  return (
    <main
      style={{
        width: "100%",
        height: "100vh",
        backgroundColor: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <BorderButton />
      <FullButton />
    </main>
  );
}
