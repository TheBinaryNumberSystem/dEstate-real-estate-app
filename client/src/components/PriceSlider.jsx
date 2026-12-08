import { useState, useEffect } from "react";

const PriceSlider = ({ min = 0, max = 1000, step = 5, onChange }) => {
  const [minVal, setMinVal] = useState(min);
  const [maxVal, setMaxVal] = useState(max);

  const minGap = step;

  useEffect(() => {
    if (onChange) {
      onChange({ min: minVal, max: maxVal });
    }
  }, [minVal, maxVal]);

  const handleMinChange = (e) => {
    const value = Math.min(Number(e.target.value), maxVal - minGap);
    setMinVal(value);
  };

  const handleMaxChange = (e) => {
    const value = Math.max(Number(e.target.value), minVal + minGap);
    setMaxVal(value);
  };

  return (
    <div className="w-full max-w-sm mx-auto  p-2 bg-inherit rounded-xl shadow-md">
      {/* Inputs */}
      <div className="flex justify-between gap-2 mb-4">
        <input
          type="number"
          className="w-20 border rounded-lg px-2 py-1 text-center"
          value={minVal}
          min={min}
          max={maxVal - minGap}
          onChange={handleMinChange}
        />
        <span className="self-center text-gray-500">—</span>
        <input
          type="number"
          className="w-20 border rounded-lg px-2 py-1 text-center"
          value={maxVal}
          min={minVal + minGap}
          max={max}
          onChange={handleMaxChange}
        />
      </div>

      {/* Range Slider */}
      <div className="relative h-2 bg-gray-300 rounded">
        {/* track highlight */}
        <div
          className="absolute h-2 bg-slate-500 rounded"
          style={{
            left: `${((minVal - min) / (max - min)) * 100}%`,
            right: `${100 - ((maxVal - min) / (max - min)) * 100}%`,
          }}
        />
        {/* min range */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={minVal}
          onChange={handleMinChange}
          className="absolute w-full h-2 bg-transparent appearance-none"
        />
        {/* max range */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={maxVal}
          onChange={handleMaxChange}
          className="absolute w-full h-2 bg-transparent appearance-none"
        />
      </div>

      {/* Values */}
      <div className="flex justify-between text-sm text-gray-600 mt-2">
        <span>₹{minVal}</span>
        <span>₹{maxVal}</span>
      </div>

      {/* Custom thumb styling */}
      <style>{`
        input[type="range"]::-webkit-slider-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #503f3f;
          border: 2px solid white;
          cursor: pointer;
          appearance: none;
          position: relative;
          z-index: 10;
        }
        input[type="range"]::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #503f3f;
          border: 2px solid white;
          cursor: pointer;
          position: relative;
          z-index: 10;
        }
      `}</style>
    </div>
  );
};

export default PriceSlider;
