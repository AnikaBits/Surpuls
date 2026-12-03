import { useState } from "react";
import { useAuth } from "../context/AuthContext";

// Shared complaint form, used in the Donor and NGO dashboards.
// A user files a complaint here, and sees their own complaints below.
function ComplaintForm() {
  const { currentUser, complaints = [], addComplaint } = useAuth();

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Only this user's own complaints
  const myComplaints = complaints.filter(
    (complaint) => complaint.userId === currentUser?.id
  );

  // Send the complaint to the backend
  async function handleSubmit(e) {
    e.preventDefault();

    if (!subject.trim()) return;

    const saved = await addComplaint({
      userId: currentUser.id,
      from: currentUser.name,
      subject: subject.trim(),
      message: message.trim(),
    });

    if (!saved) return;

    setSubject("");
    setMessage("");
    setSuccessMsg("Your complaint has been submitted. The admin will review it.");

    setTimeout(() => {
      setSuccessMsg("");
    }, 4000);
  }

  function formatDate(dateString) {
    if (!dateString) return "Not specified";

    const date = new Date(`${dateString}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
      return dateString;
    }

    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const inputStyle =
    "w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all duration-300";

  return (
    <div className="w-full space-y-8">

      {/* COMPLAINT FORM */}
      <div className="bg-white border border-green-100 rounded-3xl shadow-sm overflow-hidden">

        <div className="p-7 sm:p-9 border-b border-gray-100">

          <div className="flex items-center gap-4">

            <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center text-3xl">
              🛡️
            </div>

            <div>

              <h3 className="text-2xl font-extrabold text-green-950">
                File a Complaint
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Report a problem. The admin will review it.
              </p>

            </div>

          </div>

        </div>

        <div className="p-7 sm:p-9">

          {successMsg && (
            <div
              role="status"
              className="mb-7 p-4 bg-green-50 border border-green-200 rounded-xl text-green-800 font-medium"
            >
              ✅ {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>

              <label
                htmlFor="complaintSubject"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Subject <span className="text-red-500">*</span>
              </label>

              <input
                id="complaintSubject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Food quality issue"
                required
                className={inputStyle}
              />

            </div>

            <div>

              <label
                htmlFor="complaintMessage"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Details
              </label>

              <textarea
                id="complaintMessage"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe the problem..."
                rows={4}
                className={`${inputStyle} resize-none`}
              />

            </div>

            <button
              type="submit"
              className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-green-700 to-emerald-500 text-white font-bold rounded-xl hover:shadow-lg transition-all duration-300"
            >
              📩 Submit Complaint
            </button>

          </form>

        </div>

      </div>

      {/* MY COMPLAINTS */}
      <div className="bg-white border border-green-100 rounded-3xl shadow-sm overflow-hidden">

        <div className="p-7 sm:p-8 border-b border-gray-100">

          <h3 className="text-xl font-extrabold text-green-950">
            📋 My Complaints
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Complaints you have filed ({myComplaints.length})
          </p>

        </div>

        {myComplaints.length === 0 ? (

          <div className="p-10 text-center">

            <div className="text-5xl mb-4">
              📭
            </div>

            <h4 className="font-bold text-green-900">
              No Complaints Yet
            </h4>

            <p className="mt-2 text-sm text-gray-500">
              You have not filed any complaints.
            </p>

          </div>

        ) : (

          <div className="p-5 sm:p-7 space-y-4">

            {myComplaints.map((complaint) => (

              <div
                key={complaint.id}
                className="border border-gray-200 rounded-2xl p-5"
              >

                <div className="flex flex-wrap items-center gap-3">

                  <h4 className="font-extrabold text-green-950">
                    {complaint.subject}
                  </h4>

                  <span
                    className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                      complaint.status === "resolved"
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {complaint.status === "resolved"
                      ? "✓ Resolved"
                      : "● Open"}
                  </span>

                </div>

                {complaint.message && (
                  <p className="mt-3 text-sm text-gray-600 leading-6">
                    {complaint.message}
                  </p>
                )}

                <p className="mt-3 text-xs text-gray-400">
                  Filed on {formatDate(complaint.date)}
                </p>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}

export default ComplaintForm;
