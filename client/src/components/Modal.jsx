import Loader from "./Loader";

export default function Modal({
  show,
  onClose,
  title,
  children,
  onSave,
  cancelText = "Cancel", // default
  saveText = "Save", // default
  loading = false,
  loadingText = "",
}) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex justify-center items-center z-50 p-4">
      <div className="bg-white p-5 sm:p-6 rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-bold mb-4 text-center">{title}</h3>

        {/* Custom content */}
        {children}

        <div className="flex justify-around mt-6 gap-2 items-center">
          {cancelText && (
            <button
              className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 disabled:opacity-50"
              onClick={onClose}
              disabled={loading}
            >
              {cancelText}
            </button>
          )}
          {onSave && (
            <button
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-blue-400 disabled:cursor-not-allowed"
              onClick={onSave}
              disabled={loading}
            >
              {loading ? (
                <Loader inline size="sm" label={loadingText || saveText} />
              ) : (
                saveText
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/////////////////////////////////////////////////////////////////////////
// export default function Modal({
//   show,
//   onClose,
//   title,
//   children,
//   onSave,
//   cancelText = "Cancel", // default
//   saveText = "Save", // default
// }) {
//   if (!show) return null;

//   return (
//     <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex justify-center items-center z-50">
//       <div className="bg-white p-6 rounded-lg w-96">
//         <h3 className="text-lg font-bold mb-4 text-center">{title}</h3>

//         {/* Custom content */}
//         {children}

//         <div className="flex justify-around mt-6 gap-2 items-center">
//           <button
//             className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
//             onClick={onClose}
//           >
//             {cancelText}
//           </button>
//           {onSave && (
//             <button
//               className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
//               onClick={onSave}
//             >
//               {saveText}
//             </button>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }
