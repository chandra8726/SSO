import React from "react";


const SuccessCheck = () => {
  return (
    <div className="success-checkmark">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        width="70"
        height="70"
      >
        <circle
          className="checkmark-circle"
          cx="32"
          cy="32"
          r="28"
          fill="none"
        />
        <path
          className="checkmark-check"
          fill="none"
          d="M20 34l8 8 16-16"
        />
      </svg>
    </div>
  );
};

export default SuccessCheck;
