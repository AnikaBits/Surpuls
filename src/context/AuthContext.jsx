import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

// Backend addresses
const API_URL = "http://localhost:5000/api/auth";
const DONATIONS_URL = "http://localhost:5000/api/donations";
const MONEY_URL = "http://localhost:5000/api/money-donations";
const COMPLAINTS_URL = "http://localhost:5000/api/complaints";
const MESSAGES_URL = "http://localhost:5000/api/messages";

// Only the login session is kept in localStorage.
// All data (users, donations, money, complaints, messages) lives in MongoDB.
const STORAGE_KEYS = {
  CURRENT_USER: "foodshare_current_user",
  TOKEN: "foodshare_token",
};

export function AuthProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [donations, setDonations] = useState([]);
  const [moneyDonations, setMoneyDonations] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load everything from the backend when the app opens.
  // If the backend is down, each list just stays empty.
  useEffect(() => {
    async function loadData() {
      const storedCurrentUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      const storedToken = localStorage.getItem(STORAGE_KEYS.TOKEN);
      setCurrentUser(storedCurrentUser ? JSON.parse(storedCurrentUser) : null);
      setToken(storedToken || null);

      try {
        const res = await fetch(`${API_URL}/users`);
        if (res.ok) {
          setUsers(await res.json());
        }
      } catch (err) {
        console.log("Cannot load users from server:", err.message);
      }

      try {
        const res = await fetch(DONATIONS_URL);
        if (res.ok) {
          setDonations(await res.json());
        }
      } catch (err) {
        console.log("Cannot load donations from server:", err.message);
      }

      try {
        const res = await fetch(MONEY_URL);
        if (res.ok) {
          setMoneyDonations(await res.json());
        }
      } catch (err) {
        console.log("Cannot load money donations from server:", err.message);
      }

      try {
        const res = await fetch(COMPLAINTS_URL);
        if (res.ok) {
          setComplaints(await res.json());
        }
      } catch (err) {
        console.log("Cannot load complaints from server:", err.message);
      }

      try {
        const res = await fetch(MESSAGES_URL);
        if (res.ok) {
          setMessages(await res.json());
        }
      } catch (err) {
        console.log("Cannot load messages from server:", err.message);
      }

      setLoading(false);
    }
    loadData();
  }, []);

  async function register({ name, email, password, role, phone, address, donorType, restaurantPlace }) {
    try {
      const res = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          phone,
          address,
          donorType,
          restaurant: restaurantPlace,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || "রেজিস্ট্রেশন হয়নি। আবার চেষ্টা করুন।" };
      }
      setUsers((prev) => [...prev, data.user]);
      return {
        success: true,
        message: "রেজিস্ট্রেশন সম্পন্ন হয়েছে! অ্যাডমিন অ্যাপ্রুভ করার পর আপনি লগইন করতে পারবেন।",
      };
    } catch (err) {
      return { success: false, message: "সার্ভারের সাথে সংযোগ হয়নি। ব্যাকএন্ড চালু আছে কি না দেখুন।" };
    }
  }

  async function login(email, password) {
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || "ইমেইল বা পাসওয়ার্ড সঠিক নয়।" };
      }
      setCurrentUser(data.user);
      setToken(data.token);
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(data.user));
      localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, message: "সার্ভারের সাথে সংযোগ হয়নি। ব্যাকএন্ড চালু আছে কি না দেখুন।" };
    }
  }

  function logout() {
    setCurrentUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
  }

  async function approveUser(userId) {
    try {
      const res = await fetch(`${API_URL}/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "approved" }),
      });
      if (!res.ok) return;
      const updated = await res.json();
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
    } catch (err) {
      console.log("Approve failed:", err.message);
    }
  }

  async function rejectUser(userId) {
    try {
      const res = await fetch(`${API_URL}/users/${userId}`, { method: "DELETE" });
      if (!res.ok) return;
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch (err) {
      console.log("Reject failed:", err.message);
    }
  }

  async function toggleBlockUser(userId) {
    const user = users.find((u) => u.id === userId);
    if (!user) return;
    const newStatus = user.status === "blocked" ? "approved" : "blocked";
    try {
      const res = await fetch(`${API_URL}/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) return;
      const updated = await res.json();
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
    } catch (err) {
      console.log("Block failed:", err.message);
    }
  }

  // Save a user's profile (name, phone, address) in the database.
  // If it is the logged-in user's own profile, update the session too.
  async function updateProfile(userId, profile) {
    try {
      const res = await fetch(`${API_URL}/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (!res.ok) return { success: false };
      const updated = await res.json();
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
      setCurrentUser((prev) => {
        if (prev && prev.id === userId) {
          localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updated));
          return updated;
        }
        return prev;
      });
      return { success: true, user: updated };
    } catch (err) {
      console.log("Profile update failed:", err.message);
      return { success: false };
    }
  }

  // Post a new food donation to the database
  async function addDonation(data) {
    try {
      const res = await fetch(DONATIONS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) return null;
      const saved = await res.json();
      setDonations((prev) => [saved, ...prev]);
      return saved;
    } catch (err) {
      console.log("Add donation failed:", err.message);
      return null;
    }
  }

  // Update one donation in the database
  // (request, approve, reject, confirm, pickup, deliver, distribution, rating)
  async function updateDonation(donationId, updates) {
    try {
      const res = await fetch(`${DONATIONS_URL}/${donationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) return null;
      const updated = await res.json();
      setDonations((prev) =>
        prev.map((d) => (d.id === donationId ? updated : d))
      );
      return updated;
    } catch (err) {
      console.log("Update donation failed:", err.message);
      return null;
    }
  }

  // Delete one donation from the database
  async function deleteDonation(donationId) {
    try {
      const res = await fetch(`${DONATIONS_URL}/${donationId}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      setDonations((prev) => prev.filter((d) => d.id !== donationId));
    } catch (err) {
      console.log("Delete donation failed:", err.message);
    }
  }

  // Save a money donation in the database
  async function addMoneyDonation(data) {
    try {
      const res = await fetch(MONEY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) return null;
      const saved = await res.json();
      setMoneyDonations((prev) => [saved, ...prev]);
      return saved;
    } catch (err) {
      console.log("Add money donation failed:", err.message);
      return null;
    }
  }

  // Delete one money donation from the database
  async function deleteMoneyDonation(paymentId) {
    try {
      const res = await fetch(`${MONEY_URL}/${paymentId}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      setMoneyDonations((prev) => prev.filter((p) => p.id !== paymentId));
    } catch (err) {
      console.log("Delete money donation failed:", err.message);
    }
  }

  // File a new complaint in the database
  async function addComplaint(data) {
    try {
      const res = await fetch(COMPLAINTS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) return null;
      const saved = await res.json();
      setComplaints((prev) => [saved, ...prev]);
      return saved;
    } catch (err) {
      console.log("Add complaint failed:", err.message);
      return null;
    }
  }

  // Mark a complaint as resolved in the database
  async function resolveComplaint(complaintId) {
    try {
      const res = await fetch(`${COMPLAINTS_URL}/${complaintId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "resolved" }),
      });
      if (!res.ok) return;
      const updated = await res.json();
      setComplaints((prev) =>
        prev.map((c) => (c.id === complaintId ? updated : c))
      );
    } catch (err) {
      console.log("Resolve complaint failed:", err.message);
    }
  }

  // Send a message to a user (admin to user, or a reply back)
  async function sendMessage(data) {
    try {
      const res = await fetch(MESSAGES_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) return null;
      const saved = await res.json();
      setMessages((prev) => [saved, ...prev]);
      return saved;
    } catch (err) {
      console.log("Send message failed:", err.message);
      return null;
    }
  }

  // Mark a message as read in the database
  async function markMessageRead(messageId) {
    try {
      const res = await fetch(`${MESSAGES_URL}/${messageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: true }),
      });
      if (!res.ok) return;
      const updated = await res.json();
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? updated : m))
      );
    } catch (err) {
      console.log("Mark message read failed:", err.message);
    }
  }

  // Delete a message from the database
  async function deleteMessage(messageId) {
    try {
      const res = await fetch(`${MESSAGES_URL}/${messageId}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
    } catch (err) {
      console.log("Delete message failed:", err.message);
    }
  }

  // Upload a food photo, return its link (or null if it failed)
  async function uploadImage(file) {
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("http://localhost:5000/api/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.url || null;
    } catch (err) {
      console.log("Image upload failed:", err.message);
      return null;
    }
  }

  const value = {
    users,
    donations,
    moneyDonations,
    complaints,
    messages,
    currentUser,
    token,
    loading,
    register,
    login,
    logout,
    approveUser,
    rejectUser,
    toggleBlockUser,
    updateProfile,
    addDonation,
    updateDonation,
    deleteDonation,
    addMoneyDonation,
    deleteMoneyDonation,
    addComplaint,
    resolveComplaint,
    sendMessage,
    markMessageRead,
    deleteMessage,
    uploadImage,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth অবশ্যই AuthProvider এর ভেতরে ব্যবহার করতে হবে।");
  }
  return context;
}
