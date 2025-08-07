import React, { useState } from "react";
import { FiSearch, FiChevronDown, FiDownload, FiX } from "react-icons/fi";
import { QRCodeSVG } from "qrcode.react";
import { saveAs } from "file-saver";
import { useNavigate } from "react-router-dom";

const ProductList = ({
  products,
  onEdit,
  onDelete,
  onSearch,
  onCategoryChange,
}) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(4);
  const [previewProduct, setPreviewProduct] = useState(null);

  // Debug log to see the data structure
  console.log("Products data:", products);
  console.log("First product:", products[0]);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    onSearch(value);
  };

  const handleCategoryChange = (e) => {
    const value = e.target.value;
    setSelectedCategory(value);
    onCategoryChange(value);
  };

  // Filter products based on search term and category
  const filteredProducts = products.filter((product) => {
    const searchLower = searchTerm.toLowerCase();
    const name = (product.productName || "").toLowerCase();
    const category = (product.category || "").toLowerCase();

    const matchesSearch =
      name.includes(searchLower) || category.includes(searchLower);
    const matchesCategory =
      !selectedCategory || category === selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const aValue = a[sortField === "name" ? "productName" : sortField] || "";
    const bValue = b[sortField === "name" ? "productName" : sortField] || "";

    if (sortOrder === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  // Calculate pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);

  const handleSort = (field) => {
    if (field === sortField) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleDownloadQR = (product) => {
    const qrCodeElement = document.getElementById(`qr-${product.id}`);
    const svgData = new XMLSerializer().serializeToString(qrCodeElement);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((blob) => {
        saveAs(
          blob,
          `qr-${product.name.toLowerCase().replace(/\s+/g, "-")}.png`
        );
      });
    };

    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  // Get unique categories from products
  const categories = [...new Set(products.map((product) => product.category))];

  const handleProductClick = (product) => {
    navigate(`/salesperson/products/${product.id}`);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg h-[calc(100vh-12rem)] flex flex-col">
      {/* Search and Filter - Fixed */}
      <div className="p-6 border-b border-gray-100 flex-none">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={handleSearch}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
            />
            <FiSearch className="absolute left-3 top-3.5 text-gray-400" />
          </div>
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={handleCategoryChange}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 appearance-none"
            >
              <option value="">All Categories</option>
              {categories.map((category, index) => (
                <option key={`category-${index}`} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <FiChevronDown className="absolute left-3 top-3.5 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Product List - Scrollable */}
      <div className="flex-1 overflow-auto">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Product Name
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Quantity
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Price
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                QR Code
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {currentItems.map((product) => (
              <tr
                key={`product-${product.id}`}
                className="hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                onClick={() => handleProductClick(product)}
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {product.name}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-600">
                    {product.category}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {product.quantity}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-green-600">
                    Nu. {Number(product.price || 0).toFixed(2)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-3">
                    <div
                      className="p-2 bg-white rounded-lg border border-gray-200 cursor-pointer hover:border-green-500 hover:shadow-sm transition-all duration-200"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewProduct(product);
                      }}
                    >
                      <QRCodeSVG
                        id={`qr-${product.id}`}
                        value={product.qrCode.data}
                        size={40}
                        level="H"
                        includeMargin={true}
                      />
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadQR(product);
                      }}
                      className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors duration-200 cursor-pointer"
                    >
                      <FiDownload className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination - Fixed */}
      <div className="px-6 py-4 border-t border-gray-100 flex-none">
        <div className="flex flex-col items-center space-y-2">
          <div className="text-sm font-medium text-gray-600">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex space-x-2">
            <button
              key="prev-button"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors duration-200"
            >
              Previous
            </button>
            <button
              key="next-button"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors duration-200"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* QR Code Preview Modal */}
      {previewProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">QR Code Preview</h3>
              <button
                onClick={() => setPreviewProduct(null)}
                className="text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>
            <div className="flex flex-col items-center">
              <div className="p-4 bg-white rounded-lg shadow-md mb-4">
                <QRCodeSVG
                  value={previewProduct.qrCode.data}
                  size={200}
                  level="H"
                  includeMargin={true}
                />
              </div>
              <button
                onClick={() => handleDownloadQR(previewProduct)}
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

export default ProductList;
