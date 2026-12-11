const expensesData = [
  {
    id: 1,
    title: "Food",
    amount: 250,
    category: "Food",
    date: "2026-11-28"
  },
  {
    id: 2,
    title: "Travel",
    amount: 150,
    category: "Travel",
    date: "2026-11-27"
  },
  {
    id: 3,
    title: "Shopping",
    amount: 500,
    category: "Shopping",
    date: "2026-11-26"
  }
];

export const getExpenses = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(expensesData);
    }, 1000);
  });
};