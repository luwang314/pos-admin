const Expenditure = require("../../../models/users/businessOwner/expenditureModel");
const { Op } = require("sequelize");

// Create expenditure (Business Owner only)
const createExpenditure = async (req, res) => {
  try {
    if (req.user.role !== "businessOwner") {
      return res
        .status(403)
        .json({ error: "Only business owners can create expenditures" });
    }

    const { rent, utility } = req.body;
    const expenditure = await Expenditure.create({
      rent,
      utility,
      businessOwnerID: req.user.id,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Expenditure created successfully",
      data: {
        id: expenditure.id,
        rent: expenditure.rent,
        utility: expenditure.utility,
      },
    });
  } catch (error) {
    console.error("[Error] Failed to create expenditure:", {
      error: error.message,
      stack: error.stack, // Only in development
      user: req.user?.id,
      inputData: req.body,
    });

    res.status(500).json({
      error: "Failed to create expenditure",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

const getAllExpenditures = async (req, res) => {
  try {
    console.log("[GET Expenditures] Request received");
    console.log("Query parameters:", req.query);

    const { startDate, endDate } = req.query;
    const where = {};

    // Date filtering
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return res.status(400).json({
          error: "Invalid date format. Use YYYY-MM-DD",
        });
      }

      where.date = {
        [Op.between]: [start, end],
      };
      console.log(`Filtering between ${startDate} and ${endDate}`);
    }

    // Query the database
    const expenditures = await Expenditure.findAll({
      where,
      order: [["date", "DESC"]],
    });

    console.log(`[SUCCESS] Retrieved ${expenditures.length} expenditures`);

    res.status(200).json({
      success: true,
      count: expenditures.length,
      data: expenditures,
      filters: {
        dateRange:
          startDate && endDate ? `${startDate} to ${endDate}` : "All time",
      },
    });
  } catch (error) {
    console.error("[ERROR] Failed to get expenditures:", error.message);
    res.status(500).json({
      success: false,
      error: "Failed to retrieve expenditures",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

const deleteExpenditure = async (req, res) => {
  try {
    console.log("[DELETE] Attempt initiated by:", req.user.id);

    if (req.user.role !== "businessOwner") {
      console.warn(
        `[AUTH FAIL] User ${req.user.id} (${req.user.role}) attempted deletion`
      );
      return res.status(403).json({
        error: "Only business owners can delete expenditures",
      });
    }

    const { id } = req.params;

    // Validate ID is a number
    if (isNaN(id)) {
      console.error("[VALIDATION ERROR] Invalid expenditure ID:", id);
      return res.status(400).json({
        error: "Invalid expenditure ID",
        received: id,
        expected: "Numeric ID",
      });
    }

    const expenditure = await Expenditure.findByPk(id);

    if (!expenditure) {
      console.error("[NOT FOUND] No expenditure with ID:", id);
      return res.status(404).json({
        error: "Expenditure not found",
        attemptedId: id,
      });
    }

    // Verify ownership
    if (expenditure.businessOwnerID !== req.user.id) {
      console.warn(
        `[OWNERSHIP FAIL] User ${req.user.id} tried to delete expenditure ${id} owned by ${expenditure.businessOwnerID}`
      );
      return res.status(403).json({
        error: "You can only delete your own expenditures",
      });
    }

    await expenditure.destroy();
    console.log("[SUCCESS] Deleted expenditure:", id);
    res.status(204).end();
  } catch (error) {
    console.error("[DELETE ERROR]", {
      user: req.user.id,
      params: req.params,
      error: error.message,
      stack: error.stack,
    });
    res.status(500).json({
      error: "Failed to delete expenditure",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

module.exports = {
  createExpenditure,
  deleteExpenditure,
  getAllExpenditures,
};
