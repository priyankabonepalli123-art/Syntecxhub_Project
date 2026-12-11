function Dashboard({ total, count }) {

  return (
    <div className="dashboard">

      <div className="summary-card">
        <h3>Total Expenses</h3>
        <h1>₹{total}</h1>
      </div>

      <div className="summary-card">
        <h3>Total Transactions</h3>
        <h1>{count}</h1>
      </div>

    </div>
  );
}

export default Dashboard;