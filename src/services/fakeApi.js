const BASE_URL = '/@fakeDB';

const fakeApi = {
  async get(resource, query = {}) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const response = await fetch(`${BASE_URL}/${resource}.json`);
    if (!response.ok) {
      throw new Error(`${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    let results = data[resource];
    
    // Simple query filtering
    if (Object.keys(query).length > 0) {
      results = results.filter(item => {
        return Object.entries(query).every(([key, value]) => {
          if (Array.isArray(item[key])) {
            return item[key].includes(value);
          }
          return item[key] === value;
        });
      });
    }
    
    return results;
  },

  async getById(resource, id) {
    const items = await this.get(resource);
    const item = items.find(item => item.id === id);
    if (!item) throw new Error(`${resource.slice(0, -1)} not found`);
    return item;
  },

  async post(endPoint, body, {params}) {
    if(endPoint=="/auth/login"){
      return this.login(params.email, params.password)
    }
    // In a real implementation, this would update the JSON file
    // For demo purposes, we'll just return the "created" item
    await new Promise(resolve => setTimeout(resolve, 300));
    return { ...body, id: Math.floor(Math.random() * 10000) };
  },

  async put(resource, id, body) {
    // In a real implementation, this would update the JSON file
    await new Promise(resolve => setTimeout(resolve, 300));
    return { ...body, id };
  },

  async delete(resource, id) {
    // In a real implementation, this would update the JSON file
    await new Promise(resolve => setTimeout(resolve, 300));
    return { id };
  },

  // Custom methods for specific resources
  async getStoresByOwner(ownerId) {
    return this.get('stores', { ownerId });
  },

  async getProductsByStore(storeId) {
    return this.get('products', { storeId });
  },

  async login(email, password) {
    console.log(email)
    console.log(password)
    const users = await this.get('users');
    const user = users.find(u => u.email === email && u.password === password);
    console.log({"data":{user}})
    if (!user) throw new Error('Invalid credentials');
    return {"data":{user}};
  }
};

export default fakeApi;
export {BASE_URL};