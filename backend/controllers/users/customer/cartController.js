const Customer = require("../../../models/users/customer/customerModel");

const addToCart = async (req, res) => {
  try {
    const customerId = req.user?.id;
    const { productID, storeID, quantity = 1 } = req.body;

    if (!productID || !storeID) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }

    const parsedQuantity = Number(quantity);
    if (isNaN(parsedQuantity) || parsedQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive number",
      });
    }

    const customer = await Customer.findByPk(customerId);
    if (!customer) {
      return res
        .status(404)
        .json({ success: false, message: "Customer not found" });
    }

    // Initialize and validate cartData
    let cartData =
      typeof customer.cartData === "object" && customer.cartData !== null
        ? { ...customer.cartData }
        : {};

    const cartItemKey = `${storeID}_${productID}`;
    const currentQuantity = Number(cartData[cartItemKey]) || 0;

    cartData[cartItemKey] = currentQuantity + parsedQuantity;

    customer.cartData = cartData;
    await customer.save();

    return res
      .status(200)
      .json({ success: true, message: "Successfully added", cartData });
  } catch (error) {
    console.error("Add to cart error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Error while adding to cart" });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const customerId = req.user?.id;
    const { productID, storeID } = req.body;

    if (!productID || !storeID) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }

    const customer = await Customer.findByPk(customerId);
    if (!customer) {
      return res
        .status(404)
        .json({ success: false, message: "Customer not found" });
    }

    // Initialize and validate cartData
    let cartData =
      typeof customer.cartData === "object" && customer.cartData !== null
        ? { ...customer.cartData }
        : {};

    const cartItemKey = `${storeID}_${productID}`;
    const currentQuantity = Number(cartData[cartItemKey]) || 0;

    if (currentQuantity > 0) {
      if (currentQuantity === 1) {
        delete cartData[cartItemKey];
      } else {
        cartData[cartItemKey] = currentQuantity - 1;
      }
    }

    customer.cartData = cartData;
    await customer.save();

    return res
      .status(200)
      .json({ success: true, message: "Removed successfully", cartData });
  } catch (error) {
    console.error("Remove from cart error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Error while removing from cart" });
  }
};

const getCart = async (req, res) => {
  try {
    const customerId = req.user?.id;

    if (!customerId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const customer = await Customer.findByPk(customerId);
    if (!customer) {
      return res
        .status(404)
        .json({ success: false, message: "Customer not found" });
    }

    let cartData =
      typeof customer.cartData === "object" && customer.cartData !== null
        ? customer.cartData
        : {};

    const normalizedCartData = Object.fromEntries(
      Object.entries(cartData).map(([key, value]) => [key, Number(value) || 0])
    );

    return res
      .status(200)
      .json({ success: true, cartData: normalizedCartData });
  } catch (error) {
    console.error("Get cart error:", error); // Log full error
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message, // Optional: include during dev only
    });
  }
};

module.exports = {
  addToCart,
  removeFromCart,
  getCart,
};
