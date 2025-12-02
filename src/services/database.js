class AgroMartDB {
  constructor() {
    this.initDatabase();
  }

  initDatabase() {
    if (!localStorage.getItem("agromart_products")) {
      const defaultProducts = [
        {
          id: 1,
          name: "Pisang",
          price: 15000,
          rating: 4.5,
          category: "buah",
          stock: 50,
        },
        {
          id: 2,
          name: "Apel",
          price: 25000,
          rating: 4.7,
          category: "buah",
          stock: 30,
        },
        {
          id: 3,
          name: "Tomat",
          price: 20000,
          rating: 4.8,
          category: "sayur",
          stock: 40,
        },
        {
          id: 4,
          name: "Semangka",
          price: 18000,
          rating: 4.8,
          category: "buah",
          stock: 20,
        },
        {
          id: 5,
          name: "Wortel",
          price: 23000,
          rating: 4.6,
          category: "sayur",
          stock: 35,
        },
        {
          id: 6,
          name: "Nanas",
          price: 22000,
          rating: 4.5,
          category: "buah",
          stock: 25,
        },
        {
          id: 7,
          name: "Cabe Merah",
          price: 28000,
          rating: 4.9,
          category: "sayur",
          stock: 45,
        },
        {
          id: 8,
          name: "Cabe Hijau",
          price: 27000,
          rating: 4.9,
          category: "sayur",
          stock: 40,
        },
        {
          id: 9,
          name: "Anggur",
          price: 65000,
          rating: 4.8,
          category: "buah",
          stock: 15,
        },
        {
          id: 10,
          name: "Jeruk",
          price: 40000,
          rating: 4.8,
          category: "buah",
          stock: 30,
        },
        {
          id: 11,
          name: "Buncis",
          price: 15000,
          rating: 4.7,
          category: "sayur",
          stock: 25,
        },
      ];
      localStorage.setItem(
        "agromart_products",
        JSON.stringify(defaultProducts)
      );
    }

    if (!localStorage.getItem("agromart_cart")) {
      localStorage.setItem("agromart_cart", JSON.stringify([]));
    }

    if (!localStorage.getItem("agromart_users")) {
      localStorage.setItem("agromart_users", JSON.stringify([]));
    }

    if (!localStorage.getItem("agromart_current_user")) {
      localStorage.setItem("agromart_current_user", JSON.stringify(null));
    }

    if (!localStorage.getItem("agromart_contacts")) {
      localStorage.setItem("agromart_contacts", JSON.stringify([]));
    }

    if (!localStorage.getItem("agromart_orders")) {
      localStorage.setItem("agromart_orders", JSON.stringify([]));
    }
  }

  getProducts() {
    return JSON.parse(localStorage.getItem("agromart_products")) || [];
  }

  getCart() {
    return JSON.parse(localStorage.getItem("agromart_cart")) || [];
  }

  addToCart(productId, quantity = 1) {
    const cart = this.getCart();
    const products = this.getProducts();
    const product = products.find((p) => p.id === productId);

    if (!product) return false;

    const existingItem = cart.find((item) => item.productId === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        productId,
        quantity,
        name: product.name,
        price: product.price,
        rating: product.rating,
      });
    }

    localStorage.setItem("agromart_cart", JSON.stringify(cart));
    return true;
  }

  updateCartItem(productId, quantity) {
    const cart = this.getCart();
    const itemIndex = cart.findIndex((item) => item.productId === productId);

    if (itemIndex !== -1) {
      if (quantity <= 0) {
        cart.splice(itemIndex, 1);
      } else {
        cart[itemIndex].quantity = quantity;
      }

      localStorage.setItem("agromart_cart", JSON.stringify(cart));
      return true;
    }

    return false;
  }

  removeFromCart(productId) {
    const cart = this.getCart();
    const newCart = cart.filter((item) => item.productId !== productId);
    localStorage.setItem("agromart_cart", JSON.stringify(newCart));
    return true;
  }

  clearCart() {
    localStorage.setItem("agromart_cart", JSON.stringify([]));
    return true;
  }

  getCartTotal() {
    const cart = this.getCart();
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  }

  registerUser(name, email, phone, password) {
    const users = JSON.parse(localStorage.getItem("agromart_users")) || [];

    if (users.find((user) => user.email === email)) {
      return { success: false, message: "Email sudah terdaftar" };
    }

    const newUser = {
      id: Date.now(),
      name,
      email,
      phone,
      password,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    localStorage.setItem("agromart_users", JSON.stringify(users));

    this.setCurrentUser(newUser);

    return { success: true, user: newUser };
  }

  loginUser(email, password) {
    const users = JSON.parse(localStorage.getItem("agromart_users")) || [];
    const user = users.find(
      (u) => u.email === email && u.password === password
    );

    if (user) {
      this.setCurrentUser(user);
      return { success: true, user };
    }

    return { success: false, message: "Email atau password salah" };
  }

  setCurrentUser(user) {
    localStorage.setItem("agromart_current_user", JSON.stringify(user));
  }

  getCurrentUser() {
    return JSON.parse(localStorage.getItem("agromart_current_user"));
  }

  logoutUser() {
    localStorage.setItem("agromart_current_user", JSON.stringify(null));
  }

  saveContact(name, email, phone, message) {
    const contacts =
      JSON.parse(localStorage.getItem("agromart_contacts")) || [];

    const newContact = {
      id: Date.now(),
      name,
      email,
      phone,
      message,
      date: new Date().toISOString(),
    };

    contacts.push(newContact);
    localStorage.setItem("agromart_contacts", JSON.stringify(newContact));
    return true;
  }

  saveOrder(paymentMethod) {
    const cart = this.getCart();
    const currentUser = this.getCurrentUser();
    const orders = JSON.parse(localStorage.getItem("agromart_orders")) || [];

    if (cart.length === 0) {
      return { success: false, message: "Keranjang kosong" };
    }

    const newOrder = {
      id: Date.now(),
      userId: currentUser ? currentUser.id : null,
      userName: currentUser ? currentUser.name : "Guest",
      items: [...cart],
      total: this.getCartTotal(),
      paymentMethod,
      status: "pending",
      date: new Date().toISOString(),
    };

    orders.push(newOrder);
    localStorage.setItem("agromart_orders", JSON.stringify(orders));

    this.clearCart();

    return { success: true, order: newOrder };
  }

  getOrders() {
    return JSON.parse(localStorage.getItem("agromart_orders")) || [];
  }
}

export const db = new AgroMartDB();
