import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:5000/api/contacts";

function App() {
  const [contacts, setContacts] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  // Fetch all contacts
  const fetchContacts = async () => {
    try {
      const response = await axios.get(`${API_URL}/all`);
      setContacts(response.data);
    } catch (error) {
      setMessage("Unable to load contacts. Check backend connection.");
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  // Add or Update contact
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!/^\d{10}$/.test(phone)) {
      setMessage("Phone number must contain exactly 10 digits.");
      return;
    }

    setLoading(true);
    setMessage("");

    const contactData = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim()
    };

    try {
      if (editId) {
        await axios.put(
          `${API_URL}/update/${editId}`,
          contactData
        );
        setMessage("Contact updated successfully!");
      } else {
        await axios.post(`${API_URL}/add`, contactData);
        setMessage("Contact added successfully!");
      }

      setName("");
      setEmail("");
      setPhone("");
      setEditId(null);

      await fetchContacts();

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Something went wrong!"
      );
    } finally {
      setLoading(false);
    }
  };

  // Edit contact
  const handleEdit = (contact) => {
    setEditId(contact._id);
    setName(contact.name);
    setEmail(contact.email);
    setPhone(contact.phone);
    setMessage("");
  };

  // Delete contact
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this contact?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${API_URL}/delete/${id}`);
      setMessage("Contact deleted successfully!");
      await fetchContacts();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to delete contact!"
      );
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setEditId(null);
    setName("");
    setEmail("");
    setPhone("");
    setMessage("");
  };

  // Search by name or email
  const filteredContacts = contacts.filter((contact) =>
    contact.name.toLowerCase().includes(search.toLowerCase()) ||
    contact.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container">

      <h1>Contact Manager</h1>
      <p className="subtitle">Manage Your Contacts Easily</p>

      <form onSubmit={handleSubmit}>

        <input
          type="text"
          placeholder="Enter Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          minLength="2"
          maxLength="50"
        />

        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="tel"
          placeholder="Enter 10 Digit Phone Number"
          value={phone}
          onChange={(e) =>
            setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
          }
          pattern="[0-9]{10}"
          maxLength="10"
          title="Please enter a valid 10-digit phone number"
          required
        />

        <button type="submit" disabled={loading}>
          {loading
            ? "Please wait..."
            : editId
            ? "Update Contact"
            : "Add Contact"}
        </button>

        {editId && (
          <button
            type="button"
            className="cancel-btn"
            onClick={handleCancel}
          >
            Cancel
          </button>
        )}

      </form>

      {message && <p className="message">{message}</p>}

      <h2>Contact List</h2>

      <h3>Total Contacts: {contacts.length}</h3>

      <input
        type="text"
        placeholder="Search by name or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <button onClick={() => setSearch("")}>
        Clear Search
      </button>

      {filteredContacts.length === 0 ? (
        <p>
          {contacts.length === 0
            ? "No contacts found. Add your first contact!"
            : "No matching contacts found!"}
        </p>
      ) : (

        filteredContacts.map((contact) => (

          <div className="contact" key={contact._id}>

            <h3>{contact.name}</h3>

            <p>Email: {contact.email}</p>

            <p>Phone: {contact.phone}</p>

            <button onClick={() => handleEdit(contact)}>
              Edit
            </button>

            <button
              className="delete-btn"
              onClick={() => handleDelete(contact._id)}
            >
              Delete
            </button>

          </div>

        ))

      )}

    </div>
  );
}

export default App;