import { useState, useRef } from "react";

function ExpenseForm({ onAddExpense }) {

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");

  const inputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title || !amount || Number(amount) <= 0) {
      alert("Please enter valid details");
      return;
    }

    const newExpense = {
      id: Date.now(),
      title,
      amount: Number(amount),
      category,
      date: new Date().toISOString().split("T")[0]
    };

    onAddExpense(newExpense);

    setTitle("");
    setAmount("");
    setCategory("Food");

    inputRef.current.focus();
  };

  return (
    <div className="form-card">

      <h2>Add New Expense</h2>

      <form onSubmit={handleSubmit}>

        <input
          ref={inputRef}
          type="text"
          placeholder="Expense Name"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>Food</option>
          <option>Travel</option>
          <option>Shopping</option>
          <option>Education</option>
          <option>Other</option>
        </select>

        <button type="submit">
          Add Expense
        </button>

      </form>
    </div>
  );
}

export default ExpenseForm;