import { FaExclamationTriangle } from "react-icons/fa";

const notifications = [
  {
    id: 1,
    title: "Stock Warning",
    message:
      "The number of cups has reduced significantly, dropping from an initial count of 100 down to just 10.",
  },
  {
    id: 2,
    title: "Stock Warning",
    message:
      "The number of cups has reduced significantly, dropping from an initial count of 100 down to just 10.",
  },
  {
    id: 3,
    title: "Stock Warning",
    message:
      "The number of cups has reduced significantly, dropping from an initial count of 100 down to just 10.",
  },
];

const Notify = () => {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Notifications</h1>
      <div className="bg-white p-4 rounded-lg shadow border">
        {notifications.length > 0 ? (
          notifications.map((notification) => (
            <div
              key={notification.id}
              className="p-4 mb-3 border rounded-lg bg-gray-100 flex items-start"
            >
              <FaExclamationTriangle className="text-yellow-600 mr-3 mt-1" size={20} />
              <div>
                <h3 className="font-bold">{notification.title}</h3>
                <p className="text-gray-700">{notification.message}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No new notifications</p>
        )}
      </div>
    </div>
  );
};

export default Notify;
