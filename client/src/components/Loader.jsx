import { CgSpinner } from "react-icons/cg";

const SIZE_CLASSES = {
  sm: "w-4 h-4",
  md: "w-8 h-8",
  lg: "w-11 h-11",
};

export default function Loader({
  size = "lg",
  label = "",
  inline = false,
  fullPage = false,
  overlay = false,
  colorClass = inline ? "text-current" : "text-blue-600",
  className = "",
}) {
  const iconSize = SIZE_CLASSES[size] || SIZE_CLASSES.lg;

  if (inline) {
    return (
      <span className={`inline-flex items-center justify-center gap-2 ${className}`}>
        <CgSpinner className={`animate-spin shrink-0 ${iconSize} ${colorClass}`} />
        {label && <span>{label}</span>}
      </span>
    );
  }

  const content = (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <CgSpinner className={`animate-spin ${iconSize} ${colorClass}`} />
      {label && <p className="text-sm sm:text-base text-gray-600 font-medium">{label}</p>}
    </div>
  );

  if (overlay) {
    return (
      <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px] flex items-center justify-center z-50">
        <div className="bg-white px-6 py-5 rounded-xl shadow-lg">{content}</div>
      </div>
    );
  }

  if (fullPage) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] w-full px-4">
        {content}
      </div>
    );
  }

  return content;
}
