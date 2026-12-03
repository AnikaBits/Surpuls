import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";

function Messages() {
  // Messages and users are loaded from the database
  const {
    messages = [],
    users = [],
    currentUser,
    sendMessage,
    markMessageRead,
    deleteMessage,
  } = useAuth();

  const [receiverId, setReceiverId] = useState("");
  const [subject, setSubject] = useState("");
  const [messageText, setMessageText] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Users the admin can message: everyone except admins and yourself
  const messageableUsers = users.filter(
    (user) => user.role !== "admin" && user.id !== currentUser?.id
  );

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalMessages = messages.length;

  const unreadMessages = messages.filter(
    (message) => !message.isRead
  ).length;

  const readMessages = messages.filter(
    (message) => message.isRead
  ).length;

  // ==========================================
  // SEND A MESSAGE
  // ==========================================

  async function handleSend(e) {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");

    if (!receiverId) {
      setErrorMsg("Please choose a user to message.");
      return;
    }

    const receiver = messageableUsers.find(
      (user) => user.id === receiverId
    );

    const saved = await sendMessage({
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: "admin",
      receiverId: receiver.id,
      receiverName: receiver.name,
      subject: subject.trim(),
      message: messageText.trim(),
    });

    if (!saved) {
      setErrorMsg("Could not send the message. Please try again.");
      return;
    }

    setReceiverId("");
    setSubject("");
    setMessageText("");
    setSuccessMsg(
      `Message sent to ${receiver.name} successfully!`
    );

    setTimeout(() => {
      setSuccessMsg("");
    }, 4000);
  }

  // ==========================================
  // DATE FORMAT
  // ==========================================

  function formatDate(dateString) {
    if (!dateString) return "—";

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

  // ==========================================
  // STATISTICS CARDS
  // ==========================================

  const stats = [
    {
      title: "Total Messages",
      value: totalMessages,
      icon: "💬",
      bg: "bg-green-100",
      color: "text-green-800",
    },
    {
      title: "Unread Messages",
      value: unreadMessages,
      icon: "📩",
      bg: "bg-orange-100",
      color: "text-orange-700",
    },
    {
      title: "Read Messages",
      value: readMessages,
      icon: "✅",
      bg: "bg-emerald-100",
      color: "text-emerald-700",
    },
  ];

  const inputStyle =
    "w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all duration-300";

  return (
    <div className="w-full space-y-8">

      {/* ======================================
          HEADER
      ====================================== */}

      <div className="relative overflow-hidden bg-gradient-to-r from-green-800 via-green-700 to-emerald-500 rounded-3xl p-7 sm:p-9 text-white shadow-lg">

        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative">

          <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/15 border border-white/20 rounded-full text-sm font-semibold">
            💬 Admin Messages
          </span>

          <h2 className="mt-5 text-3xl sm:text-4xl font-extrabold">
            Messages
          </h2>

          <p className="mt-4 text-green-50/90 max-w-2xl leading-7">
            Send messages to donors and volunteers,
            read their replies, and keep track of
            every conversation in one place.
          </p>

          <div className="mt-7 inline-flex items-center gap-3 bg-white/15 px-5 py-3 rounded-xl">

            <span className="text-2xl">
              💚
            </span>

            <div>

              <p className="text-xs text-green-100">
                All Messages
              </p>

              <p className="font-bold">
                {totalMessages} Total Messages
              </p>

            </div>

          </div>

        </div>

      </div>

      {/* ======================================
          STATISTICS
      ====================================== */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

        {stats.map((stat) => (

          <div
            key={stat.title}
            className="bg-white border border-green-100 rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300"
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

      {/* ======================================
          SEND A MESSAGE
      ====================================== */}

      <div className="bg-white border border-green-100 rounded-3xl p-6 sm:p-8 shadow-sm">

        <div className="flex items-center gap-4 mb-7">

          <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center text-3xl">
            ✉️
          </div>

          <div>

            <h3 className="text-xl sm:text-2xl font-extrabold text-green-950">
              Send a Message
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Write a message to a donor or volunteer.
            </p>

          </div>

        </div>

        {successMsg && (
          <div
            role="status"
            className="mb-7 p-4 bg-green-50 border border-green-200 rounded-xl text-green-800 font-medium"
          >
            ✅ {successMsg}
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mb-7 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 font-medium"
          >
            ❌ {errorMsg}
          </div>
        )}

        <form onSubmit={handleSend} className="space-y-5">

          {/* RECEIVER */}
          <div>

            <label
              htmlFor="messageReceiver"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Send To <span className="text-red-500">*</span>
            </label>

            <select
              id="messageReceiver"
              value={receiverId}
              onChange={(e) => setReceiverId(e.target.value)}
              required
              className={inputStyle}
            >

              <option value="">
                Choose a user...
              </option>

              {messageableUsers.map((user) => (

                <option key={user.id} value={user.id}>
                  {user.name} ({user.role})
                </option>

              ))}

            </select>

          </div>

          {/* SUBJECT */}
          <div>

            <label
              htmlFor="messageSubject"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Subject <span className="text-red-500">*</span>
            </label>

            <input
              id="messageSubject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., About your donation"
              required
              className={inputStyle}
            />

          </div>

          {/* MESSAGE */}
          <div>

            <label
              htmlFor="messageText"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Message <span className="text-red-500">*</span>
            </label>

            <textarea
              id="messageText"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Write your message..."
              rows={4}
              required
              className={`${inputStyle} resize-none`}
            />

          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-green-700 to-emerald-500 text-white font-bold rounded-xl hover:shadow-lg transition-all duration-300"
          >
            📩 Send Message
          </button>

        </form>

      </div>

      {/* ======================================
          ALL MESSAGES
      ====================================== */}

      <div className="bg-white border border-green-100 rounded-3xl p-6 sm:p-8 shadow-sm">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">

          <div>

            <h3 className="text-xl sm:text-2xl font-extrabold text-green-950">
              💬 All Messages
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Every message sent and received.
            </p>

          </div>

          <span className="self-start px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm font-bold">
            {messages.length} Messages
          </span>

        </div>

        {messages.length === 0 ? (

          <div className="bg-green-50 border border-green-100 rounded-2xl p-10 sm:p-14 text-center">

            <div className="text-5xl mb-5">
              📭
            </div>

            <h4 className="text-xl font-extrabold text-green-900">
              No Messages Yet
            </h4>

            <p className="mt-3 text-sm text-gray-500 max-w-md mx-auto leading-7">
              No messages have been sent yet.
              Use the form above to send the first one.
            </p>

          </div>

        ) : (

          <div className="space-y-5">

            {messages.map((message) => (

              <div
                key={message.id}
                className="bg-white border border-gray-200 hover:border-green-200 rounded-2xl p-5 sm:p-6 hover:shadow-md transition-all duration-300"
              >

                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">

                  {/* MESSAGE DETAILS */}
                  <div className="flex items-start gap-4 min-w-0">

                    <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center text-2xl shrink-0">
                      💬
                    </div>

                    <div className="min-w-0">

                      <div className="flex flex-wrap items-center gap-3">

                        <span
                          className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                            message.isRead
                              ? "bg-green-100 text-green-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {message.isRead ? "✓ Read" : "● Unread"}
                        </span>

                        <span className="text-xs text-gray-400">
                          {formatDate(message.createdAt)}
                        </span>

                      </div>

                      <h4 className="mt-4 text-lg sm:text-xl font-extrabold text-green-950 break-words">
                        {message.subject || "(No subject)"}
                      </h4>

                      <p className="mt-2 text-sm text-gray-500 leading-6 whitespace-pre-wrap break-words">
                        {message.message}
                      </p>

                    </div>

                  </div>

                  {/* MARK AS READ + DELETE BUTTONS */}
                  <div className="shrink-0 flex flex-col gap-3">

                    {!message.isRead && (
                      <button
                        type="button"
                        onClick={() => markMessageRead(message.id)}
                        className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-green-600 text-white rounded-xl text-sm font-bold hover:bg-green-700 transition"
                      >
                        ✓ Mark as Read
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteMessage(message.id)}
                      className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-red-50 text-red-700 rounded-xl text-sm font-bold hover:bg-red-100 transition"
                    >
                      🗑️ Delete
                    </button>

                  </div>

                </div>

                {/* DIVIDER */}
                <div className="border-t border-gray-100 my-6" />

                {/* FROM / TO */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  <div className="flex items-start gap-3">

                    <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-lg shrink-0">
                      👤
                    </div>

                    <div className="min-w-0">

                      <p className="text-xs font-semibold text-gray-400">
                        From
                      </p>

                      <p className="mt-1 text-sm font-bold text-gray-800 break-words">
                        {message.senderName || "Unknown"}
                        {message.senderRole &&
                          ` (${message.senderRole})`}
                      </p>

                    </div>

                  </div>

                  <div className="flex items-start gap-3">

                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-lg shrink-0">
                      📩
                    </div>

                    <div className="min-w-0">

                      <p className="text-xs font-semibold text-gray-400">
                        To
                      </p>

                      <p className="mt-1 text-sm font-bold text-gray-800 break-words">
                        {message.receiverName || "Unknown"}
                      </p>

                    </div>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}

export default Messages;
