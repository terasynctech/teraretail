
import { useState, type Dispatch, type SetStateAction } from "react";
import "./App.css";

type Product = {
  id: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  image?: string;
};

const menuItems = [
  ["▦", "Dashboard"],
  ["▣", "POS Billing"],
  ["▤", "Products"],
  ["▥", "Inventory"],
  ["🛒", "Purchases"],
  ["♙", "Customers"],
  ["♧", "Suppliers"],
  ["₹", "Expenses"],
  ["▥", "Sales Reports"],
  ["▤", "GST Reports"],
  ["⚙", "Settings"],
];

const transactions = [
  { id: "TR-1001", customer: "Rahul Kumar", date: "20 Dec 2026", amount: "₹2,450", status: "Paid" },
  { id: "TR-1002", customer: "Amit Store", date: "20 Dec 2026", amount: "₹1,850", status: "Paid" },
  { id: "TR-1003", customer: "Priya Sharma", date: "19 Dec 2026", amount: "₹3,200", status: "Pending" },
  { id: "TR-1004", customer: "Walk-in Customer", date: "19 Dec 2026", amount: "₹950", status: "Paid" },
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
function POSBilling({
  products,
  setProducts,
}: {
  products: Product[];
  setProducts: Dispatch<SetStateAction<Product[]>>;
}) {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<(Product & { qty: number })[]>([]);
  const [customer, setCustomer] = useState("Walk-in Customer");
  const [payment, setPayment] = useState("Cash");
  const [discount, setDiscount] = useState(0);

  const categories = ["All", "Dairy", "Grocery", "Snacks", "Beverages", "Personal Care"];

  const filteredProducts = products.filter((product) =>
    (category === "All" || product.category === category) &&
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  const addProduct = (product: Product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);

      if (existing) {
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
          item.id === id ? { ...item, qty: item.qty + amount } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discountAmount = Math.min(Math.max(0, discount), subtotal);
  const total = subtotal - discountAmount;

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

  setProducts((current) =>
    current.map((product) => {
      const soldItem = cart.find((item) => item.id === product.id);

      return soldItem
        ? { ...product, stock: product.stock - soldItem.qty }
        : product;
    })
  );

  alert(
    `Bill completed successfully!\nCustomer: ${customer}\nPayment: ${payment}\nTotal: ₹${total.toFixed(2)}`
  );

  setCart([]);
  setDiscount(0);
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
            >
              <strong>{product.name}</strong>
              <span>{product.category}</span>
              <b>₹{product.price.toFixed(2)}</b>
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
          onChange={(e) => setCustomer(e.target.value)}
        />

        <div className="pos-cart-items">
          {cart.length === 0 ? (
            <p>Your cart is empty. Add products to begin.</p>
          ) : (
            cart.map((item) => (
              <div className="pos-cart-item" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <small>₹{item.price} × {item.qty}</small>
                </div>

                <div className="pos-quantity">
                  <button onClick={() => changeQuantity(item.id, -1)}>−</button>
                  <span>{item.qty}</span>
                  <button onClick={() => changeQuantity(item.id, 1)}>+</button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pos-bill-summary">
          <div>
            <span>Subtotal</span>
            <strong>₹{subtotal.toFixed(2)}</strong>
          </div>

          <div>
            <label>Discount (₹)</label>
            <input
              type="number"
              min="0"
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value))}
            />
          </div>

          <div className="pos-grand-total">
            <span>Grand Total</span>
            <strong>₹{total.toFixed(2)}</strong>
          </div>
        </div>

        <label>Payment Method</label>

        <div className="pos-payment-options">
          {["Cash", "UPI", "Card"].map((method) => (
            <button
              key={method}
              className={payment === method ? "active" : ""}
              onClick={() => setPayment(method)}
            >
              {method}
            </button>
          ))}
        </div>

        <button className="pos-complete-button" onClick={completeBill}>
          Complete Bill · ₹{total.toFixed(2)}
        </button>
      </section>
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
    const batchSkus = new Set<string>();
    const accepted: Product[] = [];
    let skipped = 0;

    previewProducts.forEach((product, index) => {
      const key = product.sku.trim().toLowerCase();

      if (
        !product.name.trim() ||
        !key ||
        !Number.isFinite(product.price) ||
        product.price < 0 ||
        !Number.isFinite(product.stock) ||
        product.stock < 0 ||
        existingSkus.has(key) ||
        batchSkus.has(key)
      ) {
        skipped += 1;
        return;
      }

      batchSkus.add(key);
      accepted.push({
        ...product,
        id: Date.now() + index + Math.random(),
        image: uploadedImages[key] || product.image,
      });
    });

    setProducts((current) => [...current, ...accepted]);
    setImportMessage(
      `Imported ${accepted.length} product(s). Skipped ${skipped} invalid or duplicate row(s).`
    );
    setPreviewProducts([]);
    setUploadedImages({});
    alert(`Imported ${accepted.length} product(s). Skipped ${skipped} invalid or duplicate row(s).`);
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
    ⇧ Bulk Upload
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
            placeholder="Selling Price (₹)"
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
                      <img src={product.image} alt={product.name} />
                    ) : (
                      <span className="product-image-placeholder">📦</span>
                    )}
                    <strong>{product.name}</strong>
                  </div>
                </td>
                <td>{product.sku || "-"}</td>
                <td>{product.category}</td>
                <td>₹{product.price.toFixed(2)}</td>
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
                <td colSpan={7}>No products found.</td>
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
                ✕
              </button>
            </div>

            <div className="import-upload-grid">
              <label className="import-upload-box">
                <span>📊</span>
                <strong>Upload Excel / CSV</strong>
                <small>Choose .xlsx, .xls or .csv file</small>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => handleSpreadsheetUpload(e.target.files?.[0])}
                />
              </label>

              <label className="import-upload-box">
                <span>🖼️</span>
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
                      <td>₹{product.price}</td>
                      <td>{product.stock}</td>
                      <td>
                        {uploadedImages[product.sku.toLowerCase()] || product.image
                          ? "✓ Matched"
                          : "—"}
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

function Dashboard({ onNavigate, products }: { onNavigate: (page: string) => void; products: Product[] }) {
  return (
    <div className="grocery-dashboard">
      <section className="grocery-hero">
        <div>
          <h2>Welcome to Your Grocery Store! 🛒</h2>
          <p>Manage your grocery business, sales and inventory from one place.</p>
          <button onClick={() => onNavigate("POS Billing")}>
            + Create New Bill
          </button>
        </div>
        <div className="grocery-hero-art">🥬 🥛 🍎</div>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Today's Sales</span>
            <span className="stat-icon green">₹</span>
          </div>
          <h2>₹24,580</h2>
          <p className="positive">↑ 12.8% <span>vs yesterday</span></p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Total Orders</span>
            <span className="stat-icon blue">▤</span>
          </div>
          <h2>156</h2>
          <p className="positive">↑ 8.2% <span>vs yesterday</span></p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Total Products</span>
            <span className="stat-icon orange">▦</span>
          </div>
          <h2>{products.length}</h2>
          <p className="stat-note">In your product catalogue</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Low Stock Items</span>
            <span className="stat-icon red">⚠</span>
          </div>
          <h2>{products.filter((product) => product.stock <= 5).length}</h2>
          <p className="warning">Check your inventory</p>
        </div>
      </section>

      <div className="grocery-section-title">
        <div>
          <h3>Popular Grocery Products 🛍️</h3>
          <p>Your store's product collection</p>
        </div>
        <button className="text-button" onClick={() => onNavigate("Products")}>
          View All Products →
        </button>
      </div>

      <section className="grocery-products">
        {products.slice(0, 5).map((product) => (
          <div className="grocery-product-card" key={product.id}>
            <div className="grocery-product-image">
              {product.image ? (
                <img src={product.image} alt={product.name} />
              ) : (
                <span>🛒</span>
              )}
            </div>
            <h4>{product.name}</h4>
            <span>₹{product.price.toFixed(2)}</span>
            <small>{product.category}</small>
          </div>
        ))}
      </section>

      <section className="dashboard-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Quick Actions</h3>
              <p>Manage your grocery store</p>
            </div>
          </div>

          <div className="quick-actions">
            <button onClick={() => onNavigate("POS Billing")}>
              <span className="quick-icon green">＋</span>
              <span><strong>New Billing</strong><small>Create a sales invoice</small></span>
              <b>→</b>
            </button>

            <button onClick={() => onNavigate("Products")}>
              <span className="quick-icon blue">▦</span>
              <span><strong>Manage Products</strong><small>Add or edit grocery products</small></span>
              <b>→</b>
            </button>

            <button onClick={() => onNavigate("Purchases")}>
              <span className="quick-icon orange">＋</span>
              <span><strong>New Purchase</strong><small>Record stock purchases</small></span>
              <b>→</b>
            </button>

            <button onClick={() => onNavigate("Inventory")}>
              <span className="quick-icon purple">▤</span>
              <span><strong>Manage Inventory</strong><small>Check available stock</small></span>
              <b>→</b>
            </button>
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Store Highlights</h3>
              <p>Quick store overview</p>
            </div>
          </div>

          <div className="grocery-info-row">
            <div className="grocery-info-card">
              <small>Grocery Categories</small>
              <strong>{new Set(products.map((product) => product.category)).size}</strong>
            </div>
            <div className="grocery-info-card">
              <small>Stock Units</small>
              <strong>{products.reduce((sum, product) => sum + product.stock, 0)}</strong>
            </div>
            <div className="grocery-info-card">
              <small>Store Status</small>
              <strong>Active</strong>
            </div>
          </div>
        </div>
      </section>

      <div className="demo-note">
        TeraRetail by TeraSyncTech · Dashboard sample figures · Live database integration pending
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
              {product.name} ({product.sku}) — Stock: {product.stock}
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

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [products, setProducts] = useState<Product[]>(sampleProducts);
  const [search, setSearch] = useState("");

  const filteredTransactions = transactions.filter((item) =>
    `${item.id} ${item.customer}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">T</div>
          <div>
            <h2>TeraRetail</h2>
            <span>BY TERASYNCTECH</span>
          </div>
        </div>

        <div className="store-selector">
          <div className="store-icon">🏪</div>
          <div>
            <strong>My Retail Store</strong>
            <small>Store Owner</small>
          </div>
          <span>⌄</span>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav className="navigation">
          {menuItems.map(([icon, label]) => (
            <button
              key={label}
              className={`nav-item ${activePage === label ? "active" : ""}`}
              onClick={() => setActivePage(label)}
            >
              <span className="nav-icon">{icon}</span>
              {label}
              {label === "POS Billing" && <span className="nav-badge">New</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <strong>Need assistance?</strong>
            <p>Our support team is here to help.</p>
            <button onClick={() => alert("Support contact will be configured soon.")}>
              Contact Support →
            </button>
          </div>
          <div className="sidebar-footer">© 2026 TeraSyncTech</div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / {activePage}</div>
            <h1>{activePage}</h1>
          </div>

          <div className="topbar-right">
            <div className="online-status"><span /> System Online</div>
            <button className="notification" title="Notifications">♧</button>
            <div className="profile">
              <div className="avatar">GH</div>
              <div>
                <strong>Store Owner</strong>
                <small>Administrator</small>
              </div>
              <span>⌄</span>
            </div>
          </div>
        </header>

      <div className="page-content">
  {activePage === "Dashboard" ? (
    <Dashboard onNavigate={setActivePage} products={products} />
  ) : activePage === "POS Billing" ? (
    <POSBilling products={products} setProducts={setProducts} />
  ) : activePage === "Products" ? (
    <ProductsPage products={products} setProducts={setProducts} />
  ) : activePage === "Inventory" ? (
    <InventoryPage products={products} setProducts={setProducts} />
  ) : (
    <div className="panel coming-soon">
      <div className="coming-icon">⚙</div>
      <h2>{activePage}</h2>
      <p>This module is part of TeraRetail. We will build its working features step by step.</p>
      <button className="primary-button" onClick={() => setActivePage("Dashboard")}>
        ← Back to Dashboard
      </button>
    </div>
  )}
</div>