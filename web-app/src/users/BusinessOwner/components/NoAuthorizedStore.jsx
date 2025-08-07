import { Link } from "react-router-dom";

const NoAuthorizedStore = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-6">
      <div className="max-w-md w-full">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 text-left">
          No Authorized Store Found
        </h2>

        <p className="text-gray-600 mb-6 text-left">
          You don't have any authorized stores yet. Please register a new store
          or wait for authorization from the admin.
        </p>

        <Link
          to="/businessOwner/MyBusiness"
          className="text-blue-600 hover:text-blue-700 font-medium text-left"
        >
          Go to My Store
        </Link>
      </div>
    </div>
  );
};

export default NoAuthorizedStore;
