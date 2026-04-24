import { tv } from "tailwind-variants";

const inputTextStyle = tv({
  base: `
    inline-flex items-center justify-center
    px-6 py-2
    w-full
    border-2 border-solid
    border-[#256cb5]
    text-base
    font-medium
    rounded-xl
    text-[#1E4F8A]
    bg-white
    placeholder:text-[#256cb5]/60
    outline-none
    transition duration-200 ease
  `,
  variants: {
    shade: {
      primary: "",
      error: `
        border-red-600
        text-red-600
        placeholder:text-red-400
        focus:border-red-500
      `,
    },
    disabled: {
      true: `
        opacity-50
        cursor-not-allowed
      `,
      false: `
        cursor-text
      `,
    },
  },
  defaultVariants: {
    shade: "primary",
    disabled: false,
  },
});

type Props = {
  placeholder?: string;
  value?: string;
  type?: string;
  shade?: "primary" | "error";
  disabled?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

const BorderInput = ({
  placeholder,
  value,
  shade,
  disabled,
  type = "text",
  onChange,
}: Props) => {
  return (
    <input
      className={inputTextStyle({ shade, disabled })}
      placeholder={placeholder}
      value={value}
      type={type}
      onChange={onChange}
      disabled={disabled}
    />
  );
};

export default BorderInput;
