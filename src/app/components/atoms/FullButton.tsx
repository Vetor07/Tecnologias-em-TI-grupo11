import { tv } from "tailwind-variants";

const FullbuttonStyle = tv({
  base: `
    inline-flex items-center
    px-6 py-2
    border-2 border-solid
    border-[#FFFFFF]
    text-base
    font-medium
    rounded-xl
    shadow-sm
    text-white
    bg-[#256cb5]
    hover:bg-[#93c5fd]
    hover:border-[#93c5fd]
    transition duration-200 ease
    cursor-pointer
  `,
  variants: {
    shade: {
      primary: "",
      error: `
        bg-red-600
        hover:bg-red-700
        focus:ring-red-500
      `,
    },
    disabled: {
      true: `
        opacity-50
        cursor-not-allowed
      `,
      false: `
        cursor-pointer
      `,
    },
  },
  defaultVariants: {
    shade: "primary",
  },
});

type Props = {
  children?: React.ReactNode;
  shade?: "primary" | "error";
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
};

const FullButton = ({
  children,
  shade,
  disabled,
  onClick,
  type = "button",
}: Props) => {
  return (
    <button
      className={FullbuttonStyle({ shade, disabled })}
      onClick={onClick}
      disabled={disabled}
      type={type}
    >
      {children}
    </button>
  );
};

export default FullButton;
