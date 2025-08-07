const bcrypt = require("bcrypt");
const Customer = require("../../../models/users/customer/customerModel");

const registerCustomer = async (req, res) => {
  try {
    const { fullName, email, contactNumber, password, gender, dob } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const existingCustomer = await Customer.findOne({ where: { email } });
    if (existingCustomer) {
      return res
        .status(409)
        .json({ message: "Customer already exists with this email." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newCustomer = await Customer.create({
      fullName,
      email,
      contactNumber,
      password: hashedPassword,
      gender,
      dob,
      isVerified: true,
    });

    res.status(201).json({
      message: "Customer registered successfully.",
      customer: {
        id: newCustomer.id,
        fullName: newCustomer.fullName,
        email: newCustomer.email,
        contactNumber: newCustomer.contactNumber,
        gender: newCustomer.gender,
        dob: newCustomer.dob,
      },
    });
  } catch (error) {
    console.error("Error registering customer:", error.message);
    res.status(500).json({ message: "Internal server error." });
  }
};

const Product = require("../../../models/shared/productModel");
const Store = require("../../../models/store/storeModel");

const getProductDetails = async (req, res) => {
  const { productId, storeId } = req.params;

  try {
    const product = await Product.findOne({
      where: {
        productID: productId,
        storeID: storeId,
      },
      include: [
        {
          model: Store,
          attributes: [
            "storeID",
            "storeName",
            "stripeAccountId",
            "stripeOnboardingStatus",
            "bankAccountLinked",
            "stripeAccountStatus",
            "stripePublishableKey",
          ],
        },
      ],
    });

    if (!product) {
      return res.status(404).json({ message: "Product or store not found" });
    }

    res.status(200).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const getAllProductsWithStores = async (req, res) => {
  try {
    const products = await Product.findAll({
      include: [Store], // Include store details for each product
    });

    if (!products || products.length === 0) {
      return res.status(404).json({ message: "No products found" });
    }

    res.status(200).json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const updateCustomerDetails = async (req, res) => {
  const { customerId } = req.params;
  const { fullName, contactNumber, gender, dob } = req.body;

  // Ensure that at least one field is provided for update
  if (!fullName && !contactNumber && !gender && !dob) {
    return res
      .status(400)
      .json({ message: "At least one field must be provided to update." });
  }

  try {
    const customer = await Customer.findByPk(customerId);

    if (!customer) {
      return res.status(404).json({ message: "Customer not found." });
    }

    // Update fields if they are provided in the request body
    if (fullName !== undefined) customer.fullName = fullName;
    if (contactNumber !== undefined) customer.contactNumber = contactNumber;
    if (gender !== undefined) customer.gender = gender;
    if (dob !== undefined) customer.dob = dob;

    await customer.save();

    res.status(200).json({
      message: "Customer details updated successfully.",
      customer: {
        id: customer.id,
        fullName: customer.fullName,
        email: customer.email,
        contactNumber: customer.contactNumber,
        gender: customer.gender,
        dob: customer.dob,
      },
    });
  } catch (error) {
    console.error("Error updating customer details:", error.message);
    res.status(500).json({ message: "Internal server error." });
  }
  const getAllCustomers = async (req, res) => {
    try {
      const customers = await Customer.findAll();

      if (!customers || customers.length === 0) {
        return res.status(404).json({ message: "No customers found" });
      }

      res.status(200).json(customers);
    } catch (err) {
      console.error("Error retrieving customers:", err.message);
      res.status(500).json({ message: "Server error" });
    }
  };
};

const getAllCustomers = async (req, res) => {
  try {
    const customers = await Customer.findAll();

    if (!customers || customers.length === 0) {
      return res.status(404).json({ message: "No customers found" });
    }

    res.status(200).json(customers);
  } catch (err) {
    console.error("Error retrieving customers:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

const updatePassword = async (req, res) => {
  const { customerId } = req.params;
  const { oldPassword, newPassword } = req.body;

  try {
    const customer = await Customer.findByPk(customerId);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found." });
    }

    // Check if old password is correct
    const isOldPasswordCorrect = await bcrypt.compare(
      oldPassword,
      customer.password
    );
    if (!isOldPasswordCorrect) {
      return res.status(400).json({ message: "Old password is incorrect." });
    }

    // Hash the new password and update it
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    customer.password = hashedNewPassword;
    await customer.save();

    res.status(200).json({ message: "Password updated successfully." });
  } catch (error) {
    console.error("Error updating password:", error.message);
    res.status(500).json({ message: "Internal server error." });
  }
};

const getCustomerCartHistory = async (req, res) => {
  const { customerId } = req.params;

  try {
    const customer = await Customer.findByPk(customerId);

    if (!customer) {
      return res.status(404).json({ message: "Customer not found." });
    }

    res.status(200).json({
      message: "Cart history retrieved successfully.",
      cartHistory: customer.cartData || [],
    });
  } catch (error) {
    console.error("Error fetching cart history:", error.message);
    res.status(500).json({ message: "Internal server error." });
  }
};

module.exports = {
  registerCustomer,
  getProductDetails,
  getAllProductsWithStores,
  updateCustomerDetails,
  getAllCustomers,
  updatePassword,
  getCustomerCartHistory,
};
