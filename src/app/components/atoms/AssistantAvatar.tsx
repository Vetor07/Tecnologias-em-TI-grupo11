// components/atoms/AssistantAvatar.tsx
import Image from "next/image";
import SmartNewsJournalLogo from "../../../../public/SmartNewsJournalLogo.svg";

export function AssistantAvatar() {
  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#1E4F8A] bg-white p-1"
      style={{ borderColor: "#1E4F8A" }}
    >
      <Image
        src={SmartNewsJournalLogo}
        alt="Smart News"
        width={20}
        height={20}
        className="h-full w-full object-contain"
      />
    </div>
  );
}
