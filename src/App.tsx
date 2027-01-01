import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Warehouse,
  ShoppingBag,
  Users,
  Truck,
  IndianRupee,
  BarChart3,
  FileText,
  Settings,
} from "lucide-react";
import { useEffect } from "react";

import { useState, type Dispatch, type SetStateAction } from "react";
import { readStorage, writeStorage, setStorageScope } from "./services/storage";
import ExpensesPage from "./ExpensesPage";
import "./App.css";

type Product = {
  id: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  image?: string;
  hsnCode?: string;
  gstRate?: number;
};
type Customer = {
  id: number;
  name: string;
  mobile: string;
  email: string;
  address: string;
  gstin: string;
};
const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard" },
  { icon: ShoppingCart, label: "POS Billing" },
  { icon: Package, label: "Products" },
  { icon: Warehouse, label: "Inventory" },
  { icon: ShoppingBag, label: "Purchases" },
  { icon: Users, label: "Customers" },
  { icon: Truck, label: "Suppliers" },
  { icon: IndianRupee, label: "Expenses" },
  { icon: BarChart3, label: "Sales Reports" },
  { icon: FileText, label: "GST Reports" },
  { icon: Settings, label: "Settings" },
];
const sampleProducts: Product[] = [
  { id: 1, name: "Amul Milk", sku: "TR-0001", category: "Dairy", price: 30, stock: 45 },
  { id: 2, name: "Amul Butter", sku: "TR-0002", category: "Dairy", price: 58, stock: 25 },
  { id: 3, name: "Fortune Oil", sku: "TR-0003", category: "Grocery", price: 145, stock: 30 },
  { id: 4, name: "Aashirvaad Atta", sku: "TR-0004", category: "Grocery", price: 280, stock: 18 },
  { id: 5, name: "Maggi Noodles", sku: "TR-0005", category: "Snacks", price: 14, stock: 100 },
  { id: 6, name: "Lays Chips", sku: "TR-0006", category: "Snacks", price: 20, stock: 60 },
  { id: 7, name: "Coca Cola", sku: "TR-0007", category: "Beverages", price: 40, stock: 35 },
  { id: 8, name: "Mineral Water", sku: "TR-0008", category: "Beverages", price: 20, stock: 80 },
  { id: 9, name: "Colgate", sku: "TR-0009", category: "Personal Care", price: 55, stock: 20 },
  { id: 10, name: "Lux Soap", sku: "TR-0010", category: "Personal Care", price: 35, stock: 40 },
  { id: 11, name: "Parle-G", sku: "TR-0011", category: "Snacks", price: 10, stock: 120 },
  { id: 12, name: "Sugar 1kg", sku: "TR-0012", category: "Grocery", price: 48, stock: 50 },
];
function getTeraRewardsLedger(): any[] {
  return readStorage<any[]>("teraretail_rewards", []);
}

function saveTeraRewardsLedger(entries: any[]) {
  writeStorage("teraretail_rewards", entries);
}

function getStoreSettings(): any {
  return readStorage<any>("teraretail_store_settings", {});
}
function POSBilling({
  products,
  setProducts,
  customers,
}: {
  products: Product[];
  setProducts: Dispatch<SetStateAction<Product[]>>;
  customers: Customer[];
}) {
    const storeSettings = getStoreSettings();
const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<(Product & { qty: number })[]>([]);
  const [customer, setCustomer] = useState("Walk-in Customer");
  const [payment, setPayment] = useState("Cash");
  const [paidAmount, setPaidAmount] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [redeemPoints, setRedeemPoints] = useState(0);
  const [placeOfSupplyState, setPlaceOfSupplyState] = useState(storeSettings.businessState || "");

  const [receipt, setReceipt] = useState<{
    billNo: string;
    customer: string;
    customerMobile?: string;
    payment: string;
    date: string;
    items: (Product & { qty: number })[];
    subtotal: number;
    discount: number;
    manualDiscount: number;
    rewardsDiscount: number;
    redeemedPoints: number;
    pointsEarned: number;
    rewardsBalance: number;
    total: number;
    gstEnabled?: boolean;
    gstin?: string;
    businessState?: string;
    placeOfSupplyState?: string;
    pricingMode?: string;
    taxableTotal?: number;
    cgstTotal?: number;
    sgstTotal?: number;
    igstTotal?: number;
    gstTotal?: number;
  } | null>(null);

  const categories = ["All", "Dairy", "Grocery", "Snacks", "Beverages", "Personal Care"];

  const filteredProducts = products.filter((product) =>
    (category === "All" || product.category === category) &&
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  const addProduct = (product: Product) => {
    if (product.stock <= 0) {
      alert("This product is out of stock.");
      return;
    }

    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);

      if (existing) {
        if (existing.qty >= product.stock) {
          alert("You cannot add more than the available stock.");
          return current;
        }

        return current.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }

      return [...current, { ...product, qty: 1 }];
    });
  };

  const changeQuantity = (id: number, amount: number) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, qty: Math.min(products.find((p) => p.id === id)?.stock ?? 0, item.qty + amount) }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const selectedCustomerForRewards = customers.find((item) =>
    item.name.toLowerCase() === customer.trim().toLowerCase() ||
    item.mobile === customer.trim()
  );

  const rewardsEntries = selectedCustomerForRewards
    ? getTeraRewardsLedger().filter((item) =>
        String(item.customerMobile || "").replace(/\D/g, "") ===
        selectedCustomerForRewards.mobile.replace(/\D/g, "")
      )
    : [];

  const eligibleRewardsSpending = rewardsEntries
    .filter((item) => item.type === "earn" || item.type === "credit-payment")
    .reduce((sum, item) => sum + Number(item.eligibleAmount || 0), 0);

  const alreadyRedeemedPoints = rewardsEntries
    .filter((item) => item.type === "redeem")
    .reduce((sum, item) => sum + Number(item.points || 0), 0);

  const availableRewardsPoints = Math.max(
    0,
    Math.floor(eligibleRewardsSpending / 100) - alreadyRedeemedPoints
  );

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discountAmount = Math.min(Math.max(0, discount), subtotal);
  const maxRedeemablePoints = payment === "Credit" || !selectedCustomerForRewards
    ? 0
    : Math.min(
        availableRewardsPoints,
        Math.floor(Math.max(0, subtotal - discountAmount) * 0.10)
      );

  const appliedRedeemPoints =
    Math.floor(redeemPoints) >= 10
      ? Math.min(Math.floor(redeemPoints), maxRedeemablePoints)
      : 0;

  const rewardsDiscount = appliedRedeemPoints;
  const gstEnabled = storeSettings.gstRegistration === "Registered";
  const pricingMode = storeSettings.gstPricingMode || "Inclusive";
  const isInterState =
    Boolean(storeSettings.businessState && placeOfSupplyState) &&
    storeSettings.businessState !== placeOfSupplyState;

  const totalDiscount = discountAmount + rewardsDiscount;
  const discountRatio = subtotal > 0 ? totalDiscount / subtotal : 0;

  const gstLines = cart.map((item) => {
    const lineAmount = item.price * item.qty;
    const discountedAmount = lineAmount * (1 - discountRatio);
    const rate = gstEnabled ? Math.max(0, Number(item.gstRate) || 0) : 0;
    const taxableValue =
      pricingMode === "Inclusive" && gstEnabled
        ? discountedAmount / (1 + rate / 100)
        : discountedAmount;
    const taxAmount = gstEnabled
      ? pricingMode === "Inclusive"
        ? discountedAmount - taxableValue
        : taxableValue * rate / 100
      : 0;

    return {
      ...item,
      gstRate: rate,
      taxableValue,
      gstAmount: taxAmount,
      cgst: gstEnabled && !isInterState ? taxAmount / 2 : 0,
      sgst: gstEnabled && !isInterState ? taxAmount / 2 : 0,
      igst: gstEnabled && isInterState ? taxAmount : 0,
    };
  });

  const taxableTotal = gstLines.reduce((sum, item) => sum + item.taxableValue, 0);
  const cgstTotal = gstLines.reduce((sum, item) => sum + item.cgst, 0);
  const sgstTotal = gstLines.reduce((sum, item) => sum + item.sgst, 0);
  const igstTotal = gstLines.reduce((sum, item) => sum + item.igst, 0);
  const gstTotal = cgstTotal + sgstTotal + igstTotal;

  const total = gstEnabled && pricingMode === "Exclusive"
    ? taxableTotal + gstTotal
    : subtotal - totalDiscount;

  const completeBill = () => {
    if (cart.length === 0) {
      alert("Please add products to the cart.");
      return;
    }

    const insufficientStock = cart.find((item) => {
      const product = products.find((p) => p.id === item.id);
      return !product || product.stock < item.qty;
    });

    if (insufficientStock) {
      alert(`Insufficient stock for ${insufficientStock.name}.`);
      return;
    }

    if (
      gstEnabled &&
      (!storeSettings.businessState || !placeOfSupplyState)
    ) {
      alert("Please select the Business State in Settings and the Place of Supply State before completing this GST bill.");
      return;
    }


    const selectedCustomer = customers.find((item) =>
      item.name.toLowerCase() === customer.trim().toLowerCase() ||
      item.mobile === customer.trim()
    );

    if (payment === "Credit" && !selectedCustomer) {
      alert("Please select a registered customer for a credit bill.");
      return;
    }

    if (payment === "Credit" && (paidAmount < 0 || paidAmount > total)) {
      alert("Advance payment must be between zero and the bill total.");
      return;
    }

    const amountPaid = payment === "Credit" ? paidAmount : total;

    const completedReceipt = {
      billNo: `TR-${Date.now()}`,
      customer: selectedCustomer?.name || customer.trim() || "Walk-in Customer",
      customerMobile: selectedCustomer?.mobile || "",
      payment,
      paidAmount: amountPaid,
      balanceDue: Math.max(0, total - amountPaid),
      date: new Date().toLocaleString("en-IN"),
      items: gstLines,
      gstEnabled,
      gstin: gstEnabled ? storeSettings.gstin || "" : "",
      businessState: storeSettings.businessState || "",
      placeOfSupplyState: gstEnabled ? placeOfSupplyState : "",
      pricingMode,
      taxableTotal,
      cgstTotal,
      sgstTotal,
      igstTotal,
      gstTotal,
      subtotal,
      discount: discountAmount + rewardsDiscount,
      manualDiscount: discountAmount,
      rewardsDiscount,
      redeemedPoints: appliedRedeemPoints,
      pointsEarned: 0,
      rewardsBalance: 0,
      total,
    };

    setProducts((current) =>
      current.map((product) => {
        const soldItem = cart.find((item) => item.id === product.id);
        return soldItem
          ? { ...product, stock: product.stock - soldItem.qty }
          : product;
      })
    );

    let savedSales: any[] = [];
    try {
      savedSales = readStorage<any[]>("teraretail_sales", []);
    } catch {
      savedSales = [];
    }

    savedSales.unshift(completedReceipt);
    writeStorage("teraretail_sales", savedSales);

    if (selectedCustomer) {
      const rewardsLedger = getTeraRewardsLedger();

      if (appliedRedeemPoints > 0) {
        rewardsLedger.unshift({
          id: Date.now(),
          type: "redeem",
          customerName: selectedCustomer.name,
          customerMobile: selectedCustomer.mobile,
          points: appliedRedeemPoints,
          billNo: completedReceipt.billNo,
          date: new Date().toLocaleString("en-IN"),
        });
      }

      if (payment === "Credit") {
        if (amountPaid > 0) {
          rewardsLedger.unshift({
            id: Date.now(),
            type: "credit-payment",
            customerName: selectedCustomer.name,
            customerMobile: selectedCustomer.mobile,
            eligibleAmount: amountPaid,
            billNo: completedReceipt.billNo,
            date: new Date().toLocaleString("en-IN"),
          });
        }
      } else {
        const previousEligible = rewardsLedger
          .filter((item) =>
            (item.type === "earn" || item.type === "credit-payment") &&
            String(item.customerMobile || "").replace(/\D/g, "") ===
            selectedCustomer.mobile.replace(/\D/g, "")
          )
          .reduce((sum, item) => sum + Number(item.eligibleAmount || 0), 0);

        const newEligible = previousEligible + total;
        const newPoints =
          Math.floor(newEligible / 100) - Math.floor(previousEligible / 100);

        rewardsLedger.unshift({
          id: Date.now(),
          type: "earn",
          customerName: selectedCustomer.name,
          customerMobile: selectedCustomer.mobile,
          eligibleAmount: total,
          points: newPoints,
          billNo: completedReceipt.billNo,
          date: new Date().toLocaleString("en-IN"),
        });
      }

      const customerEntries = rewardsLedger.filter(
        (item) =>
          String(item.customerMobile || "").replace(/\D/g, "") ===
          selectedCustomer.mobile.replace(/\D/g, "")
      );

      const eligibleAfter = customerEntries
        .filter((item) => item.type === "earn" || item.type === "credit-payment")
        .reduce((sum, item) => sum + Number(item.eligibleAmount || 0), 0);

      const eligibleBefore = Math.max(
        0,
        eligibleAfter - (payment === "Credit" ? amountPaid : total)
      );

      completedReceipt.pointsEarned =
        Math.floor(eligibleAfter / 100) - Math.floor(eligibleBefore / 100);

      const redeemedAfter = customerEntries
        .filter((item) => item.type === "redeem")
        .reduce((sum, item) => sum + Number(item.points || 0), 0);

      completedReceipt.rewardsBalance = Math.max(
        0,
        Math.floor(eligibleAfter / 100) - redeemedAfter
      );

      saveTeraRewardsLedger(rewardsLedger);
    }

    savedSales[0] = completedReceipt;
    writeStorage("teraretail_sales", savedSales);

    setReceipt(completedReceipt);
    setCart([]);
    setDiscount(0);
    setRedeemPoints(0);
    setPaidAmount(0);
    setCustomer("Walk-in Customer");
  };

  return (
    <div className="pos-layout">
      <div className="pos-products-section">
        <div className="pos-toolbar">
          <input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="pos-categories">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="pos-product-grid">
          {filteredProducts.map((product) => (
            <button
              className="pos-product-card"
              key={product.id}
              onClick={() => addProduct(product)}
              disabled={product.stock <= 0}
            >
              <strong>{product.name}</strong>
              <span>{product.category}</span>
              <b>&gt;</b>
              <small>Stock: {product.stock}</small>
            </button>
          ))}
        </div>
      </div>

      <section className="pos-cart-section">
        <h3>Current Order</h3>

        <label>Customer</label>
        <input
          value={customer}
          placeholder="Search customer name or mobile"
          onFocus={() => {
            if (customer === "Walk-in Customer") setCustomer("");
          }}
          onChange={(e) => setCustomer(e.target.value)}
        />

        {customer.trim() !== "" && customer !== "Walk-in Customer" && (
          <div style={{
            border: "1px solid #d8dee9",
            borderRadius: "8px",
            marginTop: "5px",
            padding: "5px",
            maxHeight: "150px",
            overflowY: "auto"
          }}>
            {customers
              .filter((item) =>
                (item.name + " " + item.mobile)
                  .toLowerCase()
                  .includes(customer.toLowerCase())
              )
              .slice(0, 8)
              .map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setCustomer(item.name)}
                  style={{
                    display: "block",
                    width: "100%",
                    padding: "9px",
                    textAlign: "left",
                    border: "none",
                    background: "transparent",
                    cursor: "pointer"
                  }}
                >
                  {item.name} - {item.mobile}
                </button>
              ))}
          </div>
        )}

        <div className="pos-cart-items">
          {cart.length === 0 ? (
            <p>Your cart is empty. Add products to begin.</p>
          ) : (
            cart.map((item) => (
              <div className="pos-cart-item" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                <small>Rs. {item.price.toFixed(2)} × {item.qty}</small>
                </div>

                <div className="pos-quantity">
              <button onClick={() => changeQuantity(item.id, -1)}>−</button>
                  <button onClick={() => changeQuantity(item.id, 1)}>+</button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pos-bill-summary">
          <div>
            <span>Subtotal</span>
            <strong>Rs. {subtotal.toFixed(2)}</strong>
          </div>

          <div>
            <label>Discount (Rs. )</label>
            <input
              type="number"
              min="0"
              value={discount}
              onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>

          {selectedCustomerForRewards && payment !== "Credit" && (
            <div style={{ marginTop: "12px", padding: "12px", background: "#f0f7ff", borderRadius: "8px" }}>
              <strong>TeraRewards</strong>
              <p>Available balance: {availableRewardsPoints} points</p>
              <label>Redeem points (minimum 10)</label>
              <input
                type="number"
                min="0"
                max={maxRedeemablePoints}
                value={redeemPoints}
                onChange={(e) => setRedeemPoints(Math.max(0, Number(e.target.value) || 0))}
                disabled={maxRedeemablePoints < 10}
              />
              <small>
                Maximum redeemable: {maxRedeemablePoints} points.
                1 point = Rs. 1. Maximum discount: 10% of the bill.
              </small>
              {redeemPoints > 0 && appliedRedeemPoints === 0 && (
                <p>Please enter at least 10 points, within the allowed limit.</p>
              )}
              {appliedRedeemPoints > 0 && (
                <p>Rewards discount: Rs. {rewardsDiscount.toFixed(2)}</p>
              )}
            </div>
          )}

          {selectedCustomerForRewards && payment === "Credit" && (
            <p style={{ fontSize: "12px" }}>
              TeraRewards redemption is unavailable on credit bills.
            </p>
          )}

          {storeSettings.gstRegistration === "Registered" && (
            <div style={{ margin: "12px 0", padding: "12px", background: "#eef4ff", borderRadius: "8px" }}>
              <label>Place of Supply State</label>
              <select
                value={placeOfSupplyState}
                onChange={(e) => setPlaceOfSupplyState(e.target.value)}
              >
                <option value="">Select State</option>
                {[
                  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
                  "Chhattisgarh", "Goa", "Gujarat", "Haryana",
                  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala",
                  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
                  "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
                  "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
                  "Uttar Pradesh", "Uttarakhand", "West Bengal",
                  "Andaman and Nicobar Islands", "Chandigarh",
                  "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
                  "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
                ].map((state) => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>
          )}

          {gstEnabled && (
            <div className="pos-gst-breakdown" style={{ margin: "12px 0", padding: "12px", background: "#f0fff5", borderRadius: "8px" }}>
              <strong>GST Breakdown</strong>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px" }}>
                <span>Taxable Value</span>
                <strong>Rs. {taxableTotal.toFixed(2)}</strong>
              </div>
              {isInterState ? (
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px" }}>
                  <span>IGST</span>
                  <strong>Rs. {igstTotal.toFixed(2)}</strong>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px" }}>
                    <span>CGST</span>
                    <strong>Rs. {cgstTotal.toFixed(2)}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px" }}>
                    <span>SGST</span>
                    <strong>Rs. {sgstTotal.toFixed(2)}</strong>
                  </div>
                </>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px", borderTop: "1px solid #cde8d5", paddingTop: "8px" }}>
                <strong>Total GST</strong>
                <strong>Rs. {gstTotal.toFixed(2)}</strong>
              </div>
            </div>
          )}

          <div className="pos-grand-total">
            <span>Grand Total</span>
            <strong>Rs. {total.toFixed(2)}</strong>
          </div>
        </div>

        <label>Payment Method</label>

        <div className="pos-payment-options">
          {["Cash", "UPI", "Card", "Credit"].map((method) => (
            <button
              key={method}
              className={payment === method ? "active" : ""}
              onClick={() => setPayment(method)}
            >
              {method}
            </button>
          ))}
        </div>

        {payment === "Credit" && (
          <div className="panel" style={{ marginTop: "12px" }}>
            <label>Advance Payment (Rs. )</label>
            <input
              type="number"
              min="0"
              max={total}
              value={paidAmount}
              onChange={(e) => setPaidAmount(Math.max(0, Number(e.target.value) || 0))}
            />
            <p>Outstanding Balance: Rs. {Math.max(0, total - paidAmount).toFixed(2)}</p>
            <small>Credit billing is available only for registered customers.</small>
          </div>
        )}

        <button className="pos-complete-button" onClick={completeBill}>
          Complete Bill - Rs. {total.toFixed(2)}
        </button>
      </section>

      {receipt && (
        <div className="receipt-overlay">
          <div className="receipt-print-area">
            <div className="receipt-header">
              <h2>TeraRetail</h2>
              <p>BY TERASYNCTECH</p>
              <h3>{storeSettings.storeName || "MY RETAIL STORE"}</h3>
              {storeSettings.ownerName && <p>{storeSettings.ownerName}</p>}
              {storeSettings.address && <p>{storeSettings.address}</p>}
              {storeSettings.phone && <p>Phone: {storeSettings.phone}</p>}
              {storeSettings.email && <p>{storeSettings.email}</p>}
              {storeSettings.gstin && <p>GSTIN: {storeSettings.gstin}</p>}
              
            </div>

            <div className="receipt-details">
              <p><strong>Bill No:</strong> {receipt.billNo}</p>
              <p><strong>Date:</strong> {receipt.date}</p>
              <p><strong>Customer:</strong> {receipt.customer}</p>
              {receipt.customerMobile && <p><strong>Mobile:</strong> {receipt.customerMobile}</p>}
              <p><strong>Payment:</strong> {receipt.payment}</p>
            </div>

            <table className="receipt-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {receipt.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td>{item.qty}</td>
                    <td>Rs. {item.price.toFixed(2)}</td>
                    <td>Rs. {(item.price * item.qty).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="receipt-totals">
  <p>Subtotal: {"\u20B9"}{receipt.subtotal.toFixed(2)}</p>
  <p>Manual Discount: -{"\u20B9"}{receipt.manualDiscount.toFixed(2)}</p>
  <p>TeraRewards Discount: -{"\u20B9"}{receipt.rewardsDiscount.toFixed(2)}</p>
  {receipt.redeemedPoints > 0 && (
    <p>Rewards Points Redeemed: {receipt.redeemedPoints}</p>
  )}
  {receipt.pointsEarned > 0 && (
    <p>TeraRewards Points Earned: {receipt.pointsEarned}</p>
  )}
  {receipt.customerMobile && (
    <p>Available Rewards Balance: {receipt.rewardsBalance} points</p>
  )}
  {receipt.gstEnabled && (
    <div style={{ borderTop: "1px dashed #999", marginTop: "10px", paddingTop: "8px" }}>
      <p>Taxable Value: {"\u20B9"}{Number(receipt.taxableTotal || 0).toFixed(2)}</p>
      {Number(receipt.igstTotal || 0) > 0 ? (
        <p>IGST: {"\u20B9"}{Number(receipt.igstTotal).toFixed(2)}</p>
      ) : (
        <>
          <p>CGST: {"\u20B9"}{Number(receipt.cgstTotal || 0).toFixed(2)}</p>
          <p>SGST: {"\u20B9"}{Number(receipt.sgstTotal || 0).toFixed(2)}</p>
        </>
      )}
      <p><strong>Total GST: {"\u20B9"}{Number(receipt.gstTotal || 0).toFixed(2)}</strong></p>
    </div>
  )}
  <h3>Final Payable: {"\u20B9"}{receipt.total.toFixed(2)}</h3>
</div>

            <div className="receipt-footer">
              <p>Goods once sold are subject to store policy.</p>
              <strong>{storeSettings.receiptFooter || "Thank you! Visit again."}</strong>
              <small>Powered by TeraRetail {"\u00B7"} TeraSyncTech</small>
            </div>
          </div>

          <div className="receipt-actions">
            <button onClick={() => window.print()}>Print Receipt</button>
            <button onClick={() => setReceipt(null)}>Close Receipt</button>
          </div>
        </div>
      )}
    </div>
  );
}

function SalesHistory() {
  const storeSettings = getStoreSettings();
  const [sales] = useState<any[]>(() => {
    try {
      return readStorage<any[]>("teraretail_sales", []);
    } catch {
      return [];
    }
  });

  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);
  const [salesSearch, setSalesSearch] = useState("");

  const totalSales = sales.reduce((sum, sale) => sum + Number(sale.total || 0), 0);
  const averageBill = sales.length ? totalSales / sales.length : 0;

  const paymentTotals = ["Cash", "UPI", "Card", "Credit"].map((method) => ({
    method,
    amount: sales
      .filter((sale) => String(sale.payment || "").toLowerCase() === method.toLowerCase())
      .reduce((sum, sale) => sum + Number(sale.total || 0), 0),
    count: sales.filter((sale) => String(sale.payment || "").toLowerCase() === method.toLowerCase()).length,
  }));

  const filteredSales = sales.filter((sale) =>
    `${sale.billNo || ""} ${sale.customer || ""} ${sale.payment || ""}`
      .toLowerCase()
      .includes(salesSearch.toLowerCase())
  );

  return (
    <div className="page-content sales-reports-page">
      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Bills</span>
          <h2>{sales.length}</h2>
          <small>Completed transactions</small>
        </div>
        <div className="stat-card">
          <span>Total Sales</span>
          <h2>{"\u20B9"}{totalSales.toFixed(2)}</h2>
          <small>Recorded bill value</small>
        </div>
        <div className="stat-card">
          <span>Average Bill</span>
          <h2>{"\u20B9"}{averageBill.toFixed(2)}</h2>
          <small>Average value per transaction</small>
        </div>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h3>Sales History</h3>
          <span>{sales.length} transaction(s)</span>
        </div>

        <div className="sales-payment-grid">
          {paymentTotals.map((item) => (
            <div className="sales-payment-card" key={item.method}>
              <span>{item.method}</span>
              <strong>{"\u20B9"}{item.amount.toFixed(2)}</strong>
              <small>{item.count} bill(s)</small>
            </div>
          ))}
        </div>

        <div className="sales-search">
          <input
            type="text"
            placeholder="Search by bill number, customer or payment..."
            value={salesSearch}
            onChange={(event) => setSalesSearch(event.target.value)}
          />
        </div>
        {sales.length === 0 ? (
          <p>No completed sales recorded yet. New bills will appear here.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="receipt-table">
              <thead>
                <tr>
                  <th>Bill Number</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Payment</th>
                  <th>Total</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.map((sale) => (
                  <tr key={sale.billNo}>
                    <td>{sale.billNo}</td>
                    <td>{sale.date}</td>
                    <td>{sale.customer}</td>
                    <td>{sale.payment}</td>
                    <td>{"\u20B9"}{Number(sale.total).toFixed(2)}</td>
                    <td>
                      <button
                        className="primary-button"
                        onClick={() => setSelectedReceipt(sale)}
                      >
                        View / Reprint
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedReceipt && (
        <div className="receipt-overlay">
          <div className="receipt-print-area">
            <div className="receipt-header">
              <img
                className="receipt-logo"
                src={`${import.meta.env.BASE_URL}teraretail-logo.svg`}
                alt="TeraRetail logo"
              />
              <h2>TeraRetail</h2>
              <p>BY TERASYNCTECH</p>
              <h3>{storeSettings.storeName || "MY RETAIL STORE"}</h3>
              {storeSettings.ownerName && <p>{storeSettings.ownerName}</p>}
              {storeSettings.address && <p>{storeSettings.address}</p>}
              {storeSettings.phone && <p>Phone: {storeSettings.phone}</p>}
              {storeSettings.email && <p>{storeSettings.email}</p>}
              {storeSettings.gstin && <p>GSTIN: {storeSettings.gstin}</p>}
            </div>

            <div className="receipt-details">
              <p><strong>Bill No:</strong> {selectedReceipt.billNo}</p>
              <p><strong>Date:</strong> {selectedReceipt.date}</p>
              <p><strong>Customer:</strong> {selectedReceipt.customer}</p>
              <p><strong>Payment:</strong> {selectedReceipt.payment}</p>
            </div>

            <table className="receipt-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedReceipt.items.map((item: any) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td>{item.qty}</td>
                    <td>{"\u20B9"}{Number(item.price).toFixed(2)}</td>
                    <td>{"\u20B9"}{(item.price * item.qty).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="receipt-totals">
              <p>Subtotal: {"\u20B9"}{selectedReceipt.subtotal.toFixed(2)}</p>
              <p>Discount: {"\u20B9"}{selectedReceipt.discount.toFixed(2)}</p>
              <h3>Grand Total: {"\u20B9"}{selectedReceipt.total.toFixed(2)}</h3>
            </div>

            <div className="receipt-footer">
              <strong>{storeSettings.receiptFooter || "Thank you! Visit again."}</strong>
              <small>Powered by TeraRetail {"\u00B7"} TeraSyncTech</small>
            </div>
          </div>

          <div className="receipt-actions">
            <button onClick={() => window.print()}>Print Receipt</button>
            <button onClick={() => setSelectedReceipt(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
function ProductsPage({
  products,
  setProducts,
}: {
  products: Product[];
  setProducts: Dispatch<SetStateAction<Product[]>>;
}) {
const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("Grocery");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [hsnCode, setHsnCode] = useState("");
  const [gstRate, setGstRate] = useState("0");

  const [showImport, setShowImport] = useState(false);
  const [previewProducts, setPreviewProducts] = useState<Product[]>([]);
  const [uploadedImages, setUploadedImages] = useState<Record<string, string>>({});
  const [importMessage, setImportMessage] = useState("");

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.sku} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const resetForm = () => {
    setName("");
    setSku("");
    setPrice("");
    setStock("");
    setHsnCode("");
    setGstRate("0");
    setCategory("Grocery");
    setEditingId(null);
    setShowForm(false);
  };

  const addProduct = () => {
    if (!name.trim() || !price || !stock) {
      alert("Please fill product name, selling price and stock.");
      return;
    }

    const productSku = sku.trim() || `TR-${Date.now()}`;
    const duplicate = products.some(
      (product) =>
        product.sku.toLowerCase() === productSku.toLowerCase() &&
        product.id !== editingId
    );

    if (duplicate) {
      alert("This SKU / Barcode already exists. Please use a unique SKU.");
      return;
    }

    if (editingId !== null) {
      setProducts((current) =>
        current.map((product) =>
          product.id === editingId
            ? {
                ...product,
                name: name.trim(),
                sku: productSku,
                category,
                price: Number(price),
                stock: Number(stock),
                hsnCode: hsnCode.trim(),
                gstRate: Number(gstRate) || 0,
              }
            : product
        )
      );
    } else {
      setProducts((current) => [
        ...current,
        {
          id: Date.now(),
          name: name.trim(),
          sku: productSku,
          category,
          price: Number(price),
          stock: Number(stock),
          hsnCode: hsnCode.trim(),
          gstRate: Number(gstRate) || 0,
        },
      ]);
    }

    resetForm();
  };

  const editProduct = (id: number) => {
    const product = products.find((item) => item.id === id);
    if (!product) return;

    setName(product.name);
    setSku(product.sku);
    setCategory(product.category);
    setPrice(String(product.price));
    setStock(String(product.stock));
    setHsnCode(product.hsnCode || "");
    setGstRate(String(product.gstRate ?? 0));
    setEditingId(product.id);
    setShowForm(true);
  };

  const deleteProduct = (id: number) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      setProducts((current) => current.filter((product) => product.id !== id));
    }
  };

  const readImageAsDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
      reader.readAsDataURL(file);
    });

  const handleImageUpload = async (files: FileList | null) => {
    if (!files?.length) return;

    const nextImages: Record<string, string> = {};
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      const imageSku = file.name.replace(/\.[^/.]+$/, "").trim().toLowerCase();
      if (imageSku) {
        nextImages[imageSku] = await readImageAsDataUrl(file);
      }
    }

    setUploadedImages((current) => ({ ...current, ...nextImages }));
    setImportMessage(`${Object.keys(nextImages).length} image(s) selected. Image filenames must match the SKU.`);
  };

  const handleSpreadsheetUpload = async (file?: File) => {
    if (!file) return;

    try {
      const XLSX = await import("xlsx");
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];

      if (!firstSheet) {
        setImportMessage("The spreadsheet does not contain a worksheet.");
        return;
      }

      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, {
        defval: "",
      });

      const imported: Product[] = rows
        .map((row, index) => {
          const normalized: Record<string, unknown> = {};
          Object.entries(row).forEach(([key, value]) => {
            normalized[key.trim().toLowerCase()] = value;
          });

          const productName = String(
            normalized.name ?? normalized["product name"] ?? ""
          ).trim();
          const productSku = String(
            normalized.sku ?? normalized["sku / barcode"] ?? normalized.barcode ?? ""
          ).trim();
          const productCategory = String(normalized.category || "Grocery").trim();
          const productPrice = Number(
            normalized.price ?? normalized["selling price"] ?? 0
          );
          const productStock = Number(
            normalized.stock ?? normalized.quantity ?? normalized["opening stock"] ?? 0
          );

          return {
            id: Date.now() + index,
            name: productName,
            sku: productSku,
            category: productCategory,
            price: productPrice,
            stock: productStock,
            image: uploadedImages[productSku.toLowerCase()],
          };
        })
        .filter((product) => product.name);

      setPreviewProducts(imported);
      setImportMessage(
        imported.length
          ? `${imported.length} product row(s) loaded. Review them before importing.`
          : "No products found. Check that your sheet has a name or Product Name column."
      );
    } catch (error) {
      console.error(error);
      setImportMessage("Could not read this file. Please use a valid .xlsx, .xls or .csv file.");
    }
  };

  const confirmImport = () => {
    const existingSkus = new Set(
      products.map((product) => product.sku.trim().toLowerCase()).filter(Boolean)
    );

    const imageUpdates = new Map<string, string>();
    const processedSkus = new Set<string>();
    let unmatched = 0;
    let missingImages = 0;

    previewProducts.forEach((product) => {
      const key = product.sku.trim().toLowerCase();

      if (!key || processedSkus.has(key)) return;
      processedSkus.add(key);

      if (!existingSkus.has(key)) {
        unmatched += 1;
        return;
      }

      const image = uploadedImages[key];

      if (image) {
        imageUpdates.set(key, image);
      } else {
        missingImages += 1;
      }
    });

    setProducts((current) =>
      current.map((product) => {
        const key = product.sku.trim().toLowerCase();
        const image = imageUpdates.get(key);

        return image ? { ...product, image } : product;
      })
    );

    const updated = imageUpdates.size;

    const message =
      `Updated ${updated} product photo(s). ` +
      `${missingImages} matching product(s) had no photo. ` +
      `${unmatched} spreadsheet SKU(s) did not match existing products.`;

    setImportMessage(message);
    alert(message);

    setPreviewProducts([]);
    setUploadedImages({});
  };

  const openImport = () => {
    setPreviewProducts([]);
    setUploadedImages({});
    setImportMessage("");
    setShowImport(true);
  };

  return (
    <div className="products-page">
      <div className="products-heading">
        <div>
          <h2>Product Management</h2>
          <p>Manage your store products, prices and stock.</p>
        </div>
        <div className="product-actions">
  <button
    className="bulk-import-button"
    onClick={openImport}
    type="button"
  >
  Excel / CSV Upload
</button>

  <button
    onClick={() => (showForm ? resetForm() : setShowForm(true))}
    type="button"
  >
    + Add New Product
  </button>
</div>
</div>

        
      <div className="products-summary">
        <div>
          <span>Total Products</span>
          <strong>{products.length}</strong>
        </div>
        <div>
          <span>Total Stock Units</span>
          <strong>{products.reduce((sum, product) => sum + product.stock, 0)}</strong>
        </div>
        <div>
          <span>Low Stock Products</span>
          <strong>{products.filter((product) => product.stock <= 5).length}</strong>
        </div>
      </div>

      {showForm && (
        <div className="product-form">
          <h3>{editingId !== null ? "Edit Product" : "Add New Product"}</h3>
          <input
            placeholder="Product Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            placeholder="SKU / Barcode"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>Grocery</option>
            <option>Dairy</option>
            <option>Snacks</option>
            <option>Beverages</option>
            <option>Personal Care</option>
          </select>
          <input
            type="number"
            min="0"
            placeholder="Selling Price (Rs. )"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <input
            type="number"
            min="0"
            placeholder="Opening Stock"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
          />
          <input
            type="text"
            placeholder="HSN Code (Optional)"
            value={hsnCode}
            onChange={(e) => setHsnCode(e.target.value)}
          />
          <input
            type="number"
            min="0"
            max="100"
            step="0.01"
            placeholder="GST Rate (%)"
            value={gstRate}
            onChange={(e) => setGstRate(e.target.value)}
          />
          <button onClick={addProduct}>Save Product</button>
          <button onClick={resetForm}>Cancel</button>
        </div>
      )}

      <div className="products-toolbar">
        <input
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span>{filteredProducts.length} products found</span>
      </div>

      <div className="products-table-wrap">
        <table className="products-table">
          <thead>
            <tr>
              <th>PRODUCT</th>
              <th>SKU / BARCODE</th>
              <th>CATEGORY</th>
                            <th>HSN CODE</th>
              <th>GST RATE</th>
              <th>SELLING PRICE</th>
              <th>STOCK</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => (
              <tr key={product.id}>
                <td>
                  <div className="product-table-name">
                    {product.image ? (
                      <img src={product.image} alt="" />
                    ) : (
                      <span className="product-image-placeholder">BOX</span>
                    )}
                    <strong>{product.name}</strong>
                  </div>
                </td>
                <td>{product.sku || "-"}</td>
                <td>{product.category}</td>
                                <td>{product.hsnCode || "-"}</td>
                <td>{Number(product.gstRate ?? 0)}%</td>
                <td>Rs. {product.price.toFixed(2)}</td>
                <td>{product.stock}</td>
                <td>{product.stock <= 5 ? "Low Stock" : "In Stock"}</td>
                <td className="product-actions">
                  <button className="edit-button" onClick={() => editProduct(product.id)}>
                    Edit
                  </button>
                  <button onClick={() => deleteProduct(product.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={9}>No products found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showImport && (
        <div className="import-overlay">
          <div className="import-modal">
            <div className="import-modal-heading">
              <div>
                <h2>Bulk Product Upload</h2>
                <p>Upload a spreadsheet and product photos in batches.</p>
              </div>
              <button className="import-close" onClick={() => setShowImport(false)}>
                ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â
              </button>
            </div>

            <div className="import-upload-grid">
              <label className="import-upload-box">
                <span>ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â°ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¸ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â </span>
                <strong>Upload Excel / CSV</strong>
                <small>Choose .xlsx, .xls or .csv file</small>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => handleSpreadsheetUpload(e.target.files?.[0])}
                />
              </label>

              <label className="import-upload-box">
                <span>ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â°ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¸ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¼ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¯ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¸ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â</span>
                <strong>Upload Multiple Images</strong>
                <small>Choose multiple JPG, PNG or WEBP photos</small>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleImageUpload(e.target.files)}
                />
              </label>
            </div>

            <div className="import-instructions">
              <strong>Spreadsheet columns</strong>
              <p>name | sku | category | price | stock</p>
              <small>Example: Amul Milk | TR-0001 | Dairy | 30 | 45</small>
              <p>Image filenames must match the SKU, for example TR-0001.jpg.</p>
              <p>Upload the images and spreadsheet in either order, then review the preview.</p>
            </div>

            {importMessage && <div className="import-message">{importMessage}</div>}

            <div className="import-preview-heading">
              <h3>Import Preview</h3>
              <span>{previewProducts.length} product(s)</span>
            </div>

            <div className="import-preview-table">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Image</th>
                  </tr>
                </thead>
                <tbody>
                  {previewProducts.map((product) => (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>{product.sku || "Missing SKU"}</td>
                      <td>{product.category}</td>
                      <td>Rs. {product.price}</td>
                      <td>{product.stock}</td>
                      <td>
                        {uploadedImages[product.sku.toLowerCase()] || product.image
                          ? "✓ Matched"
                          : "-"}
                      </td>
                    </tr>
                  ))}
                  {previewProducts.length === 0 && (
                    <tr>
                      <td colSpan={6}>Upload a spreadsheet to preview products.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="import-modal-actions">
              <button className="import-cancel" onClick={() => setShowImport(false)}>
                Cancel
              </button>
              <button
                className="import-confirm"
                disabled={previewProducts.length === 0}
                onClick={confirmImport}
              >
                Import Products
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Dashboard({ onNavigate, products }: {
  onNavigate: (page: string) => void;
  products: Product[];
}) {
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const lowStock = products.filter((p) => p.stock <= 10);
  const inventoryValue = products.reduce(
    (sum, p) => sum + p.price * p.stock, 0
  );
  const categoryCount = new Set(products.map((p) => p.category)).size;

  const money = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(inventoryValue);

  return (
    <div className="tr-dashboard">
      <div className="tr-dashboard-heading">
        <div>
          <span className="tr-eyebrow">STORE OVERVIEW</span>
          <h2>Dashboard</h2>
          <p>Welcome back! Here is your store's current performance.</p>
        </div>
        <button
          className="tr-primary-button"
          onClick={() => onNavigate("POS Billing")}
        >
          + New Sale
        </button>
      </div>

      <section className="tr-stats-grid">
        <div className="tr-stat-card">
          <span className="tr-stat-icon blue"><Package size={21} /></span>
          <p>Total Products</p>
          <h3>{products.length}</h3>
          <small>Products in catalogue</small>
        </div>

        <div className="tr-stat-card">
          <span className="tr-stat-icon green"><Warehouse size={21} /></span>
          <p>Available Stock</p>
          <h3>{totalStock.toLocaleString("en-IN")}</h3>
          <small>Total stock units</small>
        </div>

        <div className="tr-stat-card">
          <span className="tr-stat-icon orange"><ShoppingBag size={21} /></span>
          <p>Low Stock Items</p>
          <h3>{lowStock.length}</h3>
          <small>Products needing attention</small>
        </div>

        <div className="tr-stat-card">
          <span className="tr-stat-icon purple"><IndianRupee size={21} /></span>
          <p>Inventory Value</p>
          <h3>{money}</h3>
          <small>Based on selling prices</small>
        </div>
      </section>

      <section className="tr-section">
        <div className="tr-section-heading">
          <div>
            <h3>Product Collection</h3>
            <p>Your store's featured products</p>
          </div>
          <button onClick={() => onNavigate("Products")}>
           View all products →
           
          </button>
        </div>

        <div className="tr-product-grid">
          {products.slice(0, 6).map((product) => (
            <article className="tr-product-card" key={product.id}>
              <div className="tr-product-photo">
                {product.image ? (
                  <img src={product.image} alt="" />
                ) : (
                  <Package size={42} strokeWidth={1.3} />
                )}
              </div>
              <div className="tr-product-details">
                <small>{product.category}</small>
                <h4>{product.name}</h4>
                <div className="tr-product-bottom">
                  <strong>Rs. {product.price.toFixed(2)}</strong>
                  <span>{product.stock} units</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="tr-bottom-grid">
        <div className="tr-panel">
          <h3>Quick Actions</h3>
          <p>Frequently used store operations</p>

          <button className="tr-action-row" onClick={() => onNavigate("POS Billing")}>
            <ShoppingCart size={21} />
            <span><strong>New Billing</strong><small>Create a customer invoice</small></span>
            <b>&gt;</b>
          </button>

          <button className="tr-action-row" onClick={() => onNavigate("Products")}>
            <Package size={21} />
            <span><strong>Manage Products</strong><small>Add and update products</small></span>
            <b>&gt;</b>
          </button>

          <button className="tr-action-row" onClick={() => onNavigate("Inventory")}>
            <Warehouse size={21} />
            <span><strong>Manage Inventory</strong><small>Stock in and stock out</small></span>
            <b>&gt;</b>
          </button>
        </div>

        <div className="tr-panel">
          <h3>Inventory Attention</h3>
          <p>Products with 10 or fewer units</p>

          {lowStock.length === 0 ? (
            <div className="tr-empty-state">All products have sufficient stock.</div>
          ) : (
            lowStock.slice(0, 5).map((product) => (
              <div className="tr-low-stock-row" key={product.id}>
                <span>{product.name}</span>
                <strong>{product.stock} left</strong>
              </div>
            ))
          )}

          <div className="tr-category-summary">
            <span>Product categories</span>
            <strong>{categoryCount}</strong>
          </div>
        </div>
      </section>

      <div className="tr-dashboard-footer">
        TeraRetail by TeraSyncTech ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· Inventory overview
      </div>
    </div>
  );
}

function InventoryPage({
  products,
  setProducts,
}: {
  products: Product[];
  setProducts: (products: Product[]) => void;
}) {
  const [selectedProductId, setSelectedProductId] = useState("");
  const [movementType, setMovementType] = useState<"Stock In" | "Stock Out">("Stock In");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("Purchase");
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState<
    { product: string; type: string; quantity: number; reason: string; date: string }[]
  >([]);

  const selectedProduct = products.find(
    (product) => product.id === Number(selectedProductId)
  );

  const lowStockProducts = products.filter((product) => product.stock <= 10);
  const totalUnits = products.reduce((sum, product) => sum + product.stock, 0);

  const updateStock = () => {
    const amount = Number(quantity);

    if (!selectedProduct) {
      alert("Please select a product.");
      return;
    }

    if (!Number.isInteger(amount) || amount <= 0) {
      alert("Enter a valid whole-number quantity.");
      return;
    }

    if (movementType === "Stock Out" && selectedProduct.stock < amount) {
      alert("Not enough stock available.");
      return;
    }

    const updatedProducts = products.map((product) =>
      product.id === selectedProduct.id
        ? {
            ...product,
            stock:
              movementType === "Stock In"
                ? product.stock + amount
                : product.stock - amount,
          }
        : product
    );

    setProducts(updatedProducts);

    setHistory((current) => [
      {
        product: selectedProduct.name,
        type: movementType,
        quantity: amount,
        reason,
        date: new Date().toLocaleString(),
      },
      ...current,
    ]);

    setMessage(
      `${movementType} recorded: ${amount} units of ${selectedProduct.name}.`
    );

    setQuantity("");
  };

  return (
    <div className="inventory-page">
      <div className="products-heading">
        <div>
          <h2>Inventory Management</h2>
          <p>Manage stock, purchases and stock adjustments.</p>
        </div>
      </div>

      <div className="products-summary">
        <div className="summary-card">
          <span>Total Products</span>
          <strong>{products.length}</strong>
        </div>
        <div className="summary-card">
          <span>Total Stock Units</span>
          <strong>{totalUnits}</strong>
        </div>
        <div className="summary-card">
          <span>Low Stock Products</span>
          <strong>{lowStockProducts.length}</strong>
        </div>
      </div>

      <div className="panel">
        <h3>Record Stock Movement</h3>

        <label>Movement Type</label>
        <div className="pos-payment-options">
          <button
            type="button"
            className={movementType === "Stock In" ? "active" : ""}
            onClick={() => {
              setMovementType("Stock In");
              setReason("Purchase");
              setMessage("");
            }}
          >
            Stock In
          </button>
          <button
            type="button"
            className={movementType === "Stock Out" ? "active" : ""}
            onClick={() => {
              setMovementType("Stock Out");
              setReason("Damaged");
              setMessage("");
            }}
          >
            Stock Out
          </button>
        </div>

        <label>Product</label>
        <select
          value={selectedProductId}
          onChange={(e) => setSelectedProductId(e.target.value)}
        >
          <option value="">Select a product</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} ({product.sku}) - Stock: {product.stock}
            </option>
          ))}
        </select>

        <label>Quantity</label>
        <input
          type="number"
          min="1"
          step="1"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="Enter quantity"
        />

        <label>Reason</label>
        <select value={reason} onChange={(e) => setReason(e.target.value)}>
          {movementType === "Stock In" ? (
            <>
              <option>Purchase</option>
              <option>Customer Return</option>
              <option>Opening Stock</option>
              <option>Other</option>
            </>
          ) : (
            <>
              <option>Damaged</option>
              <option>Expired</option>
              <option>Internal Use</option>
              <option>Other</option>
            </>
          )}
        </select>

        {selectedProduct && (
          <p>Current available stock: <strong>{selectedProduct.stock}</strong></p>
        )}

        <button
          className="primary-button"
          type="button"
          onClick={updateStock}
        >
          Save Stock Movement
        </button>

        {message && <p className="import-message">{message}</p>}
      </div>

      <div className="panel">
        <h3>Low Stock Alerts (10 units or less)</h3>

        {lowStockProducts.length === 0 ? (
          <p>No low-stock products.</p>
        ) : (
          <table className="import-preview-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Available Stock</th>
              </tr>
            </thead>
            <tbody>
              {lowStockProducts.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.sku}</td>
                  <td>{product.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="panel">
        <h3>Stock Movement History</h3>

        {history.length === 0 ? (
          <p>No stock movements recorded yet.</p>
        ) : (
          <table className="import-preview-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Product</th>
                <th>Type</th>
                <th>Quantity</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item, index) => (
                <tr key={index}>
                  <td>{item.date}</td>
                  <td>{item.product}</td>
                  <td>{item.type}</td>
                  <td>{item.quantity}</td>
                  <td>{item.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function StoreSettingsPage() {
  const [settings, setSettings] = useState(() => {
    try {
      return readStorage<any>("teraretail_store_settings", {});
    } catch {
      return {};
    }
  });

  const update = (field: string, value: string) => {
    setSettings((previous: any) => {
      const updated = { ...previous, [field]: value };
      writeStorage("teraretail_store_settings", updated);
      return updated;
    });
  };

  return (
    <div className="store-settings">
      <div className="panel">
        <div className="settings-heading">
          <div>
            <h2>Store Profile</h2>
            <p>Configure your shop information and customer receipts.</p>
          </div>
          <span className="settings-saved">Auto-save enabled</span>
        </div>

        <div className="settings-grid">
          <label>
            Store / Business Name
            <input value={settings.storeName ?? "My Retail Store"}
              onChange={(e) => update("storeName", e.target.value)}
              placeholder="Enter store name" />
          </label>

          <label>
            Owner Name
            <input value={settings.ownerName || ""}
              onChange={(e) => update("ownerName", e.target.value)}
              placeholder="Enter owner name" />
          </label>

          <label>
            Mobile Number
            <input value={settings.phone || ""}
              onChange={(e) => update("phone", e.target.value)}
              placeholder="Enter mobile number" />
          </label>

          <label>
            Email Address
            <input type="email" value={settings.email || ""}
              onChange={(e) => update("email", e.target.value)}
              placeholder="Enter email address" />
          </label>

          <label className="settings-full">
            Store Address
            <textarea value={settings.address || ""}
              onChange={(e) => update("address", e.target.value)}
              placeholder="Enter complete shop address" rows={3} />
          </label>

          <label>
            GST Registration Status
            <select
              value={settings.gstRegistration || (settings.gstin ? "Registered" : "Not Registered")}
              onChange={(e) => update("gstRegistration", e.target.value)}
            >
              <option value="Not Registered">Not Registered</option>
              <option value="Registered">Registered</option>
            </select>
          </label>

          <label>
            GSTIN
            <input value={settings.gstin || ""}
              onChange={(e) => update("gstin", e.target.value.toUpperCase())}
              placeholder="Enter GSTIN if registered" />
          </label>

          <label>
            Business State
            <select
              value={settings.businessState || ""}
              onChange={(e) => update("businessState", e.target.value)}
            >
              <option value="">Select Business State</option>
<option value="Andhra Pradesh">Andhra Pradesh</option>
<option value="Arunachal Pradesh">Arunachal Pradesh</option>
<option value="Assam">Assam</option>
<option value="Bihar">Bihar</option>
<option value="Chhattisgarh">Chhattisgarh</option>
<option value="Goa">Goa</option>
<option value="Gujarat">Gujarat</option>
<option value="Haryana">Haryana</option>
<option value="Himachal Pradesh">Himachal Pradesh</option>
<option value="Jharkhand">Jharkhand</option>
<option value="Karnataka">Karnataka</option>
<option value="Kerala">Kerala</option>
<option value="Madhya Pradesh">Madhya Pradesh</option>
<option value="Maharashtra">Maharashtra</option>
<option value="Manipur">Manipur</option>
<option value="Meghalaya">Meghalaya</option>
<option value="Mizoram">Mizoram</option>
<option value="Nagaland">Nagaland</option>
<option value="Odisha">Odisha</option>
<option value="Punjab">Punjab</option>
<option value="Rajasthan">Rajasthan</option>
<option value="Sikkim">Sikkim</option>
<option value="Tamil Nadu">Tamil Nadu</option>
<option value="Telangana">Telangana</option>
<option value="Tripura">Tripura</option>
<option value="Uttar Pradesh">Uttar Pradesh</option>
<option value="Uttarakhand">Uttarakhand</option>
<option value="West Bengal">West Bengal</option>
<option value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</option>
<option value="Chandigarh">Chandigarh</option>
<option value="Dadra and Nagar Haveli and Daman and Diu">Dadra and Nagar Haveli and Daman and Diu</option>
<option value="Delhi">Delhi</option>
<option value="Jammu and Kashmir">Jammu and Kashmir</option>
<option value="Ladakh">Ladakh</option>
<option value="Lakshadweep">Lakshadweep</option>
<option value="Puducherry">Puducherry</option>
            </select>
          </label>

          <label>
            Receipt Printer Width
            <select value={settings.printerWidth || "80"}
              onChange={(e) => update("printerWidth", e.target.value)}>
              <option value="58">58 mm Thermal Printer</option>
              <option value="80">80 mm Thermal Printer</option>
              <option value="A4">A4 Paper</option>
            </select>
          </label>

          <label>
            Product Pricing Mode
            <select
              value={settings.gstPricingMode || "Inclusive"}
              onChange={(e) => update("gstPricingMode", e.target.value)}
            >
              <option value="Inclusive">GST Inclusive</option>
              <option value="Exclusive">GST Exclusive</option>
            </select>
          </label>

          <label className="settings-full">
            Receipt Footer Message
            <textarea value={settings.receiptFooter ?? "Thank you! Visit again."}
              onChange={(e) => update("receiptFooter", e.target.value)}
              placeholder="Enter receipt footer message" rows={2} />
          </label>
        </div>
      </div>

      <div className="panel settings-note">
        <h3>Business Information</h3>
        <p>Your store details are saved automatically in this browser.</p>
        <p>GSTIN is optional. Enter it only if your business is registered.</p>
        <p>Cloud backup and multi-device synchronization will be added later.</p>
      </div>
    </div>
  );
}

function PurchasePage({
  products,
  setProducts,
}: {
  products: Product[];
  setProducts: Dispatch<SetStateAction<Product[]>>;
}) {
  type Supplier = {
    id: number;
    name: string;
    mobile: string;
    gstin: string;
  };

  type PurchaseItem = {
    productId: number;
    name: string;
    sku: string;
    quantity: number;
    costPrice: number;
  };

  type Purchase = {
    id: number;
    invoiceNo: string;
    supplierName: string;
    date: string;
    items: PurchaseItem[];
    total: number;
    paidAmount: number;
    paymentMethod: string;
    balanceDue: number;
  };

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    try {
      return readStorage<Supplier[]>("teraretail_suppliers", []);
    } catch {
      return [];
    }
  });

  const [purchases, setPurchases] = useState<Purchase[]>(() => {
    try {
      return readStorage<Purchase[]>("teraretail_purchases", []);
    } catch {
      return [];
    }
  });

  const [supplierName, setSupplierName] = useState("");
  const [supplierMobile, setSupplierMobile] = useState("");
  const [supplierGstin, setSupplierGstin] = useState("");
  const [showSupplierForm, setShowSupplierForm] = useState(false);

  const [selectedSupplier, setSelectedSupplier] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [costPrice, setCostPrice] = useState("");
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [paidAmount, setPaidAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [invoiceNo, setInvoiceNo] = useState("");

  useEffect(() => {
    writeStorage("teraretail_suppliers", suppliers);
  }, [suppliers]);

  useEffect(() => {
    writeStorage("teraretail_purchases", purchases);
  }, [purchases]);

  const total = items.reduce(
    (sum, item) => sum + item.quantity * item.costPrice,
    0
  );

  const addSupplier = () => {
    if (!supplierName.trim()) {
      alert("Please enter the supplier name.");
      return;
    }

    const supplier: Supplier = {
      id: Date.now(),
      name: supplierName.trim(),
      mobile: supplierMobile.trim(),
      gstin: supplierGstin.trim(),
    };

    setSuppliers((current) => [...current, supplier]);
    setSelectedSupplier(String(supplier.id));
    setSupplierName("");
    setSupplierMobile("");
    setSupplierGstin("");
    setShowSupplierForm(false);
  };

  const addPurchaseItem = () => {
    const product = products.find(
      (item) => item.id === Number(selectedProduct)
    );
    const qty = Number(quantity);
    const price = Number(costPrice);

    if (!product) {
      alert("Please select a product.");
      return;
    }

    if (!Number.isInteger(qty) || qty <= 0 || !Number.isFinite(price) || price < 0) {
      alert("Enter a valid quantity and purchase cost.");
      return;
    }

    setItems((current) => {
      const existing = current.find((item) => item.productId === product.id);

      if (existing) {
        return current.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + qty, costPrice: price }
            : item
        );
      }

      return [
        ...current,
        {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          quantity: qty,
          costPrice: price,
        },
      ];
    });

    setSelectedProduct("");
    setQuantity("1");
    setCostPrice("");
  };

  const receivePurchase = () => {
    const supplier = suppliers.find(
      (item) => item.id === Number(selectedSupplier)
    );

    if (!supplier) {
      alert("Please select a supplier.");
      return;
    }

    if (items.length === 0) {
      alert("Please add at least one product.");
      return;
    }

    const paid = Number(paidAmount || 0);

    if (!Number.isFinite(paid) || paid < 0 || paid > total) {
      alert("Payment must be between zero and the purchase total.");
      return;
    }

    const record: Purchase = {
      id: Date.now(),
      invoiceNo: invoiceNo.trim() || `PUR-${Date.now()}`,
      supplierName: supplier.name,
      date: new Date().toLocaleDateString(),
      items: [...items],
      total,
      paidAmount: paid,
      paymentMethod,
      balanceDue: total - paid,
    };

    setProducts((current) =>
      current.map((product) => {
        const purchasedItem = items.find(
          (item) => item.productId === product.id
        );

        return purchasedItem
          ? { ...product, stock: product.stock + purchasedItem.quantity }
          : product;
      })
    );

    setPurchases((current) => [record, ...current]);
    setItems([]);
    setInvoiceNo("");
    setPaidAmount("");
    alert("Purchase received successfully. Product stock has been updated.");
  };

  const outstanding = (name: string) =>
    purchases
      .filter((purchase) => purchase.supplierName === name)
      .reduce((sum, purchase) => sum + purchase.balanceDue, 0);

  return (
    <div className="page-section">
      <div className="page-header">
        <div>
          <h2>Purchase Management</h2>
          <p>Record supplier invoices and update inventory.</p>
        </div>
        <button onClick={() => setShowSupplierForm(!showSupplierForm)}>
          {showSupplierForm ? "Close Supplier Form" : "+ Add Supplier"}
        </button>
      </div>

      {showSupplierForm && (
        <div className="panel">
          <h3>New Supplier</h3>
          <input
            placeholder="Supplier name"
            value={supplierName}
            onChange={(e) => setSupplierName(e.target.value)}
          />
          <input
            placeholder="Mobile number"
            value={supplierMobile}
            onChange={(e) => setSupplierMobile(e.target.value)}
          />
          <input
            placeholder="GSTIN (optional)"
            value={supplierGstin}
            onChange={(e) => setSupplierGstin(e.target.value)}
          />
          <button onClick={addSupplier}>Save Supplier</button>
        </div>
      )}

      <div className="panel">
        <h3>New Purchase Invoice</h3>

        <label>Supplier</label>
        <select
          value={selectedSupplier}
          onChange={(e) => setSelectedSupplier(e.target.value)}
        >
          <option value="">Select supplier</option>
          {suppliers.map((supplier) => (
            <option key={supplier.id} value={supplier.id}>
              {supplier.name} - Outstanding: Rs. {outstanding(supplier.name).toFixed(2)}
            </option>
          ))}
        </select>

        <label>Supplier Invoice Number (optional)</label>
        <input
          placeholder="Enter supplier invoice number"
          value={invoiceNo}
          onChange={(e) => setInvoiceNo(e.target.value)}
        />

        <h3>Add Products</h3>
        <label>Product</label>
        <select
          value={selectedProduct}
          onChange={(e) => setSelectedProduct(e.target.value)}
        >
          <option value="">Select product</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} ({product.sku})
            </option>
          ))}
        </select>

        <label>Quantity</label>
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />

        <label>Purchase Cost per Unit (Rs. )</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={costPrice}
          onChange={(e) => setCostPrice(e.target.value)}
          placeholder="Enter purchase cost"
        />

        <button onClick={addPurchaseItem}>Add Product to Invoice</button>

        {items.length > 0 && (
          <div>
            <h3>Invoice Items</h3>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Cost</th>
                  <th>Amount</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.productId}>
                    <td>{item.name}</td>
                    <td>{item.quantity}</td>
                    <td>Rs. {item.costPrice.toFixed(2)}</td>
                    <td>Rs. {(item.quantity * item.costPrice).toFixed(2)}</td>
                    <td>
                      <button
                        onClick={() =>
                          setItems((current) =>
                            current.filter((row) => row.productId !== item.productId)
                          )
                        }
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <h3>Purchase Total: Rs. {total.toFixed(2)}</h3>

        <label>Amount Paid (Rs. )</label>
        <input
          type="number"
          min="0"
          max={total}
          step="0.01"
          value={paidAmount}
          onChange={(e) => setPaidAmount(e.target.value)}
          placeholder="Enter amount paid"
        />

        <label>Payment Method</label>
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
        >
          <option>Cash</option>
          <option>UPI</option>
          <option>Bank Transfer</option>
          <option>Credit</option>
        </select>

        <p>Supplier Balance Due: Rs. {Math.max(0, total - Number(paidAmount || 0)).toFixed(2)}</p>

        <button onClick={receivePurchase} disabled={items.length === 0}>
          Receive Purchase & Update Stock
        </button>
      </div>

      <div className="panel">
        <h3>Purchase History</h3>
        {purchases.length === 0 ? (
          <p>No purchase invoices recorded yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Supplier</th>
                <th>Date</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Balance</th>
              </tr>
            </thead>
            <tbody>
              {purchases.map((purchase) => (
                <tr key={purchase.id}>
                  <td>{purchase.invoiceNo}</td>
                  <td>{purchase.supplierName}</td>
                  <td>{purchase.date}</td>
                  <td>Rs. {purchase.total.toFixed(2)}</td>
                  <td>Rs. {purchase.paidAmount.toFixed(2)}</td>
                  <td>Rs. {purchase.balanceDue.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
function SuppliersPage() {
  type Supplier = {
    id: number;
    name: string;
    mobile: string;
    email?: string;
    address?: string;
    gstin: string;
  };

  type Purchase = {
    id: number;
    invoiceNo: string;
    supplierName: string;
    date: string;
    total: number;
    paidAmount: number;
    balanceDue: number;
  };

  type Payment = {
    id: number;
    supplierName: string;
    amount: number;
    method: string;
    date: string;
    reference: string;
  };

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    try {
      return readStorage<Supplier[]>("teraretail_suppliers", []);
    } catch {
      return [];
    }
  });

  const [purchases, setPurchases] = useState<Purchase[]>(() => {
    try {
      return readStorage<Purchase[]>("teraretail_purchases", []);
    } catch {
      return [];
    }
  });

  const [payments, setPayments] = useState<Payment[]>(() => {
    try {
      return readStorage<Payment[]>("teraretail_supplier_payments", []);
    } catch {
      return [];
    }
  });

  const emptyForm = {
    name: "",
    mobile: "",
    email: "",
    address: "",
    gstin: "",
  };

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [paymentReference, setPaymentReference] = useState("");

  useEffect(() => {
    writeStorage("teraretail_suppliers", suppliers);
  }, [suppliers]);

  useEffect(() => {
    writeStorage("teraretail_purchases", purchases);
  }, [purchases]);

  useEffect(() => {
    writeStorage("teraretail_supplier_payments", payments);
  }, [payments]);

  const supplierPurchases = (name: string) =>
    purchases.filter((purchase) => purchase.supplierName === name);

  const supplierTotal = (name: string) =>
    supplierPurchases(name).reduce((sum, purchase) => sum + Number(purchase.total || 0), 0);

  const supplierOutstanding = (name: string) =>
    supplierPurchases(name).reduce((sum, purchase) => sum + Number(purchase.balanceDue || 0), 0);

  const startAdd = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const startEdit = (supplier: Supplier) => {
    setForm({
      name: supplier.name,
      mobile: supplier.mobile,
      email: supplier.email || "",
      address: supplier.address || "",
      gstin: supplier.gstin || "",
    });
    setEditingId(supplier.id);
    setShowForm(true);
  };

  const saveSupplier = () => {
    if (!form.name.trim()) {
      alert("Please enter the supplier name.");
      return;
    }

    if (
      suppliers.some(
        (supplier) =>
          supplier.name.toLowerCase() === form.name.trim().toLowerCase() &&
          supplier.id !== editingId
      )
    ) {
      alert("A supplier with this name already exists.");
      return;
    }

    if (editingId !== null) {
      const oldSupplier = suppliers.find((item) => item.id === editingId);

      if (
        oldSupplier &&
        oldSupplier.name !== form.name.trim() &&
        purchases.some((purchase) => purchase.supplierName === oldSupplier.name)
      ) {
        alert("This supplier has purchase history. Keep the existing name to preserve invoice links.");
        return;
      }

      setSuppliers((current) =>
        current.map((supplier) =>
          supplier.id === editingId
            ? { ...supplier, ...form, name: form.name.trim() }
            : supplier
        )
      );
    } else {
      setSuppliers((current) => [
        ...current,
        {
          id: Date.now(),
          ...form,
          name: form.name.trim(),
        },
      ]);
    }

    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const deleteSupplier = (supplier: Supplier) => {
    if (purchases.some((purchase) => purchase.supplierName === supplier.name)) {
      alert("This supplier has purchase history and cannot be deleted.");
      return;
    }

    if (window.confirm("Delete supplier " + supplier.name + "?")) {
      setSuppliers((current) =>
        current.filter((item) => item.id !== supplier.id)
      );
    }
  };

  const recordPayment = () => {
    const supplier = suppliers.find(
      (item) => item.id === Number(selectedSupplier)
    );
    const amount = Number(paymentAmount);

    if (!supplier) {
      alert("Please select a supplier.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Enter a valid payment amount.");
      return;
    }

    const outstanding = supplierOutstanding(supplier.name);

    if (outstanding <= 0) {
      alert("This supplier has no outstanding balance.");
      return;
    }

    if (amount > outstanding) {
      alert("Payment cannot exceed the outstanding balance of Rs. " + outstanding.toFixed(2));
      return;
    }

    let remaining = amount;

    const updatedPurchases = [...purchases].reverse().map((purchase) => {
      if (purchase.supplierName !== supplier.name || remaining <= 0) {
        return purchase;
      }

      const due = Number(purchase.balanceDue || 0);
      const applied = Math.min(due, remaining);

      remaining -= applied;

      return {
        ...purchase,
        paidAmount: Number(purchase.paidAmount || 0) + applied,
        balanceDue: Math.max(0, due - applied),
      };
    }).reverse();

    setPurchases(updatedPurchases);

    setPayments((current) => [
      {
        id: Date.now(),
        supplierName: supplier.name,
        amount,
        method: paymentMethod,
        date: new Date().toLocaleString(),
        reference: paymentReference.trim(),
      },
      ...current,
    ]);

    setPaymentAmount("");
    setPaymentReference("");
    alert("Supplier payment recorded and purchase balances updated.");
  };

  const totalOutstanding = suppliers.reduce(
    (sum, supplier) => sum + supplierOutstanding(supplier.name),
    0
  );

  const totalPurchases = suppliers.reduce(
    (sum, supplier) => sum + supplierTotal(supplier.name),
    0
  );

  return (
    <div className="page-section">
      <div className="page-header">
        <div>
          <h2>Supplier Management</h2>
          <p>Manage suppliers, purchase accounts and payments.</p>
        </div>
        <button onClick={startAdd}>+ Add Supplier</button>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Suppliers</h3>
          <h2>{suppliers.length}</h2>
        </div>
        <div className="stat-card">
          <h3>Total Purchases</h3>
          <h2>Rs. {totalPurchases.toFixed(2)}</h2>
        </div>
        <div className="stat-card">
          <h3>Total Outstanding</h3>
          <h2>Rs. {totalOutstanding.toFixed(2)}</h2>
        </div>
      </div>

      {showForm && (
        <div className="panel">
          <h3>{editingId === null ? "Add New Supplier" : "Edit Supplier"}</h3>

          <label>Supplier Name *</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Supplier name"
          />

          <label>Mobile Number</label>
          <input
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            placeholder="Mobile number"
          />

          <label>Email</label>
          <input
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email address"
          />

          <label>Address</label>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Supplier address"
          />

          <label>GSTIN</label>
          <input
            value={form.gstin}
            onChange={(e) => setForm({ ...form, gstin: e.target.value })}
            placeholder="GSTIN (optional)"
          />

          <button onClick={saveSupplier}>Save Supplier</button>
          <button onClick={() => setShowForm(false)}>Cancel</button>
        </div>
      )}

      <div className="panel">
        <h3>Supplier Directory</h3>
        {suppliers.length === 0 ? (
          <p>No suppliers added yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Supplier</th>
                <th>Mobile</th>
                <th>GSTIN</th>
                <th>Purchases</th>
                <th>Outstanding</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((supplier) => (
                <tr key={supplier.id}>
                  <td>{supplier.name}</td>
                  <td>{supplier.mobile}</td>
                  <td>{supplier.gstin || "-"}</td>
                  <td>Rs. {supplierTotal(supplier.name).toFixed(2)}</td>
                  <td>Rs. {supplierOutstanding(supplier.name).toFixed(2)}</td>
                  <td>
                    <button onClick={() => startEdit(supplier)}>Edit</button>
                    <button onClick={() => deleteSupplier(supplier)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="panel">
        <h3>Record Supplier Payment</h3>

        <label>Select Supplier</label>
        <select
          value={selectedSupplier}
          onChange={(e) => setSelectedSupplier(e.target.value)}
        >
          <option value="">Select supplier</option>
          {suppliers.map((supplier) => (
            <option key={supplier.id} value={supplier.id}>
              {supplier.name} - Due Rs. {supplierOutstanding(supplier.name).toFixed(2)}
            </option>
          ))}
        </select>

        <label>Payment Amount (Rs. )</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={paymentAmount}
          onChange={(e) => setPaymentAmount(e.target.value)}
          placeholder="Enter payment amount"
        />

        <label>Payment Method</label>
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
        >
          <option>Cash</option>
          <option>UPI</option>
          <option>Bank Transfer</option>
          <option>Cheque</option>
        </select>

        <label>Reference Number (optional)</label>
        <input
          value={paymentReference}
          onChange={(e) => setPaymentReference(e.target.value)}
          placeholder="Transaction or cheque reference"
        />

        <button onClick={recordPayment}>Record Supplier Payment</button>
      </div>

      <div className="panel">
        <h3>Supplier Payment History</h3>
        {payments.length === 0 ? (
          <p>No supplier payments recorded yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Supplier</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Reference</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.date}</td>
                  <td>{payment.supplierName}</td>
                  <td>Rs. {payment.amount.toFixed(2)}</td>
                  <td>{payment.method}</td>
                  <td>{payment.reference || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
function CustomersPage({
  customers,
  setCustomers,
}: {
  customers: Customer[];
  setCustomers: Dispatch<SetStateAction<Customer[]>>;
}) {
  const emptyCustomer: Customer = {
    id: 0,
    name: "",
    mobile: "",
    email: "",
    address: "",
    gstin: "",
  };

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Customer>(emptyCustomer);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerSales, setCustomerSales] = useState<any[]>([]);
  const [selectedBill, setSelectedBill] = useState<any | null>(null);
  const [customerPayments, setCustomerPayments] = useState<any[]>([]);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");

  function viewPurchaseHistory(customer: Customer) {
    let allSales: any[] = [];
    try {
      allSales = readStorage<any[]>("teraretail_sales", []);
    } catch {
      allSales = [];
    }

    const mobile = customer.mobile.replace(/\D/g, "");
    const name = customer.name.trim().toLowerCase();

    const matching = allSales.filter((sale) => {
      const saleMobile = String(sale.customerMobile || "").replace(/\D/g, "");
      const saleName = String(sale.customer || "").trim().toLowerCase();
      return saleName === name || (mobile && saleMobile === mobile);
    });

    setSelectedCustomer(customer);
    setCustomerSales(matching);
    setSelectedBill(null);

    let allPayments: any[] = [];
    try {
      allPayments = readStorage<any[]>("teraretail_customer_payments", []);
    } catch {
      allPayments = [];
    }

    const matchingPayments = allPayments.filter((item) =>
      String(item.customerMobile || "").replace(/\D/g, "") === mobile
    );
    setCustomerPayments(matchingPayments);
  }

  function receiveCustomerPayment() {
    if (!selectedCustomer) return;

    const amount = Number(paymentAmount);
    const billedDue = customerSales.reduce((sum, sale) => {
      if (sale.payment !== "Credit") return sum;
      return sum + Number(
        sale.balanceDue ?? (Number(sale.total || 0) - Number(sale.paidAmount || 0))
      );
    }, 0);

    const alreadyPaid = customerPayments.reduce(
      (sum, item) => sum + Number(item.amount || 0), 0
    );
    const outstanding = Math.max(0, billedDue - alreadyPaid);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Enter a valid payment amount.");
      return;
    }

    if (amount > outstanding) {
      alert("Payment cannot exceed the outstanding balance.");
      return;
    }

    const entry = {
      id: Date.now(),
      customerName: selectedCustomer.name,
      customerMobile: selectedCustomer.mobile,
      amount,
      method: paymentMethod,
      date: new Date().toLocaleString("en-IN"),
    };

    let allPayments: any[] = [];
    try {
      allPayments = readStorage<any[]>("teraretail_customer_payments", []);
    } catch {
      allPayments = [];
    }

    allPayments.unshift(entry);

    const rewardsLedger = getTeraRewardsLedger();
    rewardsLedger.unshift({
      id: Date.now(),
      type: "credit-payment",
      customerName: selectedCustomer.name,
      customerMobile: selectedCustomer.mobile,
      eligibleAmount: amount,
      date: new Date().toLocaleString("en-IN"),
    });
    saveTeraRewardsLedger(rewardsLedger);
    writeStorage("teraretail_customer_payments", allPayments);
    setCustomerPayments((current) => [entry, ...current]);
    setPaymentAmount("");
    alert("Customer payment recorded successfully.");
  }

  function printCustomerStatement() {
    if (!selectedCustomer) return;
    const total = customerSales.reduce((sum, sale) => sum + Number(sale.total || 0), 0);
    const rows = customerSales.map((sale) =>
      `<tr><td>${sale.billNo || ""}</td><td>${sale.date || ""}</td><td>${sale.payment || ""}</td><td>Rs. ${Number(sale.total || 0).toFixed(2)}</td></tr>`
    ).join("");

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Please allow pop-ups to print the statement.");
      return;
    }

    printWindow.document.write(`
      <html><head><title>Customer Statement</title>
      <style>body{font-family:Arial;padding:25px}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border:1px solid #ddd;padding:10px;text-align:left}</style>
      </head><body>
      <h1>TeraRetail - Customer Statement</h1>
      <h3>${selectedCustomer.name}</h3>
      <p>Mobile: ${selectedCustomer.mobile}</p>
      <p>GSTIN: ${selectedCustomer.gstin || "-"}</p>
      <p>Total Bills: ${customerSales.length}</p>
      <table><thead><tr><th>Bill</th><th>Date</th><th>Payment</th><th>Total</th></tr></thead>
      <tbody>${rows}</tbody></table>
      <h2>Total Amount Spent: Rs. ${total.toFixed(2)}</h2>
      <script>window.onload=function(){window.print();};</script>
      </body></html>
    `);
    printWindow.document.close();
  }

  const filteredCustomers = customers.filter((customer) =>
    [customer.name, customer.mobile, customer.email, customer.gstin]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function saveCustomer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!draft.name.trim() || !draft.mobile.trim()) {
      alert("Customer name and mobile number are required.");
      return;
    }

    if (!/^[0-9+\-\s]{8,15}$/.test(draft.mobile.trim())) {
      alert("Please enter a valid mobile number.");
      return;
    }

    const duplicate = customers.some(
      (customer) =>
        customer.mobile.trim() === draft.mobile.trim() &&
        customer.id !== editingId
    );

    if (duplicate) {
      alert("A customer with this mobile number already exists.");
      return;
    }

    if (editingId !== null) {
      setCustomers((previous) =>
        previous.map((customer) =>
          customer.id === editingId ? { ...draft, id: editingId } : customer
        )
      );
    } else {
      setCustomers((previous) => [
        ...previous,
        { ...draft, id: Date.now() },
      ]);
    }

    setDraft(emptyCustomer);
    setEditingId(null);
    setShowForm(false);
  }

  function editCustomer(customer: Customer) {
    setDraft(customer);
    setEditingId(customer.id);
    setShowForm(true);
  }

  function deleteCustomer(id: number) {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      setCustomers((previous) =>
        previous.filter((customer) => customer.id !== id)
      );
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #dce3ed",
    borderRadius: "8px",
    fontSize: "14px",
    boxSizing: "border-box" as const,
  };

  return (
    <div className="customers-page">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h2 style={{ margin: 0 }}>Customer Management</h2>
          <p style={{ color: "#64748b", margin: "6px 0 0" }}>
            Manage your retail customers and their contact details.
          </p>
        </div>
        <button className="primary-button" onClick={() => {
          setDraft(emptyCustomer);
          setEditingId(null);
          setShowForm(!showForm);
        }}>
          + Add Customer
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: "14px" }}>
        <div className="panel">
          <small>Total Customers</small>
          <h2>{customers.length}</h2>
        </div>
        <div className="panel">
          <small>Customers with GSTIN</small>
          <h2>{customers.filter((customer) => customer.gstin.trim()).length}</h2>
        </div>
      </div>

      {showForm && (
        <div className="panel">
          <h3>{editingId !== null ? "Edit Customer" : "Add New Customer"}</h3>
          <form onSubmit={saveCustomer}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "14px" }}>
              <label>
                Customer Name *
                <input style={inputStyle} required value={draft.name}
                  onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                  placeholder="Enter customer name" />
              </label>
              <label>
                Mobile Number *
                <input style={inputStyle} required value={draft.mobile}
                  onChange={(event) => setDraft({ ...draft, mobile: event.target.value })}
                  placeholder="Enter mobile number" />
              </label>
              <label>
                Email Address
                <input style={inputStyle} type="email" value={draft.email}
                  onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                  placeholder="Enter email address" />
              </label>
              <label>
                GSTIN
                <input style={inputStyle} value={draft.gstin}
                  onChange={(event) => setDraft({ ...draft, gstin: event.target.value.toUpperCase() })}
                  placeholder="Enter GSTIN (optional)" maxLength={15} />
              </label>
              <label style={{ gridColumn: "1 / -1" }}>
                Address
                <textarea style={{ ...inputStyle, minHeight: "75px" }} value={draft.address}
                  onChange={(event) => setDraft({ ...draft, address: event.target.value })}
                  placeholder="Enter customer address" />
              </label>
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
              <button className="primary-button" type="submit">
                {editingId !== null ? "Update Customer" : "Save Customer"}
              </button>
              <button type="button" onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setDraft(emptyCustomer);
              }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="panel">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "18px" }}>
          <h3 style={{ margin: 0 }}>Customer Directory</h3>
          <input style={{ ...inputStyle, maxWidth: "320px" }}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, mobile or GSTIN..." />
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr>
                {["Customer", "Mobile", "Email", "GSTIN", "Address", "Actions"].map((heading) => (
                  <th key={heading} style={{ padding: "12px 10px", borderBottom: "1px solid #e5eaf1", whiteSpace: "nowrap" }}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td style={{ padding: "13px 10px" }}><strong>{customer.name}</strong></td>
                  <td style={{ padding: "13px 10px" }}>{customer.mobile}</td>
                  <td style={{ padding: "13px 10px" }}>{customer.email || "-"}</td>
                  <td style={{ padding: "13px 10px" }}>{customer.gstin || "-"}</td>
                  <td style={{ padding: "13px 10px" }}>{customer.address || "-"}</td>
                  <td style={{ padding: "13px 10px", whiteSpace: "nowrap" }}>
                    <button onClick={() => viewPurchaseHistory(customer)}>View History</button>{" "}
                    <button onClick={() => editCustomer(customer)}>Edit</button>{" "}
                    <button onClick={() => deleteCustomer(customer.id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ padding: "28px", textAlign: "center", color: "#64748b" }}>
                    {search ? "No matching customers found." : "No customers added yet. Click Add Customer to begin."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedCustomer && (
        <div className="panel">
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <h3>Purchase History: {selectedCustomer.name}</h3>
              <p>Mobile: {selectedCustomer.mobile}</p>
            </div>
            <div>
              <button onClick={printCustomerStatement}>Print Statement</button>{" "}
              <button onClick={() => {
                setSelectedCustomer(null);
                setCustomerSales([]);
                setSelectedBill(null);
              }}>Close History</button>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: "12px" }}>
            <div className="panel">
              <small>Total Amount Spent</small>
              <h2>Rs. {customerSales.reduce((sum, sale) => sum + Number(sale.total || 0), 0).toFixed(2)}</h2>
            </div>
            <div className="panel">
              <small>Completed Bills</small>
              <h2>{customerSales.length}</h2>
            </div>
            <div className="panel">
              <small>Last Purchase</small>
              <h3>{customerSales[0]?.date || "No purchases yet"}</h3>
            </div>
            <div className="panel">
              <small>Loyalty Points</small>
              <h2>
                {(() => {
                  const mobile = String(selectedCustomer?.mobile || "").replace(/\D/g, "");
                  const entries = getTeraRewardsLedger().filter(
                    (item) => String(item.customerMobile || "").replace(/\D/g, "") === mobile
                  );
                  const eligibleSpending = entries
                    .filter((item) => item.type === "earn" || item.type === "credit-payment")
                    .reduce((sum, item) => sum + Number(item.eligibleAmount || 0), 0);

                  const redeemed = entries
                    .filter((item) => item.type === "redeem")
                    .reduce((sum, item) => sum + Number(item.points || 0), 0);

                  return Math.max(0, Math.floor(eligibleSpending / 100) - redeemed);
                })()} Points
              </h2>
              <small>1 point for every Rs. 100 spent</small>
            </div>
          </div>

          <div className="panel" style={{ marginBottom: "16px" }}>
            <h3>Outstanding Balance</h3>
            <h2>
              Rs. {Math.max(0,
                customerSales.reduce((sum, sale) => {
                  if (sale.payment !== "Credit") return sum;
                  return sum + Number(
                    sale.balanceDue ?? (Number(sale.total || 0) - Number(sale.paidAmount || 0))
                  );
                }, 0) -
                customerPayments.reduce((sum, item) => sum + Number(item.amount || 0), 0)
              ).toFixed(2)}
            </h2>

            <label>Receive Payment (Rs. )</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              placeholder="Enter payment amount"
            />

            <label>Payment Method</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>

            <button
              onClick={receiveCustomerPayment}
              disabled={Number(paymentAmount) <= 0}
            >
              Receive Payment
            </button>

            <h3>Payment History</h3>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Method</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {customerPayments.map((item) => (
                    <tr key={item.id}>
                      <td>{item.date}</td>
                      <td>{item.method}</td>
                      <td>Rs. {Number(item.amount || 0).toFixed(2)}</td>
                    </tr>
                  ))}
                  {customerPayments.length === 0 && (
                    <tr><td colSpan={3}>No payments received yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <h3>TeraRewards Transaction History</h3>
          <div style={{ overflowX: "auto", marginBottom: "24px" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr>
                  {["Date", "Transaction", "Eligible Amount", "Points", "Bill Number", "Balance"].map((heading) => (
                    <th key={heading} style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const mobile = String(selectedCustomer.mobile || "").replace(/\D/g, "");
                  const entries = getTeraRewardsLedger()
                    .filter((item) => String(item.customerMobile || "").replace(/\D/g, "") === mobile)
                    .sort((a, b) => Number(a.id || 0) - Number(b.id || 0));

                  let eligible = 0;
                  let redeemed = 0;

                  const rows = entries.map((item) => {
                    let pointsChange = 0;

                    if (item.type === "earn" || item.type === "credit-payment") {
                      const previousPoints = Math.floor(eligible / 100);
                      eligible += Number(item.eligibleAmount || 0);
                      pointsChange = Math.floor(eligible / 100) - previousPoints;
                    } else if (item.type === "redeem") {
                      pointsChange = -Number(item.points || 0);
                      redeemed += Number(item.points || 0);
                    }

                    return {
                      ...item,
                      pointsChange,
                      runningBalance: Math.max(0, Math.floor(eligible / 100) - redeemed),
                    };
                  }).reverse();

                  if (rows.length === 0) {
                    return (
                      <tr>
                        <td colSpan={6} style={{ padding: "12px" }}>
                          No TeraRewards transactions found.
                        </td>
                      </tr>
                    );
                  }

                  return rows.map((item, index) => (
                    <tr key={item.id || index}>
                      <td style={{ padding: "10px" }}>{item.date || "-"}</td>
                      <td style={{ padding: "10px" }}>
                        {item.type === "earn"
                          ? "Purchase Reward"
                          : item.type === "credit-payment"
                          ? "Credit Payment"
                          : item.type === "redeem"
                          ? "Points Redeemed"
                          : item.type}
                      </td>
                      <td style={{ padding: "10px" }}>
                        {Number(item.eligibleAmount || 0) > 0
                          ? `Rs. ${Number(item.eligibleAmount).toFixed(2)}`
                          : "-"}
                      </td>
                      <td style={{ padding: "10px" }}>
                        {item.pointsChange > 0
                          ? `+${item.pointsChange}`
                          : item.pointsChange}
                      </td>
                      <td style={{ padding: "10px" }}>{item.billNo || "-"}</td>
                      <td style={{ padding: "10px" }}>{item.runningBalance}</td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>
          <h3>Bill History</h3>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr>
                  {["Bill Number", "Date", "Payment", "Amount", "Details"].map((heading) => (
                    <th key={heading} style={{ padding: "10px" }}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {customerSales.map((sale, index) => (
                  <tr key={sale.billNo || index}>
                    <td style={{ padding: "10px" }}>{sale.billNo || "-"}</td>
                    <td style={{ padding: "10px" }}>{sale.date || "-"}</td>
                    <td style={{ padding: "10px" }}>{sale.payment || "-"}</td>
                    <td style={{ padding: "10px" }}>Rs. {Number(sale.total || 0).toFixed(2)}</td>
                    <td style={{ padding: "10px" }}>
                      <button onClick={() => setSelectedBill(sale)}>View Bill</button>
                    </td>
                  </tr>
                ))}
                {customerSales.length === 0 && (
                  <tr><td colSpan={5}>No completed purchases found for this customer.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {selectedBill && (
            <div className="panel">
              <h3>Bill Details: {selectedBill.billNo}</h3>
              <p>Date: {selectedBill.date}</p>
              <p>Payment: {selectedBill.payment}</p>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr><th>Product</th><th>Quantity</th><th>Price</th><th>Amount</th></tr>
                </thead>
                <tbody>
                  {(selectedBill.items || []).map((item: any, index: number) => (
                    <tr key={item.id || index}>
                      <td>{item.name}</td>
                      <td>{item.qty}</td>
                      <td>Rs. {Number(item.price || 0).toFixed(2)}</td>
                      <td>Rs. {(Number(item.price || 0) * Number(item.qty || 0)).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <h3>Bill Total: Rs. {Number(selectedBill.total || 0).toFixed(2)}</h3>
              <button onClick={() => setSelectedBill(null)}>Close Bill Details</button>
            </div>
          )}
        </div>
      )}    </div>
  );
}

function App({ onSignOut, businessName, storeName, userRole, userEmail, businessId, storeId }: {
  onSignOut: () => void;
  businessName: string;
  storeName: string;
  userRole: string;
  userEmail: string;
  businessId: string;
  storeId: string;
}) {
  setStorageScope(businessId);
  void storeId;
  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      return readStorage<Product[]>("teraretail_products", sampleProducts);
    } catch {
      return sampleProducts;
    }
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    try {
      return readStorage<Customer[]>("teraretail_customers", []);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    writeStorage("teraretail_customers", customers);
  }, [customers]);
  useEffect(() => {
    writeStorage("teraretail_products", products);
  }, [products]);
  useEffect(() => {
   const migrationKey = `teraretail:business:${businessId}:teraretail_rewards_migration_v1`;

    if (localStorage.getItem(migrationKey) === "done") return;

    try {
      const normalizeMobile = (value: any) =>
        String(value || "").replace(/\D/g, "");

      const sales: any[] = JSON.parse(
        JSON.stringify(readStorage<any[]>("teraretail_sales", []))
      );

      const payments: any[] = JSON.parse(
        JSON.stringify(readStorage<any[]>("teraretail_customer_payments", []))
      );

      const ledger: any[] = getTeraRewardsLedger();
      const totals = new Map<string, number>();

      customers.forEach((customer) => {
        const mobile = normalizeMobile(customer.mobile);
        if (mobile) totals.set(mobile, 0);
      });

      sales.forEach((sale) => {
        const mobile = normalizeMobile(sale.customerMobile);
        if (!mobile || !totals.has(mobile)) return;

        const isCredit =
          String(sale.payment || "").toLowerCase() === "credit";

        const amount = isCredit
          ? Number(sale.paidAmount || 0)
          : Number(sale.paidAmount ?? sale.total ?? 0);

        if (amount > 0) {
          totals.set(mobile, (totals.get(mobile) || 0) + amount);
        }
      });

      payments.forEach((payment) => {
        const mobile = normalizeMobile(payment.customerMobile);
        if (!mobile || !totals.has(mobile)) return;

        const amount = Number(payment.amount || 0);

        if (amount > 0) {
          totals.set(mobile, (totals.get(mobile) || 0) + amount);
        }
      });

      const alreadyTracked = new Map<string, number>();

      ledger.forEach((entry) => {
        if (entry.type !== "earn" && entry.type !== "credit-payment") return;

        const mobile = normalizeMobile(entry.customerMobile);
        if (!mobile) return;

        alreadyTracked.set(
          mobile,
          (alreadyTracked.get(mobile) || 0) +
            Number(entry.eligibleAmount || 0)
        );
      });

      customers.forEach((customer, index) => {
        const mobile = normalizeMobile(customer.mobile);
        if (!mobile) return;

        const historicalPaid = totals.get(mobile) || 0;
        const tracked = alreadyTracked.get(mobile) || 0;
        const missingAmount = Math.max(0, historicalPaid - tracked);

        if (missingAmount <= 0) return;

        ledger.unshift({
          id: Date.now() + index,
          type: "earn",
          source: "historical-migration",
          customerName: customer.name,
          customerMobile: customer.mobile,
          eligibleAmount: missingAmount,
          date: new Date().toLocaleString("en-IN"),
          note: "One-time historical rewards migration",
        });
      });

      saveTeraRewardsLedger(ledger);
      localStorage.setItem(migrationKey, "done");

      console.log("TeraRewards historical migration completed.");
    } catch (error) {
      console.error("TeraRewards migration failed:", error);
    }
  }, []);

  return (
    <div className="app-shell">
      {mobileMenuOpen && <button type="button" className="mobile-menu-overlay" aria-label="Close menu" onClick={() => setMobileMenuOpen(false)} />}
      <aside className={`sidebar ${mobileMenuOpen ? "mobile-open" : ""}`}>
        <div className="brand">
          <img className="brand-logo-image" src={`${import.meta.env.BASE_URL}teraretail-logo.svg`} alt="TeraRetail logo" />
          <div>
            <h2>TeraRetail</h2>
            <span>BY TERASYNCTECH</span>
          </div>
        </div>

        <div className="store-selector">
          <div className="store-icon">Store</div>
          <div>
            <strong>{storeName}</strong>
            <small>{businessName}</small>
          </div>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav className="navigation">
          {menuItems.map(({ icon: Icon, label }) => (
  <button
    key={label}
    className={`nav-item ${activePage === label ? "active" : ""}`}
    onClick={() => { setActivePage(label); setMobileMenuOpen(false); }}
  >
    <span className="nav-icon">
      <Icon size={19} strokeWidth={1.8} />
    </span>
    <span>{label}</span>
    {label === "POS Billing" && (
      <span className="nav-badge">New</span>
    )}
  </button>
))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <strong>Need assistance?</strong>
            <p>Our support team is here to help.</p>
            <button onClick={() => alert("Support contact will be configured soon.")}>
              Contact Support
            </button>
          </div>
          <div className="sidebar-footer">
            Copyright 2026 TeraSyncTech
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button type="button" className="mobile-menu-button" aria-label="Open menu" onClick={() => setMobileMenuOpen(true)}>☰</button>
          <div>
            <div className="breadcrumb">Workspace / {activePage}</div>
            <h1>{activePage}</h1>
          </div>

          <div className="topbar-right">
            <div className="online-status">
              <span /> System Online
            </div>
            <button className="notification" title="Notifications">
              Notifications
            </button>
            <div className="profile">
              <div className="avatar">{(userEmail || "TR").slice(0, 2).toUpperCase()}</div>
              <div>
                <strong>{userEmail || "User"}</strong>
                <small>{userRole}</small>
              </div>
            </div>
            <button className="auth-signout" onClick={onSignOut} title="Sign out">Sign out</button>
          </div>
        </header>

        <div className="page-content">
          {activePage === "Dashboard" ? (
            <Dashboard
              onNavigate={setActivePage}
              products={products}
            />
          ) : activePage === "POS Billing" ? (
            <POSBilling
              products={products}
              setProducts={setProducts}
              customers={customers}
            />
          ) : activePage === "Products" ? (
            <ProductsPage
              products={products}
              setProducts={setProducts}
            />
          ) : activePage === "Inventory" ? (
            <InventoryPage
              products={products}
              setProducts={setProducts}
            />
          ) : activePage === "Purchases" ? (
            <PurchasePage
              products={products}
              setProducts={setProducts}
            />
          ) : activePage === "Suppliers" ? (
            <SuppliersPage />
          ) : activePage === "Expenses" ? (
            <ExpensesPage />
          ) : activePage === "Customers" ? (
            <CustomersPage
              customers={customers}
              setCustomers={setCustomers}
            />          ) : activePage === "Sales Reports" ? (
            <SalesHistory />
          ) : activePage === "Settings" ? (
            <StoreSettingsPage />
          ) : (
            <div className="panel coming-soon">
              <div className="coming-icon">Settings</div>
              <h2>{activePage}</h2>
              <p>
                This module is planned for the next development stage.
              </p>
              <button
                className="primary-button"
                onClick={() => setActivePage("Dashboard")}
              >
                Back to Dashboard
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;





















