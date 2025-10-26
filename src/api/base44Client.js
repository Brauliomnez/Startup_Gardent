// Archivo de simulación para @/api/base44Client

// Base de datos de simulación
const fakeData = {
  Product: [
    { id: 'p1', name: 'Coffee Mug', category: 'product', price: 15.00, cost_price: 5.00, quantity: 50, low_stock_threshold: 5, photo_url: 'placeholder' },
    { id: 'p2', name: 'Sandwich', category: 'food', price: 7.50, cost_price: 3.00, quantity: 15, low_stock_threshold: 3, photo_url: 'placeholder' },
    { id: 'p3', name: 'Notebook', category: 'product', price: 10.00, cost_price: 4.00, quantity: 5, low_stock_threshold: 10, photo_url: 'placeholder' },
  ],
  Sale: [
    { id: 's1', product_name: 'Coffee Mug', total_amount: 15.00, profit: 10.00, sale_date: new Date(Date.now() - 86400000).toISOString() },
    { id: 's2', product_name: 'Sandwich', total_amount: 7.50, profit: 4.50, sale_date: new Date().toISOString() },
  ],
  Customer: [
    { id: 'c1', name: 'Maria Lopez', phone: '555-1234', email: 'maria@test.com', total_purchases: 250.00, purchase_count: 5 },
  ],
};

// Simulación de los métodos de Firestore
const simulateList = (entityName, orderBy) => {
  // Ordenar si es necesario (simulación simple)
  let list = [...fakeData[entityName]];
  if (orderBy && orderBy.startsWith('-')) {
    const field = orderBy.substring(1);
    list.sort((a, b) => (a[field] < b[field] ? 1 : -1));
  }
  return Promise.resolve(list);
};

// Simulación de métodos adicionales
const simulateCreate = (entityName, data) => {
  const newItem = {
    id: `${entityName.toLowerCase()}_${Date.now()}`,
    ...data,
    created_at: new Date().toISOString()
  };
  fakeData[entityName].push(newItem);
  return Promise.resolve(newItem);
};

const simulateUpdate = (entityName, id, data) => {
  const index = fakeData[entityName].findIndex(item => item.id === id);
  if (index !== -1) {
    fakeData[entityName][index] = { ...fakeData[entityName][index], ...data };
    return Promise.resolve(fakeData[entityName][index]);
  }
  return Promise.reject(new Error('Item not found'));
};

const simulateDelete = (entityName, id) => {
  const index = fakeData[entityName].findIndex(item => item.id === id);
  if (index !== -1) {
    fakeData[entityName].splice(index, 1);
    return Promise.resolve(true);
  }
  return Promise.reject(new Error('Item not found'));
};

// Exportar el objeto base44 que simula la API
export const base44 = {
  entities: {
    Product: {
      list: (orderBy) => simulateList('Product', orderBy),
      create: (data) => simulateCreate('Product', data),
      update: (id, data) => simulateUpdate('Product', id, data),
      delete: (id) => simulateDelete('Product', id)
    },
    Sale: {
      list: (orderBy) => simulateList('Sale', orderBy),
      create: (data) => simulateCreate('Sale', data),
      update: (id, data) => simulateUpdate('Sale', id, data),
      delete: (id) => simulateDelete('Sale', id)
    },
    Customer: {
      list: (orderBy) => simulateList('Customer', orderBy),
      create: (data) => simulateCreate('Customer', data),
      update: (id, data) => simulateUpdate('Customer', id, data),
      delete: (id) => simulateDelete('Customer', id)
    }
  }
};
