import { useState, useEffect, useMemo, useCallback } from "react";

import ExpenseForm from "./components/ExpenseForm";
import ExpenseList from "./components/ExpenseList";
import Dashboard from "./components/Dashboard";

import { getExpenses } from "./mockApi";

import "./App.css";

function App() {

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch data using useEffect
  useEffect(() => {

    getExpenses().then((data) => {
      setExpenses(data);
      setLoading(false);
    });

  }, []);

  // Add expense
  const addExpense = (expense) => {
    setExpenses((prev) => [expense, ...prev]);
  };

  // Delete expense using useCallback
  const deleteExpense = useCallback((id) => {

    setExpenses((prev) =>
      prev.filter((expense) => expense.id !== id)
    );

  }, []);

  // Calculate total using useMemo
  const total = useMemo(() => {

    return expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );

  }, [expenses]);

  return (

    <div className="app">

      <header>
        <h1>Expense Tracker</h1>
        <p>Manage Your Daily Expenses</p>
      </header>

      {loading ? (

        <h2 className="loading">Loading Expenses...</h2>

      ) : (

        <>

          <Dashboard
            total={total}
            count={expenses.length}
          />

          <ExpenseForm
            onAddExpense={addExpense}
          />

          <ExpenseList
            expenses={expenses}
            onDelete={deleteExpense}
          />

        </>

      )}

    </div>

  );
}

export default App;