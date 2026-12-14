
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

const ADMIN_UID = "f8283c1d-ad8a-491c-83be-48838706e155";

export default function Admin() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Phones");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [available, setAvailable] = useState(true);
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function checkUser() {
      const { data: { session } } = await supabase.auth.getSession();

      if (!mounted) return;

      if (session?.user?.id === ADMIN_UID) {
        setUser(session.user);
        loadProducts();
      } else {
        if (session) await supabase.auth.signOut();
        setUser(null);
      }

      setChecking(false);
    }

    checkUser();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return;

        if (session?.user?.id === ADMIN_UID) {
          setUser(session.user);
        } else {
          setUser(null);
        }
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function loadProducts() {
    setLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setProducts(data || []);
    }

    setLoading(false);
  }

  function resetForm() {
    setName("");
    setCategory("Phones");
    setPrice("");
    setDescription("");
    setAvailable(true);
    setPhoto(null);
    setEditingId(null);

    const fileInput = document.getElementById("product-photo");
    if (fileInput) fileInput.value = "";
  }

  function editProduct(product) {
    setEditingId(product.id);
    setName(product.name);
    setCategory(product.category);
    setPrice(String(product.price ?? ""));
    setDescription(product.description || "");
    setAvailable(product.available);
    setPhoto(null);
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveProduct(e) {
    e.preventDefault();
    if (!user || user.id !== ADMIN_UID) return;

    setSaving(true);
    setMessage("");

    try {
      let imageUrl = null;

      if (photo) {
        if (!photo.type.startsWith("image/")) {
          throw new Error("Please choose an image file.");
        }

        const extension = photo.name.split(".").pop().toLowerCase();
        const filePath = `${user.id}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(filePath, photo, { upsert: false });

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from("product-images")
          .getPublicUrl(filePath);

        imageUrl = data.publicUrl;
      }

      const product = {
        name: name.trim(),
        category,
        price: Number(price) || 0,
        description: description.trim(),
        available
      };

      if (imageUrl) product.image_url = imageUrl;

      let result;

      if (editingId) {
        result = await supabase
          .from("products")
          .update(product)
          .eq("id", editingId);
      } else {
        result = await supabase
          .from("products")
          .insert(product);
      }

      if (result.error) throw result.error;

      setMessage(editingId ? "Product updated successfully!" : "Product added successfully!");
      resetForm();
      await loadProducts();
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    }

    setSaving(false);
  }

  async function deleteProduct(id) {
    if (!user || user.id !== ADMIN_UID) return;

    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Product deleted successfully.");
      await loadProducts();
    }
  }

  async function toggleAvailability(product) {
    const { error } = await supabase
      .from("products")
      .update({ available: !product.available })
      .eq("id", product.id);

    if (error) {
      setMessage(error.message);
    } else {
      await loadProducts();
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#101010",
      color: "#fff",
      padding: "25px",
      fontFamily: "Arial, sans-serif"
    },
    card: {
      background: "#1c1c1c",
      padding: "22px",
      borderRadius: "12px",
      marginBottom: "25px",
      border: "1px solid #333"
    },
    input: {
      width: "100%",
      padding: "12px",
      margin: "8px 0 18px",
      boxSizing: "border-box",
      background: "#292929",
      color: "#fff",
      border: "1px solid #444",
      borderRadius: "6px"
    },
    button: {
      padding: "12px 18px",
      background: "#d4af37",
      color: "#111",
      border: "none",
      borderRadius: "6px",
      fontWeight: "bold",
      cursor: "pointer",
      marginRight: "8px",
      marginTop: "8px"
    }
  };

  if (checking) {
    return <div style={styles.page}>Checking administrator access...</div>;
  }

  if (!user) {
    return (
      <div style={{ ...styles.page, display: "grid", placeItems: "center" }}>
        <div style={styles.card}>
          <h2>Administrator access required</h2>
          <p>Please sign in with your authorised administrator account.</p>
          <button style={styles.button} onClick={() => window.location.reload()}>
            Return to login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px"
      }}>
        <div>
          <h1 style={{ color: "#d4af37" }}>I Gadget & Technology</h1>
          <p>Private Administrator Dashboard</p>
        </div>

        <button style={styles.button} onClick={logout}>
          Sign Out
        </button>
      </header>

      <section style={styles.card}>
        <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

        <form onSubmit={saveProduct}>
          <label>Product Name</label>
          <input
            style={styles.input}
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. iPhone 17 Pro Max"
            required
          />

          <label>Category</label>
          <select
            style={styles.input}
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option>Phones</option>
            <option>Laptops</option>
            <option>Accessories</option>
            <option>Gadgets</option>
          </select>

          <label>Price (₦)</label>
          <input
            style={styles.input}
            type="number"
            min="0"
            value={price}
            onChange={e => setPrice(e.target.value)}
            placeholder="e.g. 2050000"
            required
          />

          <label>Description</label>
          <textarea
            style={{ ...styles.input, minHeight: "90px" }}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Describe this product..."
          />

          <label>Product Photograph</label>
          <input
            id="product-photo"
            style={styles.input}
            type="file"
            accept="image/*"
            onChange={e => setPhoto(e.target.files?.[0] || null)}
          />

          <label style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <input
              type="checkbox"
              checked={available}
              onChange={e => setAvailable(e.target.checked)}
            />
            Product is available
          </label>

          <button style={styles.button} disabled={saving}>
            {saving ? "Saving..." : editingId ? "Update Product" : "Add Product"}
          </button>

          {editingId && (
            <button type="button" style={styles.button} onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </form>

        {message && <p style={{ color: "#d4af37" }}>{message}</p>}
      </section>

      <section>
        <h2>Your Products ({products.length})</h2>

        <button style={styles.button} onClick={loadProducts}>
          Refresh Products
        </button>

        {loading && <p>Loading products...</p>}

        {!loading && products.length === 0 && (
          <p>No products added yet. Add your first product above.</p>
        )}

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "18px",
          marginTop: "20px"
        }}>
          {products.map(product => (
            <article key={product.id} style={styles.card}>
              {product.image_url && (
                <img
                  src={product.image_url}
                  alt={product.name}
                  style={{
                    width: "100%",
                    height: "170px",
                    objectFit: "cover",
                    borderRadius: "8px"
                  }}
                />
              )}

              <h3>{product.name}</h3>
              <p>{product.category}</p>
              <strong>₦{Number(product.price).toLocaleString("en-NG")}</strong>
              <p>{product.description}</p>

              <p style={{ color: product.available ? "#65d68a" : "#ff7777" }}>
                {product.available ? "Available" : "Sold out"}
              </p>

              <button style={styles.button} onClick={() => editProduct(product)}>
                Edit
              </button>

              <button
                style={styles.button}
                onClick={() => toggleAvailability(product)}
              >
                {product.available ? "Mark Sold Out" : "Mark Available"}
              </button>

              <button
                style={{ ...styles.button, background: "#a83232", color: "#fff" }}
                onClick={() => deleteProduct(product.id)}
              >
                Delete
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
