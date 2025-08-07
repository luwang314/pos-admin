const Stock = require("../../models/store/stockModel");
const Store = require("../../models/store/storeModel");
const sequelize = require("../../config/db");
const { Op } = require("sequelize");

const stockController = {
  // Create a new stock
  createStock: async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
      const {
        productsTotal,
        importTax,
        transportationCost,
        miscelleneousExpense,
      } = req.body;
      const storeID = req.params.storeID;
      const salesPersonID = req.user.id;

      // Validate required fields
      if (
        !productsTotal ||
        !importTax ||
        !transportationCost ||
        !miscelleneousExpense ||
        !storeID
      ) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          error: "Missing required fields",
        });
      }

      // Validate numeric fields
      if (
        isNaN(productsTotal) ||
        isNaN(importTax) ||
        isNaN(transportationCost) ||
        isNaN(miscelleneousExpense)
      ) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          error: "All values must be numbers",
        });
      }

      // Calculate total cost
      const totalCost =
        Number(productsTotal) +
        Number(importTax) +
        Number(transportationCost) +
        Number(miscelleneousExpense);

      // Create the stock
      const stock = await Stock.create(
        {
          productsTotal,
          importTax,
          transportationCost,
          miscelleneousExpense,
          totalCost,
          salesPersonID,
          storeID,
        },
        { transaction }
      );

      await transaction.commit();

      res.status(201).json({
        success: true,
        data: stock,
      });
    } catch (error) {
      await transaction.rollback();
      console.error("Error creating stock:", error);
      if (error.name === "SequelizeValidationError") {
        return res.status(400).json({
          success: false,
          error: error.errors.map((e) => e.message).join(", "),
        });
      }
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  },

  // Get stock by ID
  getStockById: async (req, res) => {
    try {
      const { stockID } = req.params;

      const stock = await Stock.findByPk(stockID, {
        include: [
          {
            model: Store,
            attributes: ["storeName", "storeType"],
          },
        ],
      });

      if (!stock) {
        return res.status(404).json({
          success: false,
          error: "Stock not found",
        });
      }

      res.status(200).json({
        success: true,
        data: stock,
      });
    } catch (error) {
      console.error("Error getting stock:", error);
      if (error.name === "SequelizeValidationError") {
        return res.status(400).json({
          success: false,
          error: error.errors.map((e) => e.message).join(", "),
        });
      }
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  },

  // Get all stocks for a salesperson with pagination
  getStocksBySalesPerson: async (req, res) => {
    try {
      const salesPersonID = req.user.id;
      const { storeID, page = 1, limit = 4 } = req.query;

      if (!storeID) {
        return res.status(400).json({
          success: false,
          error: "Store ID is required",
        });
      }

      const offset = (page - 1) * limit;

      const whereClause = {
        storeID,
        salesPersonID,
      };

      const { count, rows: stocks } = await Stock.findAndCountAll({
        where: whereClause,
        limit: parseInt(limit),
        offset,
        order: [["createdAt", "DESC"]],
        include: [
          {
            model: Store,
            attributes: ["storeName", "storeType"],
          },
        ],
        attributes: [
          "stockID",
          "productsTotal",
          "importTax",
          "transportationCost",
          "miscelleneousExpense",
          "totalCost",
          "createdAt",
        ],
      });

      const formattedStocks = stocks.map((stock) => ({
        id: stock.stockID,
        productsTotal: Number(stock.productsTotal),
        importTax: Number(stock.importTax),
        transportationCost: Number(stock.transportationCost),
        miscelleneousExpense: Number(stock.miscelleneousExpense),
        totalCost: Number(stock.totalCost),
        createdAt: stock.createdAt,
        storeDetails: {
          storeID: stock.storeID,
          storeName: stock.Store?.storeName,
          storeType: stock.Store?.storeType,
        },
      }));

      res.status(200).json({
        success: true,
        data: {
          stocks: formattedStocks,
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalStocks: count,
        },
      });
    } catch (error) {
      console.error("Error getting stocks:", error);
      if (error.name === "SequelizeValidationError") {
        return res.status(400).json({
          success: false,
          error: error.errors.map((e) => e.message).join(", "),
        });
      }
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  },
};

module.exports = stockController;
