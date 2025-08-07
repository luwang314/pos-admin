import Colors from "../../../constants/Colors";

const Button = ({ children, onClick, variant = "primary", className = "" }) => {
    const baseStyles = "px-4 py-2 rounded-[3px] font-medium transition duration-300";
    
    const variantStyles = {
      primary: { backgroundColor: Colors.btn, color: "#fff", width: "346px" },  // Fixed: Width as a string
      success: { backgroundColor: Colors.success500, color: "#fff", width: "173px" }, 
      danger: { backgroundColor: Colors.danger500, color: "#fff", width: "173px" },  
    };
  
    return (
      <button
        onClick={onClick}
        style={variantStyles[variant]}
        className={`${baseStyles} ${className}`}
      >
        {children}
      </button>
    );
};

export default Button;
