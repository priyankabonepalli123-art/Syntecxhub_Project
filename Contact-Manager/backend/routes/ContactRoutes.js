const express = require("express");
const router = express.Router();

const Contact = require("../models/Contact");

// 1. CREATE - Add a new contact
router.post("/add", async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    const newContact = new Contact({
      name,
      email,
      phone
    });

    await newContact.save();

    res.status(201).json({
      message: "Contact added successfully",
      contact: newContact
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// 2. READ - Get all contacts
router.get("/all", async (req, res) => {
  try {
    const contacts = await Contact.find();

    res.status(200).json(contacts);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// 3. UPDATE - Update contact by ID
router.put("/update/:id", async (req, res) => {
  try {
    const updatedContact = await Contact.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedContact) {
      return res.status(404).json({
        message: "Contact not found"
      });
    }

    res.status(200).json({
      message: "Contact updated successfully",
      contact: updatedContact
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// 4. DELETE - Delete contact by ID
router.delete("/delete/:id", async (req, res) => {
  try {
    const deletedContact = await Contact.findByIdAndDelete(
      req.params.id
    );

    if (!deletedContact) {
      return res.status(404).json({
        message: "Contact not found"
      });
    }

    res.status(200).json({
      message: "Contact deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;