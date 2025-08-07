import { useState, useEffect } from "react";
import {
  FiPlus,
  FiList,
  FiUpload,
  FiTrash2,
  FiChevronRight,
  FiChevronLeft,
  FiSearch,
  FiFilter,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { fetchStocks } from "../../../store/stockSlice";
import { fetchProducts, createProduct } from "../../../store/productSlice";
import QRCode from "qrcode";
import ProductList from "../components/ProductList";

const ManageProducts = () => {
  const dispatch = useDispatch();
  const { stocks = [], loading: stocksLoading } = useSelector(
    (state) => state.stock || { stocks: [], loading: false }
  );
  const { currentStore } = useSelector((state) => state.store);
  const { user } = useSelector((state) => state.auth);

  const [activeTab, setActiveTab] = useState("list");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    productName: "",
    category: "",
    quantity: "",
    buyingPrice: "",
    sellingPrice: "",
    description: "",
    measurement: "",
    stockID: "",
    productImage: null,
    customAttributes: [],
  });
  const [previewImage, setPreviewImage] = useState(null);
  const [attributeInputs, setAttributeInputs] = useState([]);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;
  const [categories] = useState([
    "Electronics",
    "Clothing",
    "Food & Beverages",
    "Home & Kitchen",
    "Beauty & Personal Care",
    "Sports & Outdoors",
    "Books & Stationery",
    "Toys & Games",
    "Health & Wellness",
    "Automotive",
  ]);
  const [generatedQRCode, setGeneratedQRCode] = useState(null);
  const [showQRModal, setShowQRModal] = useState(false);
  const [lastAddedProductName, setLastAddedProductName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const [isStockDropdownOpen, setIsStockDropdownOpen] = useState(false);

  // Fetch stocks when component mounts
  useEffect(() => {
    if (currentStore?.storeID) {
      console.log("Fetching stocks for store:", currentStore.storeID);
      dispatch(
        fetchStocks({ storeID: currentStore.storeID, page: 1, limit: 10 })
      );
    }
  }, [dispatch, currentStore]);

  // Get the 5 most recent stocks
  const recentStocks =
    Array.isArray(stocks) && stocks.length > 0
      ? [...stocks]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5)
      : [];

  // Debug logs
  useEffect(() => {
    console.log("Current stocks:", stocks);
    console.log("Recent stocks:", recentStocks);
  }, [stocks, recentStocks]);

  // Format stock information for display
  const formatStockInfo = (stock) => {
    if (!stock) return "Select a stock";
    const date = new Date(stock.createdAt).toLocaleDateString();
    return `Stock #${stock.id || stock.stockID} | Date: ${date}`;
  };

  // Debug logs for stock selection
  useEffect(() => {
    console.log("Current formData stockID:", formData.stockID);
    console.log("Available stocks:", stocks);
    if (formData.stockID) {
      const selectedStock = stocks.find(
        (s) =>
          s.id === Number(formData.stockID) ||
          s.stockID === Number(formData.stockID)
      );
      console.log("Selected stock:", selectedStock);
    }
  }, [formData.stockID, stocks]);

  // Fetch products with search and sort
  useEffect(() => {
    const fetchProductsData = async () => {
      if (!currentStore?.storeID) return;

      try {
        setLoading(true);
        const result = await dispatch(
          fetchProducts({
            storeID: currentStore.storeID,
            page: currentPage,
            limit: itemsPerPage,
            search: searchTerm,
          })
        );

        if (result.payload) {
          setProducts(result.payload.products || []);
        } else {
          setProducts([]);
        }
      } catch (error) {
        toast.error("Failed to fetch products");
        console.error("Error fetching products:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProductsData();
  }, [dispatch, currentStore, currentPage, itemsPerPage, searchTerm]);

  // Calculate pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = (products || []).slice(
    indexOfFirstItem,
    indexOfLastItem
  );
  const totalPages = Math.ceil((products?.length || 0) / itemsPerPage);

  const handleSort = (field) => {
    if (field === sortField) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ["image/jpeg", "image/png", "image/gif"];
      if (!validTypes.includes(file.type)) {
        toast.error("Please upload a valid image file (JPEG, PNG, or GIF)");
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }

      setFormData((prev) => ({
        ...prev,
        productImage: file,
      }));
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleAttributeChange = (index, field, value) => {
    setAttributeInputs((prev) => {
      const newInputs = [...prev];
      if (!newInputs[index]) {
        newInputs[index] = { attributeName: "", attributeValue: "" };
      }
      newInputs[index] = {
        ...newInputs[index],
        [field]: value,
      };
      return newInputs;
    });
  };

  const addAttributeInput = () => {
    setAttributeInputs((prev) => [
      ...prev,
      { attributeName: "", attributeValue: "" },
    ]);
  };

  const addAllAttributes = () => {
    // Filter out any empty attributes and ensure both fields are present
    const validAttributes = attributeInputs
      .filter(
        (attr) =>
          attr &&
          attr.attributeName &&
          attr.attributeValue &&
          attr.attributeName.trim() &&
          attr.attributeValue.trim()
      )
      .map((attr) => ({
        attributeName: attr.attributeName.trim(),
        attributeValue: attr.attributeValue.trim(),
      }));

    if (validAttributes.length === 0) {
      toast.error("Please add at least one valid attribute");
      return;
    }

    // Update formData with the new attributes
    setFormData((prev) => {
      const updatedFormData = {
        ...prev,
        customAttributes: [...prev.customAttributes, ...validAttributes],
      };
      console.log("Updated formData with attributes:", updatedFormData);
      return updatedFormData;
    });

    // Clear the input fields
    setAttributeInputs([]);

    // Log the updated attributes for debugging
    console.log("Added attributes:", validAttributes);
  };

  const removeAttribute = (index) => {
    setFormData((prev) => {
      const updatedAttributes = [...prev.customAttributes];
      updatedAttributes.splice(index, 1);
      return {
        ...prev,
        customAttributes: updatedAttributes,
      };
    });
  };

  const validateStep = (step) => {
    switch (step) {
      case 1:
        if (!formData.stockID) {
          toast.error("Please select a stock");
          return false;
        }
        if (!formData.productName?.trim()) {
          toast.error("Please enter product name");
          return false;
        }
        if (!formData.category) {
          toast.error("Please select a category");
          return false;
        }
        if (!formData.productImage) {
          toast.error("Please upload a product image");
          return false;
        }
        return true;
      case 2:
        if (
          !formData.quantity ||
          isNaN(formData.quantity) ||
          Number(formData.quantity) <= 0
        ) {
          toast.error("Please enter a valid quantity");
          return false;
        }
        if (
          !formData.buyingPrice ||
          isNaN(formData.buyingPrice) ||
          Number(formData.buyingPrice) <= 0
        ) {
          toast.error("Please enter a valid buying price");
          return false;
        }
        if (
          !formData.sellingPrice ||
          isNaN(formData.sellingPrice) ||
          Number(formData.sellingPrice) <= 0
        ) {
          toast.error("Please enter a valid selling price");
          return false;
        }
        if (Number(formData.sellingPrice) <= Number(formData.buyingPrice)) {
          toast.error("Selling price must be greater than buying price");
          return false;
        }
        return true;
      case 3:
        if (!formData.description?.trim()) {
          toast.error("Please enter product description");
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      if (validateStep(currentStep)) {
        setCurrentStep(currentStep + 1);
      } else {
        // Show specific error messages for each step
        switch (currentStep) {
          case 1:
            if (!formData.stockID) {
              toast.error("Please select a stock");
            }
            if (!formData.productName?.trim()) {
              toast.error("Please enter product name");
            }
            if (!formData.category) {
              toast.error("Please select a category");
            }
            if (!formData.productImage) {
              toast.error("Please upload a product image");
            }
            break;
          case 2:
            if (
              !formData.quantity ||
              isNaN(formData.quantity) ||
              Number(formData.quantity) <= 0
            ) {
              toast.error("Please enter a valid quantity");
            }
            if (
              !formData.buyingPrice ||
              isNaN(formData.buyingPrice) ||
              Number(formData.buyingPrice) <= 0
            ) {
              toast.error("Please enter a valid buying price");
            }
            if (
              !formData.sellingPrice ||
              isNaN(formData.sellingPrice) ||
              Number(formData.sellingPrice) <= 0
            ) {
              toast.error("Please enter a valid selling price");
            }
            if (Number(formData.sellingPrice) <= Number(formData.buyingPrice)) {
              toast.error("Selling price must be greater than buying price");
            }
            break;
          case 3:
            if (!formData.description?.trim()) {
              toast.error("Please enter product description");
            }
            break;
          default:
            break;
        }
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const resetFormData = () => {
    setFormData({
      productName: "",
      category: "",
      quantity: "",
      buyingPrice: "",
      sellingPrice: "",
      description: "",
      measurement: "",
      stockID: "",
      productImage: null,
      customAttributes: [],
    });
    setPreviewImage(null);
    setAttributeInputs([]);
  };

  const handleSubmit = async (e) => {
    if (e) {
      e.preventDefault();
    }
    try {
      // Validate required fields
      if (!formData.stockID) {
        toast.error("Please select a stock");
        return;
      }

      // Log form data before submission
      console.log("Submitting form data:", {
        ...formData,
        stockID: Number(formData.stockID),
        storeID: currentStore?.storeID,
      });

      // Create FormData object
      const formDataToSend = new FormData();

      // Append all required fields
      formDataToSend.append("productName", formData.productName);
      formDataToSend.append("category", formData.category);
      formDataToSend.append("quantity", formData.quantity);
      formDataToSend.append("buyingPrice", formData.buyingPrice);
      formDataToSend.append("sellingPrice", formData.sellingPrice);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("stockID", Number(formData.stockID)); // Ensure stockID is a number
      formDataToSend.append("storeID", currentStore.storeID);

      // Append optional fields if they exist
      if (formData.measurement) {
        formDataToSend.append("measurement", formData.measurement);
      }

      // Handle custom attributes
      if (formData.customAttributes && formData.customAttributes.length > 0) {
        formDataToSend.append(
          "customAttributes",
          JSON.stringify(formData.customAttributes)
        );
      }

      // Append image if exists
      if (formData.productImage) {
        formDataToSend.append("productImage", formData.productImage);
      }

      // Log the form data being sent
      console.log("Form data being sent:", {
        productName: formData.productName,
        category: formData.category,
        quantity: formData.quantity,
        buyingPrice: formData.buyingPrice,
        sellingPrice: formData.sellingPrice,
        description: formData.description,
        measurement: formData.measurement,
        storeID: currentStore.storeID,
        stockID: formData.stockID,
        productImage: formData.productImage
          ? {
              name: formData.productImage.name,
              type: formData.productImage.type,
              size: formData.productImage.size,
            }
          : null,
        customAttributes: formData.customAttributes,
      });

      // Dispatch the createProduct action
      const result = await dispatch(createProduct(formDataToSend));

      // Only show success message if the server response indicates success
      if (result?.payload?.success) {
        toast.success(result.payload.message || "Product added successfully");

        // Generate QR code
        if (result.payload.data?.productID && currentStore?.storeID) {
          try {
            const qrData = `productID=${result.payload.data.productID}&shopID=${currentStore.storeID}`;
            const qrCodeUrl = await QRCode.toDataURL(qrData);
            setGeneratedQRCode(qrCodeUrl);
            setShowQRModal(true);
          } catch (error) {
            console.error("Error generating QR code:", error);
            toast.error("Failed to generate QR code");
          }
        }

        // Refresh the products list
        const fetchResult = await dispatch(
          fetchProducts({
            storeID: currentStore.storeID,
            page: currentPage,
            limit: itemsPerPage,
            search: searchTerm,
          })
        );

        if (fetchResult.payload) {
          setProducts(fetchResult.payload.products || []);
        }
      } else {
        toast.error(result?.payload?.message || "Failed to add product");
      }

      resetFormData();
      setCurrentStep(1);
    } catch (error) {
      console.error("Error adding product:", error);
      toast.error(error.message || "Failed to add product");
    }
  };

  const handleDownloadQR = () => {
    if (generatedQRCode) {
      const link = document.createElement("a");
      link.href = generatedQRCode;
      const productName = lastAddedProductName?.trim() || "product";
      const sanitizedProductName = productName
        .replace(/[^a-zA-Z0-9]/g, "_")
        .toLowerCase();
      const timestamp = new Date().getTime();
      link.download = `qr_${sanitizedProductName}_${timestamp}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleEditProduct = (product) => {
    // TODO: Implement edit functionality
    console.log("Edit product:", product);
  };

  const handleDeleteProduct = (product) => {
    // TODO: Implement delete functionality
    console.log("Delete product:", product);
  };

  if (loading || stocksLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-600"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-4">
      {/* Tabs */}
      <div className="flex-none flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
        <div className="flex space-x-3">
          <button
            onClick={() => setActiveTab("list")}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg cursor-pointer ${
              activeTab === "list"
                ? "bg-green-500 text-white"
                : "bg-gray-200 text-gray-700"
            }`}
          >
            <FiList />
            <span>Product List</span>
          </button>
          <button
            onClick={() => setActiveTab("add")}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg cursor-pointer ${
              activeTab === "add"
                ? "bg-green-500 text-white"
                : "bg-gray-200 text-gray-700"
            }`}
          >
            <FiPlus />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === "list" ? (
          <ProductList
            products={products}
            onEdit={handleEditProduct}
            onDelete={handleDeleteProduct}
          />
        ) : (
          <div className="bg-white rounded-lg shadow-md h-full overflow-hidden">
            <div className="p-4 h-full overflow-auto">
              <h2 className="text-lg text-left font-semibold mb-3">
                Add New Product
              </h2>

              {/* Progress Steps */}
              <div className="flex justify-between items-center mb-6">
                {[1, 2, 3].map((step) => (
                  <div key={step} className="flex items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        currentStep >= step
                          ? "bg-green-500 text-white"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {step}
                    </div>
                    {step < 3 && (
                      <div
                        className={`h-1 w-16 mx-2 ${
                          currentStep > step ? "bg-green-500" : "bg-gray-200"
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6"
              >
                {/* Step 1: Basic Information */}
                {currentStep === 1 && (
                  <>
                    <div>
                      <div className="mb-4">
                        <label className="block text-left font-medium">
                          Stock
                        </label>
                        <div className="relative">
                          <div
                            onClick={() =>
                              setIsStockDropdownOpen(!isStockDropdownOpen)
                            }
                            className="w-full border p-2 rounded mt-1 cursor-pointer bg-white flex items-center justify-between"
                          >
                            <span>
                              {formData.stockID
                                ? formatStockInfo(
                                    stocks.find(
                                      (s) =>
                                        s.id === Number(formData.stockID) ||
                                        s.stockID === Number(formData.stockID)
                                    )
                                  )
                                : "Select a stock"}
                            </span>
                            <svg
                              className={`w-4 h-4 transition-transform ${
                                isStockDropdownOpen ? "rotate-180" : ""
                              }`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M19 9l-7 7-7-7"
                              />
                            </svg>
                          </div>
                          {isStockDropdownOpen && (
                            <div className="absolute z-10 w-full mt-1 bg-white border rounded shadow-lg max-h-60 overflow-auto">
                              {recentStocks.length > 0 ? (
                                recentStocks.map((stock) => (
                                  <div
                                    key={stock.id || stock.stockID}
                                    onClick={() => {
                                      console.log("Selected stock:", stock);
                                      setFormData((prev) => ({
                                        ...prev,
                                        stockID: (
                                          stock.id || stock.stockID
                                        ).toString(),
                                      }));
                                      setIsStockDropdownOpen(false);
                                    }}
                                    className="p-2 hover:bg-gray-100 cursor-pointer"
                                  >
                                    {formatStockInfo(stock)}
                                  </div>
                                ))
                              ) : (
                                <div className="p-2 text-gray-500">
                                  No stocks available
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        {formData.stockID && (
                          <div className="mt-2 p-3 bg-gray-50 rounded-md text-sm">
                            <p className="font-medium text-gray-700">
                              <span className="font-bold">Selected Stock:</span>{" "}
                              {formatStockInfo(
                                stocks.find(
                                  (s) =>
                                    s.id === Number(formData.stockID) ||
                                    s.stockID === Number(formData.stockID)
                                )
                              )}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="mb-4">
                        <label className="block text-left font-medium">
                          Product Name
                        </label>
                        <input
                          type="text"
                          name="productName"
                          value={formData.productName}
                          onChange={handleInputChange}
                          className="w-full border p-2 rounded mt-1 cursor-pointer"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-4">
                        <label className="block text-left font-medium">
                          Category
                        </label>
                        <select
                          name="category"
                          value={formData.category}
                          onChange={handleInputChange}
                          className="w-full border p-2 rounded mt-1 cursor-pointer"
                          required
                        >
                          <option value="">Select a category</option>
                          {categories.map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="mb-4">
                        <label className="block text-left font-medium">
                          Product Image
                        </label>
                        <div className="border p-3 rounded w-full">
                          <p className="text-gray-600 text-sm text-center mb-2">
                            Product Image
                          </p>
                          <label className="flex items-center justify-center bg-gray-100 p-2 rounded-md cursor-pointer hover:bg-gray-200 transition-colors">
                            <FiUpload className="text-gray-600 mr-2" />
                            <span className="text-gray-600 text-sm truncate">
                              {formData.productImage
                                ? formData.productImage.name
                                : "Choose Image"}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageChange}
                              className="hidden"
                            />
                          </label>
                          {previewImage && (
                            <div className="mt-2">
                              <img
                                src={previewImage}
                                alt="Product Preview"
                                className="w-full h-24 object-cover rounded-md"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Step 2: Pricing and Details */}
                {currentStep === 2 && (
                  <>
                    <div>
                      <div className="mb-4">
                        <label className="block text-left font-medium">
                          Quantity
                        </label>
                        <input
                          type="number"
                          name="quantity"
                          value={formData.quantity}
                          onChange={handleInputChange}
                          className="w-full border p-2 rounded mt-1 cursor-pointer"
                          required
                          min="1"
                        />
                      </div>

                      <div className="mb-4">
                        <label className="block text-left font-medium">
                          Buying Price
                        </label>
                        <input
                          type="number"
                          name="buyingPrice"
                          value={formData.buyingPrice}
                          onChange={handleInputChange}
                          className="w-full border p-2 rounded mt-1 cursor-pointer"
                          required
                          min="0"
                        />
                      </div>

                      <div className="mb-4">
                        <label className="block text-left font-medium">
                          Selling Price
                        </label>
                        <input
                          type="number"
                          name="sellingPrice"
                          value={formData.sellingPrice}
                          onChange={handleInputChange}
                          className="w-full border p-2 rounded mt-1 cursor-pointer"
                          required
                          min="0"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-4">
                        <label className="block text-left font-medium">
                          Measurement (Optional)
                        </label>
                        <input
                          type="text"
                          name="measurement"
                          value={formData.measurement}
                          onChange={handleInputChange}
                          className="w-full border p-2 rounded mt-1 cursor-pointer"
                          placeholder="e.g., kg, pcs, ml"
                        />
                      </div>

                      <div className="mb-4">
                        <label className="block text-left font-medium">
                          Description
                        </label>
                        <textarea
                          name="description"
                          value={formData.description}
                          onChange={handleInputChange}
                          className="w-full border p-2 rounded mt-1 cursor-pointer"
                          rows={3}
                          required
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* Step 3: Custom Attributes */}
                {currentStep === 3 && (
                  <div className="col-span-1 sm:col-span-2">
                    <div className="space-y-4">
                      <p className="text-sm text-gray-600 mb-4">
                        Custom Attributes (Optional)
                      </p>
                      {/* Existing Attributes */}
                      {formData.customAttributes.map((attr, index) => (
                        <div
                          key={index}
                          className="flex items-center space-x-2"
                        >
                          <div className="flex-1">
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <input
                                  type="text"
                                  value={attr.attributeName}
                                  className="w-full border p-2 rounded cursor-pointer"
                                  disabled
                                />
                              </div>
                              <div>
                                <input
                                  type="text"
                                  value={attr.attributeValue}
                                  className="w-full border p-2 rounded cursor-pointer"
                                  disabled
                                />
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeAttribute(index)}
                            className="text-red-500 hover:text-red-700 cursor-pointer"
                          >
                            <FiTrash2 className="w-5 h-5" />
                          </button>
                        </div>
                      ))}

                      {/* Add New Attribute Button */}
                      <button
                        type="button"
                        onClick={addAttributeInput}
                        className="flex items-center space-x-2 text-green-500 hover:text-green-600 cursor-pointer"
                      >
                        <FiPlus className="w-5 h-5" />
                        <span>Add Custom Attribute</span>
                      </button>

                      {/* Multiple Attribute Input Forms */}
                      {attributeInputs.map((input, index) => (
                        <div
                          key={index}
                          className="flex items-center space-x-2"
                        >
                          <div className="flex-1">
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <input
                                  type="text"
                                  value={input.attributeName}
                                  onChange={(e) =>
                                    handleAttributeChange(
                                      index,
                                      "attributeName",
                                      e.target.value
                                    )
                                  }
                                  placeholder="Attribute Name"
                                  className="w-full border p-2 rounded cursor-pointer"
                                />
                              </div>
                              <div>
                                <input
                                  type="text"
                                  value={input.attributeValue}
                                  onChange={(e) =>
                                    handleAttributeChange(
                                      index,
                                      "attributeValue",
                                      e.target.value
                                    )
                                  }
                                  placeholder="Attribute Value"
                                  className="w-full border p-2 rounded cursor-pointer"
                                />
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setAttributeInputs((prev) => {
                                const newInputs = [...prev];
                                newInputs.splice(index, 1);
                                return newInputs;
                              });
                            }}
                            className="text-red-500 hover:text-red-700 cursor-pointer"
                          >
                            <FiTrash2 className="w-5 h-5" />
                          </button>
                        </div>
                      ))}

                      {/* Add All Attributes Button */}
                      {attributeInputs.length > 0 && (
                        <div className="flex justify-center gap-4 sm:gap-7">
                          <button
                            type="button"
                            onClick={addAllAttributes}
                            className="w-40 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition duration-300 cursor-pointer"
                          >
                            Include All
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="col-span-1 sm:col-span-2 flex justify-center gap-4 sm:gap-7 mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (currentStep === 1) {
                        setActiveTab("list");
                        resetFormData();
                      } else {
                        prevStep();
                      }
                    }}
                    className="w-40 bg-red-500 text-white px-4 py-2 rounded-lg cursor-pointer transition duration-300 hover:bg-red-600 hover:shadow-lg"
                  >
                    {currentStep === 1 ? "Cancel" : "Back"}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      if (currentStep < totalSteps) {
                        if (validateStep(currentStep)) {
                          nextStep();
                        }
                      } else if (currentStep === totalSteps) {
                        handleSubmit(e);
                      }
                    }}
                    className={`w-40 ${
                      currentStep === totalSteps
                        ? "bg-green-500 hover:bg-green-600"
                        : "bg-green-500 hover:bg-green-600"
                    } text-white px-4 py-2 rounded-lg cursor-pointer transition duration-300 hover:shadow-lg flex items-center justify-center ${
                      loading ? "opacity-70" : ""
                    }`}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                        Adding...
                      </>
                    ) : currentStep === totalSteps ? (
                      "Add Product"
                    ) : (
                      "Next"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* QR Code Modal */}
      {showQRModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Product QR Code</h3>
              <button
                onClick={() => setShowQRModal(false)}
                className="text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="flex flex-col items-center">
              {generatedQRCode && (
                <img
                  src={generatedQRCode}
                  alt="Product QR Code"
                  className="w-64 h-64 mb-4"
                />
              )}
              <button
                onClick={handleDownloadQR}
                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition duration-300 cursor-pointer"
              >
                Download QR Code
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageProducts;
