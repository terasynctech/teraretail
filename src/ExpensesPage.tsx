
import { useEffect, useState } from "react";
import { readStorage, writeStorage } from "./services/storage";

type Expense = {
  id: number;
  title: string;
  category: string;
  amount: number;
  date: string;
  paymentMethod: string;
  description: string;
};

const categories = [
  "Rent",
  "Electricity",
  "Salary",
  "Transport",
  "Internet",
  "Packaging",
  "Maintenance",
  "Office Supplies",
  "Other",
];

const today = () => new Date().toLocaleDateString("en-CA");

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>(() =>
    readStorage<Expense[]>("teraretail_expenses", [])
  );

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Other");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today());
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [filterMonth, setFilterMonth] = useState(
    today().slice(0, 7)
  );

  useEffect(() => {
    writeStorage("teraretail_expenses", expenses);
  }, [expenses]);

  const resetForm = () => {
    setTitle("");
    setCategory("Other");
    setAmount("");
    setDate(today());
    setPaymentMethod("Cash");
    setDescription("");
    setEditingId(null);
  };

  const saveExpense = () => {
    const numericAmount = Number(amount);

    if (!title.trim()) {
      alert("Please enter an expense name.");
      return;
    }

    if (!numericAmount || numericAmount <= 0) {
      alert("Please enter a valid expense amount.");
      return;
    }

    const expense: Expense = {
      id: editingId ?? Date.now(),
      title: title.trim(),
      category,
      amount: numericAmount,
      date,
      paymentMethod,
      description: description.trim(),
    };

    if (editingId !== null) {
      setExpenses((current) =>
        current.map((item) =>
          item.id === editingId ? expense : item
        )
      );
    } else {
      setExpenses((current) => [expense, ...current]);
    }

    resetForm();
  };

  const editExpense = (expense: Expense) => {
    setEditingId(expense.id);
    setTitle(expense.title);
    setCategory(expense.category);
    setAmount(String(expense.amount));
    setDate(expense.date);
    setPaymentMethod(expense.paymentMethod);
    setDescription(expense.description);
  };

  const deleteExpense = (id: number) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) {
      return;
    }

    setExpenses((current) =>
      current.filter((item) => item.id !== id)
    );
  };

  const monthExpenses = expenses.filter(
    (item) => item.date.slice(0, 7) === filterMonth
  );

  const totalExpenses = expenses.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const monthlyTotal = monthExpenses.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const todayTotal = expenses
    .filter((item) => item.date === today())
    .reduce((sum, item) => sum + item.amount, 0);

  const inputStyle = {
    width: "100%",
    padding: "11px",
    border: "1px solid #dbe2ea",
    borderRadius: "9px",
    fontSize: "14px",
    boxSizing: "border-box" as const,
    background: "#ffffff",
  };

  return (
    <div className="expenses-page">
      <div className="page-heading">
        <div>
          <h2>Expenses Management</h2>
          <p>Record and monitor your store operating expenses.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span>Today's Expenses</span>
          <h2>₹{todayTotal.toFixed(2)}</h2>
        </div>

        <div className="stat-card">
          <span>This Month</span>
          <h2>₹{monthlyTotal.toFixed(2)}</h2>
        </div>

        <div className="stat-card">
          <span>All-time Expenses</span>
          <h2>₹{totalExpenses.toFixed(2)}</h2>
        </div>

        <div className="stat-card">
          <span>Total Entries</span>
          <h2>{expenses.length}</h2>
        </div>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h3>{editingId !== null ? "Edit Expense" : "Add New Expense"}</h3>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: "16px",
          }}
        >
          <label>
            Expense Name *
            <input
              style={inputStyle}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Shop Electricity"
            />
          </label>

          <label>
            Category
            <select
              style={inputStyle}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label>
            Amount (₹) *
            <input
              style={inputStyle}
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
            />
          </label>

          <label>
            Expense Date
            <input
              style={inputStyle}
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>

          <label>
            Payment Method
            <select
              style={inputStyle}
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option>Cash</option>
              <option>UPI</option>
              <option>Bank</option>
              <option>Card</option>
            </select>
          </label>

          <label>
            Description
            <input
              style={inputStyle}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional details"
            />
          </label>
        </div>

        <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
          <button className="primary-button" onClick={saveExpense}>
            {editingId !== null ? "Update Expense" : "Save Expense"}
          </button>

          {editingId !== null && (
            <button className="secondary-button" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h3>Expense History</h3>

          <input
            type="month"
            style={{ ...inputStyle, maxWidth: "190px" }}
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
          />
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Date", "Expense", "Category", "Payment", "Amount", "Actions"].map(
                  (heading) => (
                    <th
                      key={heading}
                      style={{
                        textAlign: "left",
                        padding: "12px",
                        borderBottom: "1px solid #e5e7eb",
                      }}
                    >
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {monthExpenses.map((item) => (
                <tr key={item.id}>
                  <td style={{ padding: "12px" }}>{item.date}</td>
                  <td style={{ padding: "12px" }}>
                    <strong>{item.title}</strong>
                    {item.description && (
                      <div style={{ fontSize: "12px", color: "#64748b" }}>
                        {item.description}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: "12px" }}>{item.category}</td>
                  <td style={{ padding: "12px" }}>{item.paymentMethod}</td>
                  <td style={{ padding: "12px", fontWeight: 600 }}>
                    ₹{item.amount.toFixed(2)}
                  </td>
                  <td style={{ padding: "12px" }}>
                    <button onClick={() => editExpense(item)}>Edit</button>{" "}
                    <button onClick={() => deleteExpense(item.id)}>Delete</button>
                  </td>
                </tr>
              ))}

              {monthExpenses.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    style={{ padding: "25px", textAlign: "center" }}
                  >
                    No expenses recorded for this month.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <h3 style={{ textAlign: "right", marginTop: "20px" }}>
          Monthly Total: ₹{monthlyTotal.toFixed(2)}
        </h3>
      </div>
    </div>
  );
}



