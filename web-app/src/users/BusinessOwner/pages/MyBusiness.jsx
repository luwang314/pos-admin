import { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import AddStoreModal from "../components/AddStoreModal";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/solid";
import { FaSearch, FaSpinner } from "react-icons/fa"; // Import the Search icon
import { useDispatch, useSelector } from "react-redux";
import { fetchStores } from "../../../store/storeSlice";
import { toast } from "react-toastify";
import { MdStore, MdArrowForward } from "react-icons/md";

const STORES_PER_PAGE = 4;

const MyBusinessPage = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [allStores, setAllStores] = useState([]);
  const [visibleStores, setVisibleStores] = useState([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  const dispatch = useDispatch();
  const { stores, totalPages, totalStores } = useSelector(
    (state) => state.store
  );
  const { loading } = useSelector((state) => state.loading);

  // Memoized search filter function
  const filterStores = useCallback(
    (searchTerm) => {
      if (!searchTerm) return allStores;

      return allStores.filter(
        (store) =>
          store.storeName.toLowerCase().includes(searchTerm) ||
          store.storeType.toLowerCase().includes(searchTerm)
      );
    },
    [allStores]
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
      const filtered = filterStores(searchTerm);
      setVisibleStores(filtered.slice(0, STORES_PER_PAGE));

      // Only make server request if we have less than 3 matches in current data
      if (filtered.length < 3 && searchTerm.length >= 3) {
        const timeout = setTimeout(() => {
          setIsSearching(true);
          setPage(1);
          dispatch(fetchStores({ page: 1, limit: STORES_PER_PAGE, searchTerm }))
            .unwrap()
            .finally(() => setIsSearching(false));
        }, 500);

        setSearchTimeout(timeout);
      } else if (searchTerm.length === 0) {
        // If search is cleared, fetch all stores
        setPage(1);
        dispatch(fetchStores({ page: 1, limit: STORES_PER_PAGE }));
      }

      return () => clearTimeout(timeout);
    },
    [filterStores, dispatch]
  );

  // Load more stores
  const loadMoreStores = useCallback(() => {
    if (page < totalPages) {
      setIsLoadingMore(true);
      setPage((prevPage) => prevPage + 1);
    }
  }, [page, totalPages]);

  // Update visible stores when allStores changes
  useEffect(() => {
    if (!searchTerm) {
      const startIndex = 0;
      const endIndex = page * STORES_PER_PAGE;
      setVisibleStores(allStores.slice(startIndex, endIndex));
    }
  }, [allStores, searchTerm, page]);

  // Fetch stores when page changes
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await dispatch(
          fetchStores({ page, limit: STORES_PER_PAGE, searchTerm })
        ).unwrap();

        // Update allStores with new items
        setAllStores((prevStores) => {
          const uniqueStores = new Map();
          [...prevStores, ...response.stores].forEach((store) => {
            uniqueStores.set(store.storeID, store);
          });
          return Array.from(uniqueStores.values());
        });
      } catch (error) {
        toast.error("Failed to load stores. Please try again.");
        console.error("Error fetching stores:", error);
      } finally {
        setIsLoadingMore(false);
      }
    };

    fetchData();
  }, [dispatch, page, searchTerm]);

  return (
    <div className="p-6 md:px-12 max-w-6xl mx-auto mt-20 w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-semibold text-gray-800">My Stores</h2>
        <button
          className="bg-green-500 text-white px-5 py-3 rounded-md text-sm hover:bg-green-600 transition cursor-pointer"
          onClick={() => setIsOpen(true)}
        >
          + Add New Store
        </button>
      </div>

      <div className="mb-6 relative">
        <div className="relative flex items-center">
          <input
            type="text"
            placeholder="Search stores..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 pl-12 pr-4 shadow-sm"
          />
          <div className="absolute left-4 text-gray-400">
            <FaSearch className="w-5 h-5" />
          </div>
          {searchTerm && (
            <button
              onClick={() => {
                setSearchTerm("");
                setPage(1);
                // Don't trigger a new API call when clearing search
                // Just reset the visible stores to the current stores
                setVisibleStores(allStores);
              }}
              className="absolute right-3 text-gray-400 hover:text-gray-600 focus:outline-none"
            ></button>
          )}
        </div>
      </div>

      {/* Only show loading spinner for initial load, not for searches */}
      {loading && page === 1 && !searchTerm ? (
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-gray-600"></div>
        </div>
      ) : visibleStores.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center h-[85px]">
          <h2 className="text-lg font-medium">
            {searchTerm ? "No matching stores found 😔" : "No added stores ��"}
          </h2>
          <p className="text-gray-500 mt-1 text-sm">
            {searchTerm
              ? "Try searching with a different name."
              : "To add a business, click the button above."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleStores.map((store) => (
            <Link
              key={store.storeID}
              to={`/businessOwner/business/${store.storeID}`}
              className="flex items-center justify-between bg-white shadow-md rounded-lg p-4 border border-gray-200 transition hover:shadow-lg"
            >
              <img
                src={store.logo}
                alt={store.storeName}
                className="h-14 w-14 rounded-full border border-gray-200 object-cover aspect-square"
              />
              <div className="flex-1 ml-4">
                <h3 className="text-base font-semibold text-gray-800">
                  {store.storeName}
                </h3>
                <p className="text-gray-500 text-sm">{store.storeType}</p>
              </div>

              <div className="text-sm font-semibold flex items-center relative group">
                <span
                  className={`px-4 py-2 rounded-full text-white flex items-center ${
                    store.isAuthorized ? "bg-green-500" : "bg-yellow-500"
                  }`}
                >
                  {store.isAuthorized ? (
                    <CheckCircleIcon className="h-4 w-6" />
                  ) : (
                    <ExclamationCircleIcon className="h-4 w-6" />
                  )}
                  <div className="absolute left-1/2 top-full mt-1 bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform -translate-x-1/2">
                    {store.isAuthorized ? "Authorized" : "Pending"}
                  </div>
                </span>
              </div>
            </Link>
          ))}

          {/* Load More button - only show if there are more stores to load */}
          {page < totalPages && (
            <div className="flex justify-center mt-6">
              <button
                onClick={loadMoreStores}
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
        </div>
      )}

      {/* Show end of list message if we've reached the end */}
      {visibleStores.length > 0 && page >= totalPages && (
        <div className="flex justify-center mt-6">
          <p className="text-gray-500 text-sm">
            🎉 You've reached the end of the list!
          </p>
        </div>
      )}

      <AddStoreModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
};

export default MyBusinessPage;
