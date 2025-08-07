import { useState, useEffect, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import { salesPersonApi } from "../../../../utils/api";
import { toast } from "react-toastify";
import { FaSearch } from "react-icons/fa";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/solid";
import { MdPerson, MdArrowForward } from "react-icons/md";
import AddSalesPersonModal from "../../components/AddSalesPersonModal";

// Memoized error component
const ErrorMessage = ({ message }) => (
  <div className="text-red-500 text-center">{message}</div>
);

// Memoized loading component
const LoadingSpinner = () => (
  <div className="flex justify-center items-center h-32">
    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-600"></div>
  </div>
);

// Memoized empty state component
const EmptyState = ({ searchTerm }) => (
  <div className="flex flex-col items-center justify-center text-center h-[60px]">
    <h2 className="text-base font-medium">
      {searchTerm
        ? "No matching salespersons found 😔"
        : "No salespersons added 😔"}
    </h2>
    <p className="text-gray-500 mt-1 text-sm">
      {searchTerm
        ? "Try searching with a different name."
        : "No salespersons have been added to this store yet."}
    </p>
  </div>
);

const StoreManageSalesperson = () => {
  const { storeId } = useParams();
  const { stores } = useSelector((state) => state.store);
  const store = useMemo(
    () => stores?.find((s) => s.storeID === Number.parseInt(storeId)),
    [stores, storeId]
  );
  const navigate = useNavigate();

  // State for salespersons data
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [allSalesPersons, setAllSalesPersons] = useState([]);
  const [originalStats, setOriginalStats] = useState({
    totalCount: 0,
    enabledCount: 0,
    disabledCount: 0,
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    itemsPerPage: 4,
  });
  const [visibleSalesPersons, setVisibleSalesPersons] = useState([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [togglingStates, setTogglingStates] = useState({});

  // Get subscription plan info
  const subscriptionPlan = store?.subscriptionID;
  const isBasicPlan = subscriptionPlan === 2;
  const isTrialPlan = subscriptionPlan === 1;
  const isPremiumPlan = subscriptionPlan === 3;

  // Check if add button should be disabled for basic plan
  const shouldDisableAddButton = isBasicPlan && allSalesPersons.length >= 1;

  // Check if toggle should be disabled (only for basic plan)
  const shouldDisableToggle = isBasicPlan;

  console.log(
    "Subscription Plan:",
    subscriptionPlan,
    "Is Basic:",
    isBasicPlan,
    "Is Premium:",
    isPremiumPlan,
    "Should Disable Toggle:",
    shouldDisableToggle
  );

  // Memoized API call function to prevent recreation
  const fetchSalesPersonsFromApi = useCallback(
    async (page, search, itemsPerPage) => {
      return await salesPersonApi.getSalesPersonsByStore(
        Number.parseInt(storeId),
        page,
        itemsPerPage,
        search
      );
    },
    [storeId]
  );

  // Memoized fetch function
  const fetchSalesPersons = useCallback(
    async (page = 1, search = "") => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetchSalesPersonsFromApi(
          page,
          search,
          pagination.itemsPerPage
        );

        // Update the full list
        setAllSalesPersons(response.salesPersons);

        // Only update visible items if this is a search request
        if (search) {
          setVisibleSalesPersons(
            response.salesPersons.slice(0, pagination.itemsPerPage)
          );
        }

        // Update original stats only on initial load or when search is cleared
        if (page === 1 && !search) {
          setOriginalStats({
            totalCount: response.totalCount,
            enabledCount: response.enabledCount || response.totalCount, // Default to total if not provided
            disabledCount:
              response.totalCount -
              (response.enabledCount || response.totalCount),
          });
        }

        setPagination((prev) => ({
          ...prev,
          currentPage: response.currentPage,
          totalPages: response.totalPages,
        }));
      } catch (err) {
        setError("Failed to fetch salespersons");
        toast.error("Failed to load salespersons. Please try again later.");
        console.error("Error fetching salespersons:", err);
      } finally {
        setLoading(false);
        setIsSearching(false);
      }
    },
    [fetchSalesPersonsFromApi, pagination.itemsPerPage]
  );

  // Toggle salesperson enabled/disabled status
  const handleToggleSalesperson = useCallback(
    async (salesPersonId, currentStatus) => {
      // Only disable toggle for basic plan, allow for trial and premium
      if (shouldDisableToggle) {
        toast.warning(
          "Toggle feature is not available in Basic plan. Upgrade to Premium for full access!"
        );
        return;
      }

      try {
        setTogglingStates((prev) => ({ ...prev, [salesPersonId]: true }));

        // Default to enabled if currentStatus is undefined
        const currentEnabled =
          currentStatus !== undefined ? currentStatus : true;
        const newStatus = !currentEnabled;

        console.log(
          "Toggling salesperson:",
          salesPersonId,
          "from",
          currentEnabled,
          "to",
          newStatus
        );

        await salesPersonApi.toggleSalesPersonStatus(salesPersonId, newStatus);

        // Update the salesperson in the lists
        setAllSalesPersons((prev) =>
          prev.map((sp) =>
            sp.id === salesPersonId ? { ...sp, isEnabled: newStatus } : sp
          )
        );

        setVisibleSalesPersons((prev) =>
          prev.map((sp) =>
            sp.id === salesPersonId ? { ...sp, isEnabled: newStatus } : sp
          )
        );

        // Update stats
        setOriginalStats((prev) => ({
          ...prev,
          enabledCount: newStatus
            ? prev.enabledCount + 1
            : prev.enabledCount - 1,
          disabledCount: newStatus
            ? prev.disabledCount - 1
            : prev.disabledCount + 1,
        }));

        toast.success(
          `Salesperson ${newStatus ? "enabled" : "disabled"} successfully`
        );
      } catch (error) {
        console.error("Error toggling salesperson status:", error);
        toast.error("Failed to update salesperson status");
      } finally {
        setTogglingStates((prev) => ({ ...prev, [salesPersonId]: false }));
      }
    },
    [shouldDisableToggle]
  );

  // Memoized search filter function
  const filterSalesPersons = useCallback(
    (searchTerm) => {
      if (!searchTerm) return allSalesPersons;

      return allSalesPersons.filter(
        (salesPerson) =>
          salesPerson.fullName.toLowerCase().includes(searchTerm) ||
          salesPerson.email.toLowerCase().includes(searchTerm)
      );
    },
    [allSalesPersons]
  );

  // Debounced search handler with cleanup
  const handleSearch = useCallback(
    (value) => {
      const searchTerm = value.toLowerCase();
      setSearchTerm(searchTerm);

      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }

      // Always filter client-side first for instant results
      const filtered = filterSalesPersons(searchTerm);
      setVisibleSalesPersons(filtered.slice(0, pagination.itemsPerPage));

      // Only make server request if we have less than 3 matches in current data
      if (filtered.length < 3 && searchTerm.length >= 3) {
        const timeout = setTimeout(() => {
          setPagination((prev) => ({ ...prev, currentPage: 1 }));
          fetchSalesPersons(1, searchTerm);
        }, 500);

        setSearchTimeout(timeout);
      } else if (searchTerm.length === 0) {
        // If search is cleared, fetch all salespersons
        setPagination((prev) => ({ ...prev, currentPage: 1 }));
        fetchSalesPersons(1, "");
      }

      return () => clearTimeout(searchTimeout);
    },
    [filterSalesPersons, fetchSalesPersons, pagination.itemsPerPage]
  );

  // Memoized load more handler
  const loadMoreSalesPersons = useCallback(async () => {
    if (pagination.currentPage < pagination.totalPages && !isLoadingMore) {
      setIsLoadingMore(true);
      try {
        const nextPage = pagination.currentPage + 1;
        const response = await fetchSalesPersonsFromApi(
          nextPage,
          searchTerm,
          pagination.itemsPerPage
        );

        // Only append the next 4 items
        const newItems = response.salesPersons.slice(
          0,
          pagination.itemsPerPage
        );
        setAllSalesPersons((prev) => [...prev, ...newItems]);
        setVisibleSalesPersons((prev) => [...prev, ...newItems]);

        // Update pagination state
        setPagination((prev) => ({
          ...prev,
          currentPage: response.currentPage,
          totalPages: response.totalPages,
        }));
      } catch (err) {
        toast.error("Failed to load more salespersons. Please try again.");
      } finally {
        setIsLoadingMore(false);
      }
    }
  }, [
    pagination.currentPage,
    pagination.totalPages,
    pagination.itemsPerPage,
    searchTerm,
    isLoadingMore,
    fetchSalesPersonsFromApi,
  ]);

  // Update visible salespersons when allSalesPersons changes
  useEffect(() => {
    if (!searchTerm) {
      const startIndex = 0;
      const endIndex = pagination.currentPage * pagination.itemsPerPage;
      setVisibleSalesPersons(allSalesPersons.slice(startIndex, endIndex));
    }
  }, [
    allSalesPersons,
    searchTerm,
    pagination.currentPage,
    pagination.itemsPerPage,
  ]);

  // Memoized click handler
  const handleSalesPersonClick = useCallback(
    (salesPersonId) => {
      navigate(`/businessOwner/store/${storeId}/salesperson/${salesPersonId}`);
    },
    [navigate, storeId]
  );

  // Initial fetch and cleanup
  useEffect(() => {
    let mounted = true;

    if (storeId && mounted) {
      fetchSalesPersons();
    }

    return () => {
      mounted = false;
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [storeId, fetchSalesPersons, searchTimeout]);

  // Memoized salesperson list
  const salesPersonList = useMemo(
    () =>
      visibleSalesPersons.map((salesPerson) => {
        // Default to enabled if isEnabled is undefined
        const isEnabled =
          salesPerson.isEnabled !== undefined ? salesPerson.isEnabled : true;

        return (
          <div
            key={salesPerson.id}
            className="flex items-center justify-between bg-white shadow-sm rounded-lg p-4 border border-gray-200 transition hover:shadow-md"
          >
            <div
              className="flex items-center min-w-0 flex-1 cursor-pointer"
              onClick={() => handleSalesPersonClick(salesPerson.id)}
            >
              <img
                src={
                  salesPerson.profileImage || "https://via.placeholder.com/40"
                }
                alt={salesPerson.fullName}
                className="h-12 w-12 rounded-full border border-gray-200 object-cover aspect-square flex-shrink-0"
                loading="lazy"
              />
              <div className="flex-1 ml-4 min-w-0">
                <h3 className="text-base font-semibold text-gray-800 truncate">
                  {salesPerson.fullName}
                </h3>
                <p className="text-gray-500 text-sm truncate">
                  {salesPerson.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Status Badge */}
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  isEnabled
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {isEnabled ? "Enabled" : "Disabled"}
              </span>

              {/* Toggle Switch */}
              <div className="flex items-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleSalesperson(salesPerson.id, isEnabled);
                  }}
                  disabled={
                    shouldDisableToggle || togglingStates[salesPerson.id]
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                    shouldDisableToggle
                      ? "bg-gray-300 cursor-not-allowed"
                      : isEnabled
                      ? "bg-green-500"
                      : "bg-red-500"
                  } ${togglingStates[salesPerson.id] ? "opacity-50" : ""}`}
                  title={
                    shouldDisableToggle
                      ? "Toggle not available in Basic plan"
                      : "Toggle enable/disable"
                  }
                >
                  {togglingStates[salesPerson.id] ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="animate-spin rounded-full h-3 w-3 border border-white border-t-transparent"></div>
                    </div>
                  ) : (
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        isEnabled ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  )}
                </button>
              </div>
            </div>
          </div>
        );
      }),
    [
      visibleSalesPersons,
      handleSalesPersonClick,
      handleToggleSalesperson,
      shouldDisableToggle,
      togglingStates,
    ]
  );

  if (!store) {
    return <div className="p-6">Store not found</div>;
  }

  return (
    <div className="px-4 sm:px-6 md:px-8 py-4 sm:py-6">
      {/* Subscription Plan Info */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-blue-800">
              Current Plan:{" "}
              {isTrialPlan
                ? "Trial"
                : isBasicPlan
                ? "Basic"
                : isPremiumPlan
                ? "Premium"
                : "Unknown"}
            </h3>
            {isBasicPlan && (
              <p className="text-xs text-blue-600 mt-1">
                Basic plan allows 1 salesperson. Toggle feature not available.
                Upgrade to Premium for full access!
              </p>
            )}
            {isPremiumPlan && (
              <p className="text-xs text-green-600 mt-1">
                Premium plan - All features unlocked! Toggle salespersons as
                needed.
              </p>
            )}
            {isTrialPlan && (
              <p className="text-xs text-orange-600 mt-1">
                Trial plan - All features available during trial period.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {/* Total Salespersons Card */}
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Salespersons
              </p>
              <p className="text-2xl font-semibold mt-1">
                {originalStats.totalCount}
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <MdPerson className="text-blue-500 text-xl" />
            </div>
          </div>
        </div>

        {/* Enabled Salespersons Card */}
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Enabled Salespersons
              </p>
              <p className="text-2xl font-semibold mt-1">
                {originalStats.enabledCount}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircleIcon className="text-green-500 h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Disabled Salespersons Card */}
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Disabled Salespersons
              </p>
              <p className="text-2xl font-semibold mt-1">
                {originalStats.disabledCount}
              </p>
            </div>
            <div className="bg-red-100 p-3 rounded-full">
              <ExclamationCircleIcon className="text-red-500 h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar and Add Button */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search salespersons..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pl-10 pr-4 shadow-sm"
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <FaSearch className="w-4 h-4" />
          </div>
          {isSearching && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          )}
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          disabled={shouldDisableAddButton}
          className={`px-5 py-3 rounded-md text-sm transition cursor-pointer ${
            shouldDisableAddButton
              ? "bg-gray-400 text-gray-200 cursor-not-allowed"
              : "bg-green-500 text-white hover:bg-green-600"
          }`}
          title={
            shouldDisableAddButton
              ? "Basic plan allows only 1 salesperson"
              : "Add new salesperson"
          }
        >
          + Add New Salesperson
        </button>
      </div>

      {/* Salespersons List */}
      <div className="space-y-3">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : visibleSalesPersons.length === 0 ? (
          <EmptyState searchTerm={searchTerm} />
        ) : (
          <>
            {salesPersonList}

            {/* Load More button */}
            {pagination.currentPage < pagination.totalPages && (
              <div className="flex justify-center mt-6">
                <button
                  onClick={loadMoreSalesPersons}
                  disabled={isLoadingMore}
                  className="bg-gray-600 text-white px-5 py-2 rounded-md text-sm hover:bg-gray-700 transition cursor-pointer flex items-center"
                >
                  {isLoadingMore ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                      Loading...
                    </>
                  ) : (
                    <>
                      Load More
                      <MdArrowForward className="ml-2" />
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Show end of list message */}
            {visibleSalesPersons.length > 0 &&
              pagination.currentPage >= pagination.totalPages && (
                <div className="flex justify-center mt-6">
                  <p className="text-gray-500 text-sm">
                    🎉 You've reached the end of the list!
                  </p>
                </div>
              )}
          </>
        )}
      </div>

      {/* Add Salesperson Modal */}
      <AddSalesPersonModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        storeId={storeId}
        onSuccess={fetchSalesPersons}
      />
    </div>
  );
};

export default StoreManageSalesperson;
