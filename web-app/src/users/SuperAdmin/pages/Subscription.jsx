import { useState, useEffect } from "react";
import { Plus, Edit } from "lucide-react";

const Subscription = () => {
  const [subscriptionCounts, setSubscriptionCounts] = useState({
    free_count: 0,
    beginner_count: 0,
    pro_count: 0,
    total_count: 0,
  });

  useEffect(() => {
    fetch("http://localhost:5000/api/subscription-counts")
      .then((response) => response.json())
      .then((data) => setSubscriptionCounts(data))
      .catch((error) =>
        console.error("Error fetching subscription counts:", error)
      );
  }, []);

  const subscriptions = [
    {
      name: "Free",
      price: "Free",
      users: subscriptionCounts.free_count,
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
      features: [
        "Can add maximum of one store",
        "Lorem ipsum dolor sit amet",
        "Lorem ipsum dolor sit amet",
        "Lorem ipsum dolor sit amet",
      ],
    },
    {
      name: "Beginner",
      price: "Nu. 500",
      users: subscriptionCounts.beginner_count,
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
      features: [
        "Can register six businesses",
        "Lorem ipsum dolor sit amet",
        "Lorem ipsum dolor sit amet",
        "Lorem ipsum dolor sit amet",
      ],
    },
    {
      name: "Pro",
      price: "Nu. 1000",
      users: subscriptionCounts.pro_count,
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
      features: [
        "Can register ten businesses",
        "Lorem ipsum dolor sit amet",
        "Lorem ipsum dolor sit amet",
        "Lorem ipsum dolor sit amet",
      ],
    },
  ];

  return (
    <div>
      {/* Page Content */}
      <main className="p-6 bg-gray-100 flex-1">
        {/* <div className="bg-white p-6 rounded-md shadow-md"> */}
        {/* Stats Section */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            {
              label: "Free Subscription Users",
              count: subscriptionCounts.free_count,
            },
            {
              label: "Beginner Subscription Users",
              count: subscriptionCounts.beginner_count,
            },
            {
              label: "Pro Subscription Users",
              count: subscriptionCounts.pro_count,
            },
            {
              label: "Total Subscribers",
              count: subscriptionCounts.total_count,
            },
          ].map((item, index) => (
            <div key={index} className="border p-4 rounded-md text-center">
              <p className="text-2xl font-bold">{item.count}</p>
              <p className="text-sm text-gray-600">{item.label}</p>
            </div>
          ))}
        </div>

        {/* Subscription Section */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Existing Subscriptions</h3>
          <button className="bg-green-500 text-white px-4 py-2 rounded-md flex items-center gap-2">
            <Plus size={16} /> Add
          </button>
        </div>

        {/* Subscription Cards */}
        <div className="grid grid-cols-3 gap-4">
          {subscriptions.map((sub, index) => (
            <div key={index} className="border p-4 rounded-md shadow-md">
              <h4 className="text-xl font-bold">{sub.name}</h4>
              <p className="text-lg font-semibold">{sub.price}</p>
              <p className="text-sm text-gray-600 my-2">{sub.description}</p>
              <ul className="text-sm text-gray-700">
                {sub.features.map((feature, i) => (
                  <li key={i}>✔ {feature}</li>
                ))}
              </ul>
              <button className="mt-4 mb-2 bg-green-500 text-white px-4 py-2 w-full rounded-md flex justify-center items-center gap-2">
                <Edit size={16} /> Edit
              </button>
            </div>
          ))}
        </div>
        {/* </div> */}
      </main>
    </div>
  );
};

export default Subscription;
