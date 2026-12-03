import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";

function RateDonor() {
  const {
    currentUser,
    donations = [],
    updateDonation,
    users = [],
  } = useAuth();

  const [selectedId, setSelectedId] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Delivered donations of this NGO that have no rating yet
  const unratedDonations = donations.filter(
    (donation) =>
      donation.status === "delivered" &&
      donation.requestedBy === currentUser?.id &&
      !donation.rating
  );

  // Delivered donations of this NGO that are already rated
  const ratedDonations = donations.filter(
    (donation) =>
      donation.status === "delivered" &&
      donation.requestedBy === currentUser?.id &&
      donation.rating
  );

  // Statistics
  const totalRated = ratedDonations.length;

  const totalStars = ratedDonations.reduce(
    (total, donation) => total + Number(donation.rating),
    0
  );

  const averageRating =
    totalRated > 0
      ? (totalStars / totalRated).toFixed(1)
      : "0.0";

  function getDonorName(donorId) {
    const donor = users.find((user) => user.id === donorId);

    return donor ? donor.name : "Unknown Donor";
  }

  function handleSelect(id) {
    setSelectedId(id);
    setRating(0);
    setHoverRating(0);
    setErrorMsg("");
    setSuccessMsg("");
  }

  function handleCancel() {
    setSelectedId(null);
    setRating(0);
    setHoverRating(0);
    setErrorMsg("");
  }

  // Save the star rating in the database
  async function submitRating(donationId) {
    setErrorMsg("");
    setSuccessMsg("");

    if (rating < 1 || rating > 5) {
      setErrorMsg("Please select a rating from 1 to 5 stars.");
      return;
    }

    const donation = donations.find(
      (item) => item.id === donationId
    );

    const foodName =
      donation?.foodItems?.[0]?.name || "Food";

    await updateDonation(donationId, { rating: Number(rating) });

    setSuccessMsg(
      `You rated ${foodName} with ${rating} star${rating > 1 ? "s" : ""}. Thank you!`
    );

    setSelectedId(null);
    setRating(0);
    setHoverRating(0);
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

  function renderStars(value, interactive) {
    const displayValue = interactive
      ? hoverRating || rating
      : value;

    return (
      <div className="flex items-center gap-1.5">

        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => setRating(star)}
            onMouseEnter={() =>
              interactive && setHoverRating(star)
            }
            onMouseLeave={() =>
              interactive && setHoverRating(0)
            }
            className={`text-3xl transition-transform ${
              interactive
                ? "hover:scale-125 cursor-pointer"
                : "cursor-default"
            }`}
            aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
          >

            <span
              className={
                star <= displayValue
                  ? "text-yellow-400"
                  : "text-gray-300"
              }
            >
              ★
            </span>

          </button>
        ))}

      </div>
    );
  }

  const stats = [
    {
      title: "Pending Ratings",
      value: unratedDonations.length,
      icon: "⭐",
      bg: "bg-orange-100",
      color: "text-orange-700",
    },
    {
      title: "Rated Donations",
      value: totalRated,
      icon: "✅",
      bg: "bg-green-100",
      color: "text-green-700",
    },
    {
      title: "Average Rating",
      value: `${averageRating} ★`,
      icon: "🌟",
      bg: "bg-yellow-100",
      color: "text-yellow-700",
    },
  ];

  return (
    <div className="w-full space-y-8">

      {/* HEADER */}
      <div className="relative overflow-hidden bg-gradient-to-r from-green-800 via-green-700 to-emerald-500 rounded-3xl p-7 sm:p-9 text-white shadow-lg">

        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative">

          <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/15 border border-white/20 rounded-full text-sm font-semibold">
            ⭐ Donor Appreciation
          </span>

          <h2 className="mt-5 text-3xl sm:text-4xl font-extrabold">
            Rate Donors
          </h2>

          <p className="mt-4 text-green-50/90 max-w-2xl leading-7">
            Share your feedback about the donors who
            supported your community. Your rating helps
            build trust and recognize generous donors.
          </p>

          <div className="mt-7 inline-flex items-center gap-3 bg-white/15 px-5 py-3 rounded-xl">

            <span className="text-2xl">🌟</span>

            <div>
              <p className="text-xs text-green-100">
                Average Rating Given
              </p>

              <p className="font-bold">
                {averageRating} out of 5 Stars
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
                Rating Saved!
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

      {/* PENDING RATINGS */}
      {unratedDonations.length === 0 ? (

        <div className="bg-white border border-green-100 rounded-3xl p-10 sm:p-16 text-center shadow-sm">

          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center text-5xl mx-auto">
            ⭐
          </div>

          <h3 className="mt-6 text-2xl font-extrabold text-green-950">
            No Donations to Rate
          </h3>

          <p className="mt-4 text-gray-500 max-w-md mx-auto leading-7">
            There are no delivered donations waiting
            for a rating. When you receive food, you
            can rate the donor here.
          </p>

        </div>

      ) : (

        <div className="space-y-6">

          {unratedDonations.map((donation) => {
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

                    <p className="mt-2 text-sm text-gray-500">
                      Donated by{" "}
                      <span className="font-semibold text-gray-800">
                        {getDonorName(donation.donorId)}
                      </span>
                    </p>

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
                          📅 Delivered On
                        </p>

                        <p className="mt-2 text-sm font-bold text-gray-800">
                          {formatDate(donation.deliveredAt)}
                        </p>

                      </div>

                    </div>

                    {/* RATING FORM */}
                    {isSelected ? (

                      <div className="mt-6 bg-yellow-50 border border-yellow-100 rounded-2xl p-5 sm:p-6">

                        <h4 className="text-lg font-extrabold text-green-950">
                          ⭐ Rate This Donation
                        </h4>

                        <p className="mt-2 text-sm text-gray-600">
                          Tap the stars to rate the donor
                          from 1 to 5.
                        </p>

                        <div className="mt-5">
                          {renderStars(rating, true)}
                        </div>

                        <p className="mt-4 text-sm font-semibold text-gray-700">
                          {rating === 0 && "No rating selected yet"}
                          {rating === 1 && "1 star - Poor"}
                          {rating === 2 && "2 stars - Fair"}
                          {rating === 3 && "3 stars - Good"}
                          {rating === 4 && "4 stars - Very Good"}
                          {rating === 5 && "5 stars - Excellent"}
                        </p>

                        {errorMsg && (
                          <p className="mt-4 text-sm font-semibold text-red-600">
                            {errorMsg}
                          </p>
                        )}

                        <div className="mt-6 flex flex-wrap gap-3">

                          <button
                            type="button"
                            onClick={() => submitRating(donation.id)}
                            className="px-7 py-3 bg-gradient-to-r from-green-700 to-emerald-500 text-white rounded-xl font-bold hover:shadow-lg transition"
                          >
                            ✅ Submit Rating
                          </button>

                          <button
                            type="button"
                            onClick={handleCancel}
                            className="px-7 py-3 bg-white border border-gray-200 text-gray-600 rounded-xl font-semibold hover:bg-gray-50 transition"
                          >
                            Cancel
                          </button>

                        </div>

                      </div>

                    ) : (

                      <div className="mt-6">

                        <button
                          type="button"
                          onClick={() => handleSelect(donation.id)}
                          className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-yellow-500 to-orange-400 text-white rounded-xl font-bold hover:shadow-lg transition"
                        >
                          ⭐ Rate Donor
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

      {/* RATED DONATIONS */}
      {ratedDonations.length > 0 && (

        <div className="bg-white border border-green-100 rounded-3xl p-6 sm:p-8 shadow-sm">

          <h3 className="text-xl font-extrabold text-green-950">
            📚 Your Ratings
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Donations you have already rated
          </p>

          <div className="mt-7 space-y-4">

            {ratedDonations.map((donation) => (

              <div
                key={donation.id}
                className="bg-gray-50 border border-gray-100 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >

                <div className="min-w-0">

                  <h4 className="font-bold text-green-950 break-words">
                    {donation.foodItems?.[0]?.name || "Food Donation"}
                  </h4>

                  <p className="mt-2 text-sm text-gray-500">
                    Donated by{" "}
                    <span className="font-semibold text-gray-800">
                      {getDonorName(donation.donorId)}
                    </span>
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Delivered on{" "}
                    {formatDate(donation.deliveredAt)}
                  </p>

                </div>

                <div className="shrink-0">
                  {renderStars(Number(donation.rating), false)}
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
              Why Ratings Matter
            </h3>

            <p className="mt-2 text-sm text-gray-600 leading-7">
              Your ratings help donors understand how
              their contributions were received and
              encourage them to keep sharing. Honest
              feedback builds trust in our community.
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default RateDonor;
