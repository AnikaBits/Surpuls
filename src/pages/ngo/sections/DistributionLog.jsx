import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";

function DistributionLog() {
  const {
    currentUser,
    donations = [],
    updateDonation,
  } = useAuth();

  const [search, setSearch] = useState("");
  const [area, setArea] = useState("");
  const [estimatedPeopleHelped, setEstimatedPeopleHelped] =
    useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Delivered donations of this NGO without a distribution record
  const pendingLogs = donations.filter(
    (donation) =>
      donation.status === "delivered" &&
      donation.requestedBy === currentUser?.id &&
      !donation.distribution
  );

  // Already logged distributions of this NGO
  const loggedDistributions = donations.filter(
    (donation) =>
      donation.status === "delivered" &&
      donation.requestedBy === currentUser?.id &&
      donation.distribution
  );

  // Statistics
  const totalDistributed = loggedDistributions.length;
  const totalPeopleHelped = loggedDistributions.reduce(
    (total, donation) =>
      total +
      (Number(donation.distribution?.estimatedPeopleHelped) || 0),
    0
  );

  // Search pending logs by food name or area
  const filteredPending = pendingLogs.filter((donation) => {
    const searchText = search.toLowerCase();

    const foodName =
      donation.foodItems?.[0]?.name?.toLowerCase() || "";

    const location =
      donation.pickupLocation?.toLowerCase() || "";

    return (
      foodName.includes(searchText) ||
      location.includes(searchText)
    );
  });

  function handleSelect(id) {
    setSelectedId(id);
    setArea("");
    setEstimatedPeopleHelped("");
    setErrorMsg("");
    setSuccessMsg("");
  }

  function handleCancel() {
    setSelectedId(null);
    setArea("");
    setEstimatedPeopleHelped("");
    setErrorMsg("");
  }

  // Save the distribution record in the database
  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!area.trim()) {
      setErrorMsg("Please enter the distribution area.");
      return;
    }

    if (
      estimatedPeopleHelped === "" ||
      Number(estimatedPeopleHelped) < 1
    ) {
      setErrorMsg(
        "Please enter a valid number of people helped."
      );
      return;
    }

    // Today's date, YYYY-MM-DD
    const today = new Date().toISOString().split("T")[0];

    const donation = donations.find(
      (item) => item.id === selectedId
    );

    const foodName =
      donation?.foodItems?.[0]?.name || "Food";

    await updateDonation(selectedId, {
      distribution: {
        area: area.trim(),
        estimatedPeopleHelped: Number(estimatedPeopleHelped),
        date: today,
      },
    });

    setSuccessMsg(
      `Distribution logged for ${foodName} in ${area.trim()}.`
    );

    setSelectedId(null);
    setArea("");
    setEstimatedPeopleHelped("");
  }

  function formatDate(dateString) {
    if (!dateString) return "Not specified";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return dateString;
    }

    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const stats = [
    {
      title: "Pending Logs",
      value: pendingLogs.length,
      icon: "📋",
      bg: "bg-orange-100",
      color: "text-orange-700",
    },
    {
      title: "Distributions Logged",
      value: totalDistributed,
      icon: "✅",
      bg: "bg-green-100",
      color: "text-green-700",
    },
    {
      title: "People Helped",
      value: totalPeopleHelped,
      icon: "👥",
      bg: "bg-blue-100",
      color: "text-blue-700",
    },
  ];

  const inputStyle =
    "w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition";

  return (
    <div className="w-full space-y-8">

      {/* HEADER */}
      <div className="relative overflow-hidden bg-gradient-to-r from-green-800 via-green-700 to-emerald-500 rounded-3xl p-7 sm:p-9 text-white shadow-lg">

        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative">

          <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/15 border border-white/20 rounded-full text-sm font-semibold">
            📋 Distribution Management
          </span>

          <h2 className="mt-5 text-3xl sm:text-4xl font-extrabold">
            Distribution Log
          </h2>

          <p className="mt-4 text-green-50/90 max-w-2xl leading-7">
            Record where the delivered food was distributed.
            Keep accurate records of your distribution efforts
            and the people you have supported.
          </p>

          <div className="mt-7 inline-flex items-center gap-3 bg-white/15 px-5 py-3 rounded-xl">

            <span className="text-2xl">👥</span>

            <div>
              <p className="text-xs text-green-100">
                Total People Helped
              </p>

              <p className="font-bold">
                {totalPeopleHelped} People
              </p>
            </div>

          </div>

        </div>

      </div>

      {/* STATISTICS */}
      <div className="grid sm:grid-cols-3 gap-5">

        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-white border border-green-100 rounded-2xl p-6 shadow-sm"
          >

            <div
              className={`w-14 h-14 ${stat.bg} rounded-2xl flex items-center justify-center text-2xl`}
            >
              {stat.icon}
            </div>

            <p className="mt-5 text-sm font-semibold text-gray-500">
              {stat.title}
            </p>

            <h3
              className={`mt-2 text-3xl font-extrabold ${stat.color}`}
            >
              {stat.value}
            </h3>

          </div>
        ))}

      </div>

      {/* SUCCESS MESSAGE */}
      {successMsg && (
        <div
          role="status"
          className="flex items-start justify-between gap-4 bg-green-50 border border-green-200 rounded-2xl p-5"
        >

          <div className="flex items-start gap-3">

            <span className="text-xl">✅</span>

            <div>
              <p className="font-bold text-green-800">
                Distribution Logged!
              </p>

              <p className="mt-1 text-sm text-green-700">
                {successMsg}
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={() => setSuccessMsg("")}
            className="text-green-700 font-bold"
            aria-label="Dismiss message"
          >
            ✕
          </button>

        </div>
      )}

      {/* SEARCH */}
      <div className="bg-white border border-green-100 rounded-3xl p-6 sm:p-7 shadow-sm">

        <h3 className="text-xl font-extrabold text-green-950">
          🔍 Find Deliveries
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          Search delivered food that needs a distribution record
        </p>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by food or location..."
          className={`${inputStyle} mt-5`}
        />

        <div className="mt-5 pt-4 border-t border-gray-100">

          <p className="text-sm text-gray-500">
            <span className="font-bold text-green-800">
              {filteredPending.length}
            </span>
            {" "}deliveries waiting for a distribution log
          </p>

        </div>

      </div>

      {/* PENDING DISTRIBUTION LOGS */}
      {filteredPending.length === 0 ? (

        <div className="bg-white border border-green-100 rounded-3xl p-10 sm:p-16 text-center shadow-sm">

          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center text-5xl mx-auto">
            📭
          </div>

          <h3 className="mt-6 text-2xl font-extrabold text-green-950">
            {pendingLogs.length === 0
              ? "No Deliveries Awaiting a Log"
              : "No Matching Deliveries"}
          </h3>

          <p className="mt-4 text-gray-500 max-w-md mx-auto leading-7">
            {pendingLogs.length === 0
              ? "There are no delivered food items without a distribution log. When you deliver food, log its distribution here."
              : "No delivered food matches your search. Try changing your search text."}
          </p>

        </div>

      ) : (

        <div className="space-y-6">

          {filteredPending.map((donation) => {
            const isSelected = selectedId === donation.id;

            return (
              <div
                key={donation.id}
                className="bg-white border border-green-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
              >

                <div className="flex flex-col lg:flex-row">

                  {/* FOOD IMAGE */}
                  <div className="lg:w-64 shrink-0 bg-green-50">

                    {donation.foodImage ? (
                      <img
                        src={donation.foodImage}
                        alt={
                          donation.foodItems?.[0]?.name ||
                          "Food Donation"
                        }
                        className="w-full h-56 lg:h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-56 lg:h-full min-h-56 flex items-center justify-center text-6xl">
                        🍱
                      </div>
                    )}

                  </div>

                  {/* DETAILS */}
                  <div className="flex-1 min-w-0 p-6 sm:p-7">

                    <div className="flex flex-wrap items-center gap-3">

                      <span className="inline-block px-3 py-1 bg-green-50 text-green-800 rounded-full text-xs font-bold">
                        {donation.category || "Food"}
                      </span>

                      <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full text-xs font-bold">
                        ✅ Delivered
                      </span>

                    </div>

                    <h3 className="mt-3 text-xl sm:text-2xl font-extrabold text-green-950 break-words">
                      {donation.foodItems?.[0]?.name ||
                        "Food Donation"}
                    </h3>

                    <div className="mt-5 grid sm:grid-cols-2 gap-4">

                      <div className="bg-gray-50 rounded-xl p-4">

                        <p className="text-xs text-gray-400 font-semibold">
                          📦 Food Quantity
                        </p>

                        <p className="mt-2 text-sm font-bold text-gray-800">
                          {donation.totalQuantity || "Not specified"}
                        </p>

                      </div>

                      <div className="bg-gray-50 rounded-xl p-4">

                        <p className="text-xs text-gray-400 font-semibold">
                          📍 Pickup Location
                        </p>

                        <p className="mt-2 text-sm font-bold text-gray-800 break-words">
                          {donation.pickupLocation || "Not specified"}
                        </p>

                      </div>

                      <div className="bg-gray-50 rounded-xl p-4">

                        <p className="text-xs text-gray-400 font-semibold">
                          ⏰ Pickup Time
                        </p>

                        <p className="mt-2 text-sm font-bold text-gray-800">
                          {donation.pickupTimeWindow || "Not specified"}
                        </p>

                      </div>

                      <div className="bg-gray-50 rounded-xl p-4">

                        <p className="text-xs text-gray-400 font-semibold">
                          📅 Delivered On
                        </p>

                        <p className="mt-2 text-sm font-bold text-gray-800">
                          {formatDate(donation.deliveredAt)}
                        </p>

                      </div>

                    </div>

                    {/* LOG FORM */}
                    {isSelected ? (

                      <form
                        onSubmit={handleSubmit}
                        className="mt-6 bg-green-50 border border-green-100 rounded-2xl p-5 sm:p-6"
                      >

                        <h4 className="text-lg font-extrabold text-green-950">
                          📋 Log Distribution Details
                        </h4>

                        <p className="mt-2 text-sm text-gray-600">
                          Enter where the food was distributed
                          and how many people it helped.
                        </p>

                        <div className="mt-5 space-y-5">

                          <div>

                            <label
                              htmlFor="distributionArea"
                              className="block text-sm font-semibold text-gray-700 mb-2"
                            >
                              Distribution Area *
                            </label>

                            <input
                              id="distributionArea"
                              type="text"
                              value={area}
                              onChange={(e) => setArea(e.target.value)}
                              placeholder="e.g., Chattogram University Hall"
                              className={inputStyle}
                            />

                          </div>

                          <div>

                            <label
                              htmlFor="peopleHelped"
                              className="block text-sm font-semibold text-gray-700 mb-2"
                            >
                              Estimated People Helped *
                            </label>

                            <input
                              id="peopleHelped"
                              type="number"
                              min="1"
                              value={estimatedPeopleHelped}
                              onChange={(e) =>
                                setEstimatedPeopleHelped(e.target.value)
                              }
                              placeholder="e.g., 50"
                              className={inputStyle}
                            />

                          </div>

                        </div>

                        {errorMsg && (
                          <p className="mt-4 text-sm font-semibold text-red-600">
                            {errorMsg}
                          </p>
                        )}

                        <div className="mt-6 flex flex-wrap gap-3">

                          <button
                            type="submit"
                            className="px-7 py-3 bg-gradient-to-r from-green-700 to-emerald-500 text-white rounded-xl font-bold hover:shadow-lg transition"
                          >
                            ✅ Save Distribution Log
                          </button>

                          <button
                            type="button"
                            onClick={handleCancel}
                            className="px-7 py-3 bg-white border border-gray-200 text-gray-600 rounded-xl font-semibold hover:bg-gray-50 transition"
                          >
                            Cancel
                          </button>

                        </div>

                      </form>

                    ) : (

                      <div className="mt-6">

                        <button
                          type="button"
                          onClick={() => handleSelect(donation.id)}
                          className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-green-700 to-emerald-500 text-white rounded-xl font-bold hover:shadow-lg transition"
                        >
                          📋 Log Distribution
                        </button>

                      </div>

                    )}

                  </div>

                </div>

              </div>
            );
          })}

        </div>

      )}

      {/* LOGGED DISTRIBUTIONS */}
      {loggedDistributions.length > 0 && (

        <div className="bg-white border border-green-100 rounded-3xl p-6 sm:p-8 shadow-sm">

          <h3 className="text-xl font-extrabold text-green-950">
            📚 Logged Distributions
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Your recorded food distribution history
          </p>

          <div className="mt-7 space-y-4">

            {loggedDistributions.map((donation) => (

              <div
                key={donation.id}
                className="bg-gray-50 border border-gray-100 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >

                <div className="min-w-0">

                  <h4 className="font-bold text-green-950 break-words">
                    {donation.foodItems?.[0]?.name || "Food Donation"}
                  </h4>

                  <p className="mt-2 text-sm text-gray-500">
                    Distributed in{" "}
                    <span className="font-semibold text-gray-800">
                      {donation.distribution?.area}
                    </span>
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {formatDate(donation.distribution?.date)}
                  </p>

                </div>

                <div className="shrink-0 bg-white border border-green-100 rounded-xl px-5 py-3 text-center">

                  <p className="text-xs text-gray-400">
                    People Helped
                  </p>

                  <p className="mt-1 text-2xl font-extrabold text-green-800">
                    {donation.distribution?.estimatedPeopleHelped}
                  </p>

                </div>

              </div>

            ))}

          </div>

        </div>

      )}

      {/* INFORMATION CARD */}
      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 sm:p-6">

        <div className="flex items-start gap-4">

          <span className="text-2xl">
            💡
          </span>

          <div>

            <h3 className="font-bold text-green-900">
              Why Distribution Records Matter
            </h3>

            <p className="mt-2 text-sm text-gray-600 leading-7">
              Logging distributions creates a record of
              where donated food went and who it helped.
              It helps FoodShare track its community impact
              and build trust with donors.
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default DistributionLog;
