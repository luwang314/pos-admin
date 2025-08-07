const Product = require("../../../models/shared/productModel");
const Store = require("../../../models/store/storeModel");
const Stock = require("../../../models/store/stockModel");
const CustomAttribute = require("../../../models/shared/customAttributeModel");
const {
  generateQRCode,
  parseQRCode,
  isValidQRCode,
} = require("../../../utils/qrCodeUtils");
const sequelize = require("../../../config/db");
const { Op } = require("sequelize");

const productController = {
  // Create a new product
  createProduct: async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
      const {
        productName,
        category,
        quantity,
        buyingPrice,
        sellingPrice,
        description,
        measurement,
        storeID,
        stockID,
        customAttributes,
      } = req.body;

      // Validate required fields
      if (
        !productName ||
        !category ||
        !quantity ||
        !buyingPrice ||
        !sellingPrice ||
        !description ||
        !storeID ||
        !stockID
      ) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          error: "Missing required fields",
        });
      }

      // Validate numeric fields
      if (isNaN(quantity) || isNaN(buyingPrice) || isNaN(sellingPrice)) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          error: "Quantity, buying price, and selling price must be numbers",
        });
      }

      // Get salesPersonID from JWT token
      const salesPersonID = req.user.id;

      // Parse custom attributes if they exist
      let parsedCustomAttributes = [];
      if (customAttributes) {
        try {
          // Check if customAttributes is already an array
          if (Array.isArray(customAttributes)) {
            parsedCustomAttributes = customAttributes;
          } else {
            // If it's a string, try to parse it as JSON
            parsedCustomAttributes = JSON.parse(customAttributes);
            if (!Array.isArray(parsedCustomAttributes)) {
              throw new Error("Custom attributes must be an array");
            }
          }
        } catch (error) {
          await transaction.rollback();
          return res
            .status(400)
            .json({ error: "Invalid custom attributes format" });
        }
      }

      // Create product within a transaction
      const result = await sequelize.transaction(async (t) => {
        // Generate QR code first
        const qrCode = generateQRCode(storeID, null); // Generate temporary QR code

        // Create the product with QR code
        const product = await Product.create(
          {
            productName,
            category,
            quantity: parseInt(quantity),
            buyingPrice: parseFloat(buyingPrice),
            sellingPrice: parseFloat(sellingPrice),
            description,
            measurement,
            productImage: req.file ? req.file.path : null,
            storeID: parseInt(storeID),
            stockID: parseInt(stockID),
            salesPersonID: parseInt(salesPersonID),
            qrCode, // Include QR code in initial creation
          },
          { transaction: t }
        );

        // Create custom attributes if any
        if (parsedCustomAttributes && parsedCustomAttributes.length > 0) {
          // Validate custom attributes
          const invalidAttributes = parsedCustomAttributes.some(
            (attr) => !attr.attributeName || !attr.attributeValue
          );

          if (invalidAttributes) {
            throw new Error("Custom attributes must have both name and value");
          }

          const attributesToCreate = parsedCustomAttributes.map((attr) => ({
            attributeName: attr.attributeName.trim(),
            attributeValue: attr.attributeValue.trim(),
            productID: product.productID,
          }));

          await CustomAttribute.bulkCreate(attributesToCreate, {
            transaction: t,
          });
        }

        return product;
      });

      // Generate final QR code with product ID and update
      const finalQrCode = generateQRCode(storeID, result.productID);
      await result.update({ qrCode: finalQrCode }, { transaction });

      // Fetch the complete product with attributes
      const createdProduct = await Product.findByPk(result.productID, {
        include: [
          {
            model: CustomAttribute,
            attributes: ["attributeName", "attributeValue"],
          },
        ],
      });

      await transaction.commit();

      res.status(201).json({
        success: true,
        data: createdProduct,
      });
    } catch (error) {
      await transaction.rollback();
      console.error("Error creating product:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  },

  // Create a new product with custom attributes
  createProductWithAttributes: async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
      const {
        productName,
        category,
        quantity,
        buyingPrice,
        sellingPrice,
        description,
        measurement,
        storeID,
        stockID,
        customAttributes,
      } = req.body;

      // Validate required fields
      if (
        !productName ||
        !category ||
        !quantity ||
        !buyingPrice ||
        !sellingPrice ||
        !description ||
        !storeID ||
        !stockID
      ) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          error: "Missing required fields",
        });
      }

      // Validate numeric fields
      if (isNaN(quantity) || isNaN(buyingPrice) || isNaN(sellingPrice)) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          error: "Quantity, buying price, and selling price must be numbers",
        });
      }

      // Check if stock exists and belongs to the store
      const stock = await Stock.findOne({
        where: {
          stockID,
          storeID,
        },
        transaction,
      });

      if (!stock) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          error: "Stock not found or does not belong to the specified store",
        });
      }

      // Get salesPersonID from JWT token
      const salesPersonID = req.user.id;

      // Parse custom attributes if they exist
      let parsedCustomAttributes = [];
      if (customAttributes) {
        try {
          // Check if customAttributes is already an array
          if (Array.isArray(customAttributes)) {
            parsedCustomAttributes = customAttributes;
          } else {
            // If it's a string, try to parse it as JSON
            parsedCustomAttributes = JSON.parse(customAttributes);
            if (!Array.isArray(parsedCustomAttributes)) {
              throw new Error("Custom attributes must be an array");
            }
          }
        } catch (error) {
          await transaction.rollback();
          return res
            .status(400)
            .json({ error: "Invalid custom attributes format" });
        }
      }

      // Create product first
      const product = await Product.create(
        {
          productName,
          category,
          quantity,
          buyingPrice,
          sellingPrice,
          description,
          measurement,
          productImage: req.file ? req.file.path : null,
          storeID,
          stockID,
          salesPersonID: req.user.id,
          qrCode: generateQRCode(storeID, null), // Generate temporary QR code
        },
        { transaction }
      );

      // Generate final QR code and update product
      const finalQrCode = generateQRCode(storeID, product.productID);
      await product.update({ qrCode: finalQrCode }, { transaction });

      // Create custom attributes if any
      if (parsedCustomAttributes && parsedCustomAttributes.length > 0) {
        // Validate custom attributes
        const invalidAttributes = parsedCustomAttributes.some(
          (attr) => !attr.attributeName || !attr.attributeValue
        );

        if (invalidAttributes) {
          throw new Error("Custom attributes must have both name and value");
        }

        const attributesToCreate = parsedCustomAttributes.map((attr) => ({
          attributeName: attr.attributeName.trim(),
          attributeValue: attr.attributeValue.trim(),
          productID: product.productID,
        }));

        await CustomAttribute.bulkCreate(attributesToCreate, {
          transaction,
        });
      }

      // Commit the transaction
      await transaction.commit();

      // Fetch the complete product with attributes
      const createdProduct = await Product.findByPk(product.productID, {
        include: [
          {
            model: CustomAttribute,
            attributes: ["attributeName", "attributeValue"],
          },
        ],
      });

      res.status(201).json({
        success: true,
        data: createdProduct,
      });
    } catch (error) {
      await transaction.rollback();
      console.error("Error creating product:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  },

  // Get product by QR code
  getProductByQRCode: async (req, res) => {
    try {
      const { qrCode } = req.params;
      const product = await Product.findOne({
        where: { qrCode },
        include: [
          {
            model: Store,
            attributes: ["storeName", "storeType"],
          },
          {
            model: Stock,
            attributes: ["stockID"],
          },
        ],
      });

      if (!product) {
        return res.status(404).json({
          success: false,
          error: "Product not found",
        });
      }

      res.status(200).json({
        success: true,
        data: product,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  },

  // Get all products with pagination and search
  getAllProducts: async (req, res) => {
    try {
      const { storeID, page = 1, limit = 4, search, category } = req.query;

      if (!storeID) {
        return res.status(400).json({ error: "Store ID is required" });
      }

      const offset = (page - 1) * limit;

      const whereClause = {
        storeID: parseInt(storeID),
      };

      if (search) {
        whereClause[Op.or] = [
          { productName: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
        ];
      }

      if (category) {
        whereClause.category = category;
      }

      const { count, rows: products } = await Product.findAndCountAll({
        where: whereClause,
        limit: parseInt(limit),
        offset,
        attributes: [
          "productID",
          "productName",
          "category",
          "quantity",
          "sellingPrice",
          "productImage",
          "storeID",
        ],
      });

      const formattedProducts = products.map((product) => ({
        id: product.productID,
        name: product.productName,
        category: product.category,
        quantity: product.quantity,
        price: product.sellingPrice,
        image: product.productImage,
        storeID: product.storeID,
        qrCode: {
          data: `productID=${product.productID}&shopID=${product.storeID}`,
          size: 200,
          level: "H",
          includeMargin: true,
        },
      }));

      res.json({
        success: true,
        data: {
          products: formattedProducts,
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalProducts: count,
        },
      });
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  },

  // Get product by ID with custom attributes
  getProductById: async (req, res) => {
    try {
      const { productID } = req.params;

      // First get the product
      const product = await Product.findByPk(productID);

      if (!product) {
        return res.status(404).json({
          success: false,
          error: "Product not found",
        });
      }

      // Then get the associated stock using the product's stockID
      const stock = await Stock.findByPk(product.stockID);

      // Get custom attributes for the product
      const customAttributes = await CustomAttribute.findAll({
        where: { productID: product.productID },
        attributes: ["attributeName", "attributeValue"],
      });

      // Format the response
      const formattedProduct = {
        productID: product.productID,
        productName: product.productName,
        category: product.category,
        quantity: product.quantity,
        buyingPrice: product.buyingPrice,
        sellingPrice: product.sellingPrice,
        description: product.description,
        measurement: product.measurement,
        productImage: product.productImage,
        qrCode: product.qrCode,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
        Stock: stock
          ? {
              stockID: stock.stockID,
              createdAt: stock.createdAt,
            }
          : null,
        CustomAttributes: customAttributes || [],
      };

      res.status(200).json({
        success: true,
        data: formattedProduct,
      });
    } catch (error) {
      console.error("Error getting product:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  },
};

module.exports = productController;
