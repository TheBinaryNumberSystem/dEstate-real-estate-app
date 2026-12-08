import { useState, useEffect, useRef } from "react";

const PriceSlider = ({ min = 0, max = 1000, step = 5, onChange }) => {
  const [minVal, setMinVal] = useState(min);
  const [maxVal, setMaxVal] = useState(max);
  const [minInput, setMinInput] = useState(String(min));
  const [maxInput, setMaxInput] = useState(String(max));
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const minGap = step;

  const getRangeError = (minStr, maxStr) => {
    if (minStr.trim() === "" || maxStr.trim() === "") {
      return "Please enter both 'From' and 'To' prices.";
    }
    const fromVal = Number(minStr);
    const toVal = Number(maxStr);
    if (Number.isNaN(fromVal) || Number.isNaN(toVal)) {
      return "Please enter valid numbers for the price range.";
    }
    if (fromVal < min || toVal > max) {
      return `Price must be between ₹${min.toLocaleString(
        "en-IN"
      )} and ₹${max.toLocaleString("en-IN")}.`;
    }
    if (fromVal >= toVal) {
      return "'From' price must be less than 'To' price.";
    }
    return "";
  };

  const rangeError = getRangeError(minInput, maxInput);

  useEffect(() => {
    if (onChangeRef.current) {
      onChangeRef.current({ min: minVal, max: maxVal, error: rangeError });
    }
  }, [minVal, maxVal, rangeError]);

  // Typing in Min input: allow clearing & typing freely without overwriting
  const handleMinInputChange = (e) => {
    const raw = e.target.value;
    setMinInput(raw);

    if (raw.trim() === "") {
      setMinVal(min);
      return;
    }

    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      setMinVal(Math.max(min, Math.min(parsed, max)));
    }
  };

  // Typing in Max input: allow clearing & typing freely without overwriting
  const handleMaxInputChange = (e) => {
    const raw = e.target.value;
    setMaxInput(raw);

    if (raw.trim() === "") {
      setMaxVal(max);
      return;
    }

    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      setMaxVal(Math.max(min, Math.min(parsed, max)));
    }
  };

  // Dragging range sliders: enforce gap and sync text inputs
  const handleMinSliderChange = (e) => {
    const value = Math.min(Number(e.target.value), maxVal - minGap);
    const safeValue = Math.max(min, value);
    setMinVal(safeValue);
    setMinInput(String(safeValue));
  };

  const handleMaxSliderChange = (e) => {
    const value = Math.max(Number(e.target.value), minVal + minGap);
    const safeValue = Math.min(max, value);
    setMaxVal(safeValue);
    setMaxInput(String(safeValue));
  };

  const isRangeValid = !rangeError && minVal < maxVal;
  const safeMinPercent = isRangeValid
    ? Math.max(0, Math.min(100, ((minVal - min) / (max - min)) * 100))
    : 0;
  const safeMaxPercent = isRangeValid
    ? Math.max(0, Math.min(100, ((maxVal - min) / (max - min)) * 100))
    : 0;

  return (
    <div
      className={`w-full max-w-sm mx-auto p-2 bg-inherit rounded-xl shadow-md ${
        rangeError ? "ring-1 ring-red-400" : ""
      }`}
    >
      {/* Inputs */}
      <div className="flex justify-between items-center gap-2 mb-4">
        <input
          type="number"
          min={min}
          max={max}
          placeholder="From"
          aria-label="Minimum price"
          className={`w-full min-w-0 flex-1 border rounded-lg px-2 py-1 text-center text-xs sm:text-sm bg-white ${
            rangeError ? "border-red-500 focus:outline-red-500" : ""
          }`}
          value={minInput}
          onChange={handleMinInputChange}
        />
        <span className="self-center text-gray-500 shrink-0">—</span>
        <input
          type="number"
          min={min}
          max={max}
          placeholder="To"
          aria-label="Maximum price"
          className={`w-full min-w-0 flex-1 border rounded-lg px-2 py-1 text-center text-xs sm:text-sm bg-white ${
            rangeError ? "border-red-500 focus:outline-red-500" : ""
          }`}
          value={maxInput}
          onChange={handleMaxInputChange}
        />
      </div>

      {/* Range Slider */}
      <div className="relative h-2 bg-gray-300 rounded">
        {/* track highlight */}
        <div
          className="absolute h-2 bg-slate-500 rounded"
          style={{
            left: `${safeMinPercent}%`,
            right: `${100 - safeMaxPercent}%`,
          }}
        />
        {/* min range */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={Math.min(minVal, maxVal)}
          onChange={handleMinSliderChange}
          style={{ zIndex: minVal > max - (max - min) * 0.1 ? 20 : 10 }}
          className="price-range-slider absolute w-full h-2 bg-transparent appearance-none pointer-events-none"
        />
        {/* max range */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={Math.max(minVal, maxVal)}
          onChange={handleMaxSliderChange}
          style={{ zIndex: 15 }}
          className="price-range-slider absolute w-full h-2 bg-transparent appearance-none pointer-events-none"
        />
      </div>

      {/* Values */}
      <div className="flex justify-between text-xs sm:text-sm text-gray-600 mt-2">
        <span>₹{minVal.toLocaleString("en-IN")}</span>
        <span>₹{maxVal.toLocaleString("en-IN")}</span>
      </div>

      {rangeError && (
        <p className="text-red-600 text-xs font-medium mt-2">{rangeError}</p>
      )}

      {/* Custom thumb styling */}
      <style>{`
        .price-range-slider::-webkit-slider-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #503f3f;
          border: 2px solid white;
          cursor: pointer;
          appearance: none;
          pointer-events: auto;
          position: relative;
        }
        .price-range-slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #503f3f;
          border: 2px solid white;
          cursor: pointer;
          pointer-events: auto;
          position: relative;
        }
      `}</style>
    </div>
  );
};

export default PriceSlider;
