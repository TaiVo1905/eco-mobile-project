import { CartItem, Order, OrderItem } from '@/constants/types';
import * as SQLite from 'expo-sqlite';
import { SQLiteDatabase } from 'expo-sqlite';

export type Category = { id: number; name: string; };
export type Product = { id: number; name: string; price: number; img: string; categoryId: number; };
export type User = { id: number; username: string; password: string; role: string; };

const initialCategories: Category[] = [
  { id: 1, name: 'Áo' },
  { id: 2, name: 'Giày' },
  { id: 3, name: 'Balo' },
  { id: 4, name: 'Mũ' },
  { id: 5, name: 'Túi' },
];
const initialProducts: Product[] = [
  { id: 1, name: 'Áo sơ mi', price: 250000, img: 'ao_so_mi.jpg', categoryId: 1 },
  { id: 2, name: 'Giày sneaker', price: 1100000, img: 'giay_sneaker.jpg', categoryId: 2 },
  { id: 3, name: 'Balo thời trang', price: 490000, img: 'balo_thoi_trang.jpg', categoryId: 3 },
  { id: 4, name: 'Mũ lưỡi trai', price: 120000, img: 'mu_luoi_trai.jpg', categoryId: 4 },
  { id: 5, name: 'Túi xách nữ', price: 980000, img: 'tui_xach_nu.jpg', categoryId: 5 },
];

let db: SQLiteDatabase | null = null;

const getDb = (): SQLiteDatabase => {
  if (db) return db;
  db = SQLite.openDatabaseSync('myDatabase.db');
  return db;
};

export const initDatabase = async (onSuccess?: () => void): Promise<void> => {
  try {
    const database = getDb();

    const setupStatements: { sql: string; args?: any[] }[] = [
      { sql: 'CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY, name TEXT)', args: [] },
      ...initialCategories.map(category => ({
        sql: 'INSERT OR IGNORE INTO categories (id, name) VALUES (?, ?)',
        args: [category.id, category.name],
      })),

      {
        sql: `CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT,
          price REAL,
          img TEXT,
          categoryId INTEGER,
          FOREIGN KEY (categoryId) REFERENCES categories(id)
        )`,
        args: [],
      },
      ...initialProducts.map(product => ({
        sql: 'INSERT OR IGNORE INTO products (id, name, price, img, categoryId) VALUES (?, ?, ?, ?, ?)',
        args: [product.id, product.name, product.price, product.img, product.categoryId],
      })),

      {
        sql: `CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE,
          password TEXT,
          role TEXT
        )`,
        args: [],
      },
      {
        sql: `CREATE TABLE IF NOT EXISTS orders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId INTEGER,
          totalPrice REAL,
          orderDate TEXT,
          status TEXT,
          address TEXT,
          phone TEXT
        )`,
        args: []
      },
      {
        sql: `CREATE TABLE IF NOT EXISTS order_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          orderId INTEGER,
          productId INTEGER,
          productName TEXT,
          price REAL,
          quantity INTEGER,
          img TEXT,
          FOREIGN KEY (orderId) REFERENCES orders(id)
        )`,
        args: []
      },

      { sql: 'INSERT OR IGNORE INTO users (id, username, password, role) VALUES (1, ?, ?, ?)', args: ['admin', '123456', 'admin'] }
    ];

    const sqlBatch = setupStatements.map(stmt => {
      let sql = stmt.sql;
      if (stmt.args && stmt.args.length) {
        for (const arg of stmt.args) {
          const replacement =
            typeof arg === 'string'
              ? `'${arg.replace(/'/g, "''")}'`
              : arg === null
              ? 'NULL'
              : String(arg);
          sql = sql.replace('?', replacement);
        }
      }
      return sql;
    }).join(';');

    await database.execAsync(sqlBatch);

    console.log('Database initialized and seeded');
    if (onSuccess) onSuccess();

  } catch (error) {
    console.error('initDatabase error:', error);
  }
};

export const fetchCategories = async (): Promise<Category[]> => {
  try {
    const database = getDb();
    const items = await database.getAllAsync<Category>('SELECT * FROM categories');
    return items;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
};

export const fetchProducts = async (): Promise<Product[]> => {
  try {
    const database = getDb();
    const items = await database.getAllAsync<Product>('SELECT * FROM products');
    return items;
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
};
export const addProduct = async (product: Omit<Product, 'id'>) => {
  try {
    const database = getDb();
    await database.runAsync(
      'INSERT INTO products (name, price, img, categoryId) VALUES (?, ?, ?, ?)',
      [product.name, product.price, product.img, product.categoryId]
    );
    console.log('Product added');
  } catch (error) {
    console.error('Error adding product:', error);
  }
};

export const updateProduct = async (product: Product) => {
  try {
    const database = getDb();
    await database.runAsync(
      'UPDATE products SET name = ?, price = ?, categoryId = ?, img = ? WHERE id = ?',
      [product.name, product.price, product.categoryId, product.img, product.id]
    );
    console.log('Product updated with image');
  } catch (error) {
    console.error('Error updating product:', error);
  }
};

export const deleteProduct = async (id: number) => {
  try {
    const database = getDb();
    await database.runAsync('DELETE FROM products WHERE id = ?', [id]);
    console.log('Product deleted');
  } catch (error) {
    console.error('Error deleting product:', error);
  }
};

export const fetchProductsByCategory = async (categoryId: number): Promise<Product[]> => {
  try {
    const db = getDb();
    const products = await db.getAllAsync<Product>(
      'SELECT * FROM products WHERE categoryId = ?',
      [categoryId]
    );
    return products;
  } catch (error) {
    console.error('Error fetching products by category:', error);
    return [];
  }
};

export const searchProductsAdvanced = async (
  keyword: string,
  categoryId: number,
  minPrice: number,
  maxPrice: number
): Promise<Product[]> => {
  try {
    const database = getDb();
    let sql = 'SELECT * FROM products WHERE 1=1';
    const args: any[] = [];

    if (keyword && keyword.trim() !== '') {
      sql += ' AND name LIKE ?';
      args.push(`%${keyword}%`);
    }

    if (categoryId && categoryId !== 0) {
      sql += ' AND categoryId = ?';
      args.push(categoryId);
    }

    if (minPrice > 0) {
      sql += ' AND price >= ?';
      args.push(minPrice);
    }
    if (maxPrice > 0 && maxPrice >= minPrice) {
      sql += ' AND price <= ?';
      args.push(maxPrice);
    }

    sql += ' ORDER BY id DESC';

    const products = await database.getAllAsync<Product>(sql, args);
    return products;

  } catch (error) {
    console.error('Error inside searchProductsAdvanced:', error);
    return [];
  }
};

export const addUser = async (username: string, password: string, role: string): Promise<boolean> => {
  try {
    const db = getDb();
    await db.runAsync(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      [username, password, role]
    );
    console.log('User added');
    return true;
  } catch (error) {
    console.error('Error adding user:', error);
    return false;
  }
};

export const updateUser = async (user: User) => {
  try {
    const db = getDb();
    await db.runAsync(
      'UPDATE users SET username = ?, password = ?, role = ? WHERE id = ?',
      [user.username, user.password, user.role, user.id]
    );
    console.log('User updated');
  } catch (error) {
    console.error('Error updating user:', error);
  }
};

export const deleteUser = async (id: number) => {
  try {
    const db = getDb();
    await db.runAsync('DELETE FROM users WHERE id = ?', [id]);
    console.log('User deleted');
  } catch (error) {
    console.error('Error deleting user:', error);
  }
};

export const fetchUsers = async (): Promise<User[]> => {
  try {
    const db = getDb();
    const users = await db.getAllAsync<User>('SELECT * FROM users');
    return users;
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
};

export const getUserByCredentials = async (username: string, password: string): Promise<User | null> => {
  try {
    const db = getDb();
    const user = await db.getFirstAsync<User>(
      'SELECT * FROM users WHERE username = ? AND password = ?',
      [username, password]
    );
    return user;
  } catch (error) {
    console.error('Error getting user by credentials:', error);
    return null;
  }
};

export const getUserById = async (id: number): Promise<User | null> => {
  try {
    const db = getDb();
    const user = await db.getFirstAsync<User>(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );
    return user;
  } catch (error) {
    console.error('Error getting user by id:', error);
    return null;
  }
};

export const getDashboardStats = async () => {
  try {
    const db = getDb();
    const [userRes, catRes, prodRes] = await Promise.all([
      db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM users'),
      db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM categories'),
      db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM products')
    ]);

    return {
      users: userRes?.count || 0,
      categories: catRes?.count || 0,
      products: prodRes?.count || 0,
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return { users: 0, categories: 0, products: 0 };
  }
};

export const addCategory = async (name: string) => {
  try {
    const db = getDb();
    await db.runAsync('INSERT INTO categories (name) VALUES (?)', [name]);
    return true;
  } catch (error) {
    console.error('Error adding category:', error);
    return false;
  }
};

export const updateCategory = async (id: number, name: string) => {
  try {
    const db = getDb();
    await db.runAsync('UPDATE categories SET name = ? WHERE id = ?', [name, id]);
    return true;
  } catch (error) {
    console.error('Error updating category:', error);
    return false;
  }
};

export const deleteCategory = async (id: number) => {
  try {
    const db = getDb();
    await db.runAsync('DELETE FROM categories WHERE id = ?', [id]);
    return true;
  } catch (error) {
    console.error('Error deleting category:', error);
    return false;
  }
};

export const createOrder = async (
  userId: number, 
  cartItems: CartItem[], 
  totalPrice: number, 
  address: string, 
  phone: string
) => {
  const db = getDb();
  const date = new Date().toISOString();
  
  try {
    const result = await db.runAsync(
      'INSERT INTO orders (userId, totalPrice, orderDate, status, address, phone) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, totalPrice, date, 'pending', address, phone]
    );
    
    const orderId = result.lastInsertRowId;

    for (const item of cartItems) {
      await db.runAsync(
        'INSERT INTO order_items (orderId, productId, productName, price, quantity, img) VALUES (?, ?, ?, ?, ?, ?)',
        [orderId, item.id, item.name, item.price, item.quantity, item.img]
      );
    }
    
    return orderId;
  } catch (error) {
    console.error("Lỗi tạo đơn hàng:", error);
    return false;
  }
};

export const getOrdersByUser = async (userId: number) => {
  const db = getDb();
  try {
    const orders = await db.getAllAsync<Order>(
      'SELECT * FROM orders WHERE userId = ? ORDER BY id DESC', 
      [userId]
    );
    return orders;
  } catch (error) {
    return [];
  }
};

export const updateUserInfo = async (id: number, username: string, phone?: string, address?: string) => {
   const db = getDb();
   await db.runAsync('UPDATE users SET username = ? WHERE id = ?', [username, id]);
};

export const resetDatabase = async () => {
  const db = getDb();
  try {
    await db.execAsync('DROP TABLE IF EXISTS order_items');
    await db.execAsync('DROP TABLE IF EXISTS orders');
    await db.execAsync('DROP TABLE IF EXISTS products');
    await db.execAsync('DROP TABLE IF EXISTS categories');
    await db.execAsync('DROP TABLE IF EXISTS users');

    console.log('Đã xóa toàn bộ bảng cũ.');

    await initDatabase();
    
    console.log('Đã reset database thành công.');
  } catch (error) {
    console.error('Lỗi khi reset database:', error);
  }
};

export const getAllOrders = async () => {
  try {
    const db = getDb();
    const orders = await db.getAllAsync<Order & { username: string }>(`
      SELECT orders.*, users.username 
      FROM orders 
      LEFT JOIN users ON orders.userId = users.id 
      ORDER BY orders.id DESC
    `);
    return orders;
  } catch (error) {
    console.error('Lỗi lấy danh sách đơn hàng:', error);
    return [];
  }
};

export const updateOrderStatus = async (orderId: number, newStatus: string) => {
  try {
    const db = getDb();
    await db.runAsync(
      'UPDATE orders SET status = ? WHERE id = ?',
      [newStatus, orderId]
    );
    return true;
  } catch (error) {
    console.error('Lỗi cập nhật trạng thái đơn hàng:', error);
    return false;
  }
};

export const getOrderWithItems = async (orderId: number) => {
  try {
    const db = getDb();

    const order = await db.getFirstAsync<Order>(
      'SELECT * FROM orders WHERE id = ?', 
      [orderId]
    );

    if (!order) return null;

    const items = await db.getAllAsync<OrderItem>(
      'SELECT * FROM order_items WHERE orderId = ?',
      [orderId]
    );

    return { ...order, items };
  } catch (error) {
    console.error('Lỗi lấy chi tiết đơn hàng:', error);
    return null;
  }
};