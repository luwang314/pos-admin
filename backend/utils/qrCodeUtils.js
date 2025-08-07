const crypto = require("crypto");

// Function to generate a unique QR code identifier
const generateQRCode = (storeID, productID) => {
  // Format the QR code as URL parameters
  return `productID=${productID}&shopID=${storeID}`;
};

// Function to parse QR code and extract storeID and productID
const parseQRCode = (qrCode) => {
  try {
    // Parse URL parameters
    const params = new URLSearchParams(qrCode);
    const productID = params.get("productID");
    const shopID = params.get("shopID");

    if (!productID || !shopID) {
      throw new Error("Invalid QR code format");
    }

    return {
      storeID: parseInt(shopID),
      productID: parseInt(productID),
    };
  } catch (error) {
    throw new Error("Invalid QR code format");
  }
};

// Function to validate QR code format
const isValidQRCode = (qrCode) => {
  try {
    const { storeID, productID } = parseQRCode(qrCode);
    return !isNaN(storeID) && !isNaN(productID);
  } catch (error) {
    return false;
  }
};

module.exports = {
  generateQRCode,
  parseQRCode,
  isValidQRCode,
};
