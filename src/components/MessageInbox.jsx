import { useState } from "react";
import { useAuth } from "../context/AuthContext";

// Shared inbox, used in the Donor and NGO dashboards.
// A user reads messages from the admin here, can reply, and can send a new message to the admin.
function MessageInbox() {
  const { currentUser, messages = [], users = [], sendMessage, markMessageRead } = useAuth();

  // Which message is open right now (null when none is open)
  const [openId, setOpenId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replySent, setReplySent] = useState(false);

  // New message to the admin
  const [composeSubject, setComposeSubject] = useState("");
  const [composeText, setComposeText] = useState("");
  const [composeSent, setComposeSent] = useState(false);
  const [composeError, setComposeError] = useState("");

  // Only messages sent to this user, newest first
  const myMessages = messages
    .filter((message) => message.receiverId === currentUser?.id)
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const unreadCount = myMessages.filter(
    (message) => !message.isRead
  ).length;

  // The admin receives new messages from users
  const adminUser = users.find((user) => user.role === "admin");

  // Send a new message to the admin
  async function handleCompose(e) {
    e.preventDefault();

    if (!composeSubject.trim() || !composeText.trim()) return;

    if (!adminUser) {
      setComposeError("Could not find the admin. Please try again later.");
      return;
    }

    setComposeError("");

    const saved = await sendMessage({
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      receiverId: adminUser.id || adminUser._id,
      receiverName: adminUser.name,
      subject: composeSubject.trim(),
      message: composeText.trim(),
    });

    if (!saved) {
      setComposeError("Could not send the message. Please try again.");
      return;
    }

    setComposeSubject("");
    setComposeText("");
    setComposeSent(true);

    setTimeout(() => {
      setComposeSent(false);
    }, 4000);
  }

  // Open a message. If it is unread, mark it as read.
  function handleOpen(message) {
    if (openId === message.id) {
      setOpenId(null);
      return;
    }
    setOpenId(message.id);
    setReplyText("");
    setReplySent(false);
    if (!message.isRead) {
      markMessageRead(message.id);
    }
  }

  // Send a reply back to the sender of this message
  async function handleReply(e, message) {
    e.preventDefault();

    if (!replyText.trim()) return;

    const saved = await sendMessage({
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      receiverId: message.senderId,
      receiverName: message.senderName,
      subject: "Re: " + (message.subject || "Message"),
      message: replyText.trim(),
    });

    if (!saved) return;

    setReplyText("");
    setReplySent(true);

    setTimeout(() => {
      setReplySent(false);
    }, 4000);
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

  const inputStyle =
    "w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all duration-300";

  return (
    <div className="w-full space-y-8">

      {/* SEND A MESSAGE TO THE ADMIN */}
      <div className="bg-white border border-green-100 rounded-3xl shadow-sm overflow-hidden">

        <div className="p-7 sm:p-9 border-b border-gray-100">

          <div className="flex items-center gap-4">

            <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center text-3xl">
              ✉️
            </div>

            <div>

              <h3 className="text-2xl font-extrabold text-green-950">
                Send a Message
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Write a message to the admin.
              </p>

            </div>

          </div>

        </div>

        <form onSubmit={handleCompose} className="p-7 sm:p-9 space-y-5">

          {composeSent && (
            <div
              role="status"
              className="p-4 bg-green-50 border border-green-200 rounded-xl text-green-800 font-medium text-sm"
            >
              ✅ Your message has been sent to the admin.
            </div>
          )}

          {composeError && (
            <div
              role="alert"
              className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 font-medium text-sm"
            >
              ❌ {composeError}
            </div>
          )}

          <div>

            <label
              htmlFor="compose-subject"
              className="block mb-2 text-sm font-semibold text-gray-700"
            >
              Subject *
            </label>

            <input
              id="compose-subject"
              type="text"
              value={composeSubject}
              onChange={(e) => setComposeSubject(e.target.value)}
              placeholder="Subject"
              required
              className={inputStyle}
            />

          </div>

          <div>

            <label
              htmlFor="compose-message"
              className="block mb-2 text-sm font-semibold text-gray-700"
            >
              Message *
            </label>

            <textarea
              id="compose-message"
              value={composeText}
              onChange={(e) => setComposeText(e.target.value)}
              placeholder="Write your message to the admin..."
              rows={4}
              required
              className={`${inputStyle} resize-none`}
            />

          </div>

          <button
            type="submit"
            className="px-8 py-3.5 bg-gradient-to-r from-green-700 to-emerald-500 text-white font-bold rounded-xl hover:shadow-lg transition-all duration-300"
          >
            📩 Send Message
          </button>

        </form>

      </div>

      {/* INBOX HEADER */}
      <div className="bg-white border border-green-100 rounded-3xl shadow-sm overflow-hidden">

        <div className="p-7 sm:p-9 border-b border-gray-100">

          <div className="flex items-center gap-4">

            <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center text-3xl">
              💬
            </div>

            <div>

              <h3 className="text-2xl font-extrabold text-green-950">
                My Messages
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Messages from the admin ({myMessages.length}
                {unreadCount > 0 && `, ${unreadCount} unread`})
              </p>

            </div>

          </div>

        </div>

        {myMessages.length === 0 ? (

          <div className="p-10 text-center">

            <div className="text-5xl mb-4">
              📭
            </div>

            <h4 className="font-bold text-green-900">
              No Messages Yet
            </h4>

            <p className="mt-2 text-sm text-gray-500">
              You have no messages from the admin.
            </p>

          </div>

        ) : (

          <div className="p-5 sm:p-7 space-y-4">

            {myMessages.map((message) => {

              const isOpen = openId === message.id;

              return (

                <div
                  key={message.id}
                  className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                    message.isRead
                      ? "border-gray-200 bg-white"
                      : "border-green-200 bg-green-50/50"
                  }`}
                >

                  {/* MESSAGE ROW (click to open) */}
                  <button
                    type="button"
                    onClick={() => handleOpen(message)}
                    className="w-full text-left p-5"
                  >

                    <div className="flex flex-wrap items-start justify-between gap-3">

                      <div className="flex items-start gap-3 min-w-0">

                        <div className="w-11 h-11 bg-green-100 rounded-xl flex items-center justify-center text-xl shrink-0">
                          👤
                        </div>

                        <div className="min-w-0">

                          <p className="font-bold text-green-950 break-words">
                            {message.senderName || "Admin"}
                          </p>

                          <p className="mt-1 text-sm font-semibold text-gray-700 break-words">
                            {message.subject || "(No subject)"}
                          </p>

                          {!isOpen && message.message && (
                            <p className="mt-1 text-sm text-gray-500 leading-6 truncate">
                              {message.message}
                            </p>
                          )}

                        </div>

                      </div>

                      <div className="flex flex-col items-end gap-2 shrink-0">

                        <span
                          className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                            message.isRead
                              ? "bg-gray-100 text-gray-600"
                              : "bg-green-600 text-white"
                          }`}
                        >
                          {message.isRead ? "✓ Read" : "● Unread"}
                        </span>

                        <span className="text-xs text-gray-400">
                          {formatDate(message.createdAt)}
                        </span>

                      </div>

                    </div>

                  </button>

                  {/* OPEN MESSAGE: full text + reply box */}
                  {isOpen && (

                    <div className="border-t border-gray-100 p-5 sm:p-6 space-y-5">

                      <p className="text-sm text-gray-700 leading-7 whitespace-pre-wrap break-words">
                        {message.message}
                      </p>

                      {replySent && (
                        <div
                          role="status"
                          className="p-4 bg-green-50 border border-green-200 rounded-xl text-green-800 font-medium text-sm"
                        >
                          ✅ Your reply has been sent.
                        </div>
                      )}

                      <form
                        onSubmit={(e) => handleReply(e, message)}
                        className="space-y-3"
                      >

                        <label
                          htmlFor={`reply-${message.id}`}
                          className="block text-sm font-semibold text-gray-700"
                        >
                          Reply to {message.senderName || "Admin"}
                        </label>

                        <textarea
                          id={`reply-${message.id}`}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write your reply..."
                          rows={3}
                          required
                          className={`${inputStyle} resize-none`}
                        />

                        <button
                          type="submit"
                          className="px-8 py-3.5 bg-gradient-to-r from-green-700 to-emerald-500 text-white font-bold rounded-xl hover:shadow-lg transition-all duration-300"
                        >
                          📩 Send Reply
                        </button>

                      </form>

                    </div>

                  )}

                </div>

              );

            })}

          </div>

        )}

      </div>

    </div>
  );
}

export default MessageInbox;
