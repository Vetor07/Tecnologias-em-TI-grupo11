import { tv } from "tailwind-variants";

const borderButtonStyle = tv({
  base: `
    inline-flex items-center justify-center 
    px-6 py-2
    whitespace-nowrap
    border-2 border-solid
    border-[#256cb5]
    text-base
    font-medium
    rounded-xl
    shadow-sm
    text-[#256cb5]
    bg-transparent
    hover:text-white
    hover:bg-[#256cb5]
    transition duration-200 ease
  `,
  variants: {
    shade: {
      primary: "",
      error: `
        border-red-600
        text-red-600
        hover:bg-red-600
        hover:text-white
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
    disabled: false,
  },
});

type Props = {
  children?: React.ReactNode;
  shade?: "primary" | "error";
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
};

const BorderButton = ({
  children,
  shade,
  disabled,
  onClick,
  type = "button",
}: Props) => {
  return (
    <button
      className={borderButtonStyle({ shade, disabled })}
      onClick={onClick}
      disabled={disabled}
      type={type}
    >
      {children}
    </button>
  );
};

export default BorderButton;
