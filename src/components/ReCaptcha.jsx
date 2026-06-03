import ReCAPTCHA from "react-google-recaptcha";
import { useRef } from "react";

const CaptchaForm = ({ onCaptchaChange, onRefReady }) => {
    const captchaRef = useRef();
  const handleCaptchaChange = (value) => {
    console.log("Captcha token from Google:", value);
    onCaptchaChange(value); // Pass token to parent
  };

    // Pass the ref back to parent so it can call reset()
  if (onRefReady) {
    onRefReady(captchaRef);
  }

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        width: "744px",
        margin: "16px",
      }}
    >
      <ReCAPTCHA
        ref={captchaRef}
        sitekey="6Lc8Wp4rAAAAAIZqa7FIqVSFkn2yEY_G5t5zpc4m"
        onChange={handleCaptchaChange}
      />
    </div>
  );
};

export default CaptchaForm;
