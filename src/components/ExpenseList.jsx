function ExpenseList({ expenses, onDelete }) {

  return (
    <div className="list-card">

      <h2>Recent Expenses</h2>

      {expenses.length === 0 ? (
        <p>No expenses found</p>
      ) : (

        expenses.map((expense) => (

          <div className="expense-item" key={expense.id}>

            <div>
              <h3>{expense.title}</h3>
              <p>{expense.category}</p>
              <small>{expense.date}</small>
            </div>

            <div className="expense-right">
              <h3>₹{expense.amount}</h3>

              <button
                className="delete-btn"
                onClick={() => onDelete(expense.id)}
              >
                Delete
              </button>
            </div>

          </div>

        ))

      )}

    </div>
  );
}

export default ExpenseList;